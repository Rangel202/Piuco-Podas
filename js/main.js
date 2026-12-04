/* ==========================================================================
   Piuco Podas — comportamento da LP
   JS puro, sem dependências. O conteúdo já vem no HTML; aqui só entra o que
   precisa de script: portão de contato, leads na planilha, formulário,
   carrossel, faixa, topo e barra do celular.
   ========================================================================== */
(function () {
  'use strict';

  function pega(sel, raiz) { return (raiz || document).querySelector(sel); }
  function todos(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  var WHATSAPP = '5551998379668';
  /* mesma linha atende WhatsApp e ligação: wa.me quer só dígitos, tel: quer o + */
  var TELEFONE = '+5551998379668';
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wa(mensagem) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensagem);
  }

  /* ------------------------------------------------------------------------
     Registro de leads — Google Sheets via Apps Script (igual ao site anterior)
     Beacon em paralelo: nunca atrapalha o contato. Para desligar, esvazie
     SHEETS_URL.
     ------------------------------------------------------------------------ */
  var SHEETS_URL = 'https://script.google.com/macros/s/AKfycbzVFXYfNPFrzXJSLy5TlsfqO3P7LguiqF3e90xOp3U3s1nLVQnx8MrlgJ0HSSzErOiH/exec';
  var SHEETS_TOKEN = 'piuco-lp';

  function guardaOrigem() {
    try {
      if (!sessionStorage.getItem('piuco:url-origem')) {
        sessionStorage.setItem('piuco:url-origem', window.location.href);
      }
    } catch (_) { /* storage bloqueado: cai na URL atual */ }
  }
  function urlDeOrigem() {
    try { return sessionStorage.getItem('piuco:url-origem') || window.location.href; }
    catch (_) { return window.location.href; }
  }
  function idEnvio() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    } catch (_) { /* navegador antigo */ }
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function enviaLead(lead) {
    if (!SHEETS_URL) return;
    try {
      var corpo = JSON.stringify({
        token: SHEETS_TOKEN,
        idEnvio: idEnvio(),
        nome: lead.nome,
        telefone: lead.telefone,
        servico: lead.servico,
        origem: lead.origem,
        urlOrigem: urlDeOrigem()
      });
      /* text/plain evita o preflight que o Apps Script não responde */
      var tipo = 'text/plain;charset=UTF-8';
      if (navigator.sendBeacon && navigator.sendBeacon(SHEETS_URL, new Blob([corpo], { type: tipo }))) return;
      fetch(SHEETS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': tipo }, body: corpo })
        .catch(function () {});
    } catch (_) { /* o contato vale mais que o registro */ }
  }

  /* Máscara de telefone: (51) 99999-9999 */
  function mascaraTelefone(campo) {
    if (!campo) return;
    campo.addEventListener('input', function () {
      var d = campo.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) {
        var corte = d.length > 10 ? 7 : 6;
        out = '(' + d.slice(0, 2) + ') ' + d.slice(2, corte) + '-' + d.slice(corte);
      }
      campo.value = out;
    });
  }

  /* ------------------------------------------------------------------------
     Modal de contato — portão obrigatório antes do WhatsApp ou da ligação.
     Todo elemento com data-wa passa por aqui; data-acao="ligar" disca.
     Sem JS, href="#orcamento" leva ao formulário, que pede os mesmos dados.
     ------------------------------------------------------------------------ */
  function ativaModal() {
    var modal = document.getElementById('modal-contato');
    var form = document.getElementById('modal-form');
    if (!modal || !form) return;

    var caixa = pega('.modal__caixa', modal);
    var eco = pega('[data-modal-pedido]', modal);
    var inNome = pega('#modal-nome', modal);
    var inTel = pega('#modal-tel', modal);
    var elTitulo = pega('[data-modal-titulo]', modal);
    var elSub = pega('[data-modal-sub]', modal);
    var elEnviarTxt = pega('[data-modal-enviar-txt]', modal);
    var elTelLabel = pega('[data-modal-tel-label]', modal);
    var elIconePath = modal.querySelector('[data-modal-icone] path');
    if (!caixa || !inNome || !inTel) return;

    var COPIA = {
      whatsapp: {
        rotuloTel: elTelLabel.textContent,
        titulo: elTitulo.textContent,
        sub: elSub.textContent,
        botao: elEnviarTxt.textContent,
        icone: elIconePath ? elIconePath.getAttribute('d') : ''
      },
      ligar: {
        rotuloTel: 'Telefone',
        titulo: 'Antes de Ligar',
        sub: 'Deixe nome e telefone. Assim a equipe já sabe quem está ligando e consegue retornar se a chamada cair.',
        botao: 'Continuar para a ligação',
        icone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.3 0 .7-.2 1l-2.3 2.3Z'
      }
    };

    var mensagemAtual = '';
    var acaoAtual = 'whatsapp';
    var gatilhoAnterior = null;

    function veste(acao) {
      var c = COPIA[acao] || COPIA.whatsapp;
      elTelLabel.textContent = c.rotuloTel;
      elTitulo.textContent = c.titulo;
      elSub.textContent = c.sub;
      elEnviarTxt.textContent = c.botao;
      if (elIconePath && c.icone) elIconePath.setAttribute('d', c.icone);
    }

    mascaraTelefone(inTel);

    function focaveis() {
      return todos('button, [href], input, select, textarea', modal).filter(function (el) {
        return !el.hasAttribute('disabled') && el.offsetParent !== null;
      });
    }

    function abrir(mensagem, gatilho, acao) {
      mensagemAtual = mensagem;
      acaoAtual = acao;
      gatilhoAnterior = gatilho;
      veste(acao);
      if (eco) {
        if (mensagem && acao !== 'ligar') { eco.textContent = '“' + mensagem + '”'; eco.hidden = false; }
        else eco.hidden = true;
      }
      modal.hidden = false;
      document.body.classList.add('modal-aberto');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { modal.classList.add('is-aberto'); });
      });
      inNome.focus();
    }

    function fechar() {
      modal.classList.remove('is-aberto');
      document.body.classList.remove('modal-aberto');
      window.setTimeout(function () { modal.hidden = true; }, semMovimento ? 0 : 280);
      if (gatilhoAnterior) gatilhoAnterior.focus();
      marca(inNome, 'modal-nome', '');
      marca(inTel, 'modal-tel', '');
    }

    function marca(el, id, mensagem) {
      var box = pega('[data-erro-de="' + id + '"]', modal);
      if (mensagem) {
        el.setAttribute('aria-invalid', 'true');
        if (box) { box.textContent = mensagem; box.id = 'erro-' + id; el.setAttribute('aria-describedby', box.id); }
        return false;
      }
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
      if (box) box.textContent = '';
      return true;
    }

    document.addEventListener('click', function (e) {
      var alvo = e.target;
      if (!alvo || !alvo.closest) return;
      var gatilho = alvo.closest('[data-wa]');
      if (!gatilho) return;
      e.preventDefault();
      var acao = gatilho.getAttribute('data-acao') === 'ligar' ? 'ligar' : 'whatsapp';
      abrir(gatilho.getAttribute('data-wa') || '', gatilho, acao);
    });

    todos('[data-modal-fechar]', modal).forEach(function (b) { b.addEventListener('click', fechar); });

    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { fechar(); return; }
      if (e.key === 'Tab') {
        var lista = focaveis();
        if (!lista.length) return;
        var primeiro = lista[0];
        var ultimo = lista[lista.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = inNome.value.trim();
      var tel = inTel.value.trim();
      var digitos = tel.replace(/\D/g, '');
      var ok = marca(inNome, 'modal-nome', nome.length >= 2 ? '' : 'Digite seu nome.');
      ok = marca(inTel, 'modal-tel', digitos.length >= 10 ? ''
        : (acaoAtual === 'ligar' ? 'Digite um telefone com DDD.' : 'Digite um WhatsApp com DDD.')) && ok;
      if (!ok) {
        var primeiroErro = pega('[aria-invalid="true"]', modal);
        if (primeiroErro) primeiroErro.focus();
        return;
      }

      if (acaoAtual === 'ligar') {
        enviaLead({ origem: 'modal-ligar', nome: nome, telefone: tel, servico: mensagemAtual });
        window.location.href = 'tel:' + TELEFONE;
        form.reset();
        fechar();
        return;
      }

      /* a mensagem do botão já começa com "Olá!"; tira para não saudar duas vezes */
      var pedido = (mensagemAtual || 'Gostaria de um orçamento gratuito para poda de árvore.')
        .replace(/^\s*ol[áa]!?\s*/i, '');
      pedido = pedido.charAt(0).toUpperCase() + pedido.slice(1);
      enviaLead({ origem: 'modal-whatsapp', nome: nome, telefone: tel, servico: pedido });
      window.open(wa(['Olá! Sou ' + nome + ' (WhatsApp ' + tel + ').', '', pedido].join('\n')), '_blank', 'noopener');
      form.reset();
      fechar();
    });
  }

  /* ------------------------------------------------------------------------
     Formulário de orçamento: valida, registra o lead e abre o WhatsApp
     ------------------------------------------------------------------------ */
  function ativaFormulario() {
    var form = document.getElementById('form-orcamento');
    if (!form) return;
    var status = pega('[data-form-status]', form);
    var inputFoto = pega('#foto', form);
    var nomeFoto = pega('[data-file-nome]', form);

    mascaraTelefone(pega('#whatsapp', form));

    if (inputFoto) {
      inputFoto.addEventListener('change', function () {
        var arquivo = inputFoto.files && inputFoto.files[0];
        if (nomeFoto) nomeFoto.textContent = arquivo ? arquivo.name : 'Escolher foto do celular';
      });
    }

    function campoAlvo(campo) { return pega('#' + campo, form) || pega('[data-grupo="' + campo + '"]', form); }
    function focavel(el) {
      if (!el) return null;
      return el.matches('input, select, textarea') ? el : el.querySelector('input, select, textarea');
    }
    function marca(campo, mensagem) {
      var el = campoAlvo(campo);
      if (!el) return !mensagem;
      var box = pega('[data-erro-de="' + campo + '"]', form);
      if (mensagem) {
        el.setAttribute('aria-invalid', 'true');
        if (box) { box.textContent = mensagem; box.id = 'erro-' + campo; el.setAttribute('aria-describedby', box.id); }
      } else {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        if (box) box.textContent = '';
      }
      return !mensagem;
    }

    todos('[data-grupo] input', form).forEach(function (r) {
      r.addEventListener('change', function () { marca(r.name, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      function valorDe(nome) {
        var campo = form.elements.namedItem(nome);
        return campo && typeof campo.value === 'string' ? campo.value : '';
      }
      var nome = valorDe('nome').trim();
      var whats = valorDe('whatsapp').trim();
      var local = valorDe('local').trim();
      var servico = valorDe('servico');
      var urgencia = valorDe('urgencia');
      var digitos = whats.replace(/\D/g, '');

      var ok = marca('nome', nome.length >= 2 ? '' : 'Digite seu nome.');
      ok = marca('whatsapp', digitos.length >= 10 ? '' : 'Digite um WhatsApp com DDD.') && ok;
      ok = marca('local', local.length >= 2 ? '' : 'Diga a cidade ou o bairro.') && ok;
      ok = marca('servico', servico ? '' : 'Escolha um serviço.') && ok;
      if (!ok) {
        var primeiro = focavel(form.querySelector('[aria-invalid="true"]'));
        if (primeiro) primeiro.focus();
        status.textContent = '';
        return;
      }

      var temFoto = inputFoto && inputFoto.files && inputFoto.files.length > 0;
      var linhas = [
        'Olá! Quero um orçamento gratuito.',
        '',
        'Nome: ' + nome,
        'WhatsApp: ' + whats,
        'Cidade/bairro: ' + local,
        'Serviço: ' + servico
      ];
      if (urgencia) linhas.push('Prazo: ' + urgencia);
      if (temFoto) linhas.push('', 'Vou anexar a foto da árvore aqui na conversa.');

      enviaLead({ origem: 'formulario', nome: nome, telefone: whats, servico: servico });
      window.open(wa(linhas.join('\n')), '_blank', 'noopener');
      status.textContent = temFoto
        ? 'Conversa aberta no WhatsApp. Agora só anexar a foto da árvore por lá.'
        : 'Conversa aberta no WhatsApp com seus dados. A gente já responde.';
    });
  }

  /* ------------------------------------------------------------------------
     Topo ganha fundo ao rolar; barra do celular aparece depois do hero
     ------------------------------------------------------------------------ */
  function ativaTopo() {
    var topo = document.getElementById('topo');
    var barra = pega('.barra-movel');
    var hero = pega('.hero');
    var agendado = false;
    function atualiza() {
      agendado = false;
      var y = window.scrollY;
      if (topo) topo.classList.toggle('rolou', y > 24);
      if (barra && hero) barra.classList.toggle('visivel', y > hero.offsetHeight * 0.6);
    }
    window.addEventListener('scroll', function () {
      if (!agendado) { agendado = true; requestAnimationFrame(atualiza); }
    }, { passive: true });
    atualiza();
  }

  /* Faixa: duplica a lista para o loop ser contínuo (a cópia é só visual) */
  function ativaFaixa() {
    var trilho = pega('.faixa__trilho');
    var lista = pega('.faixa__lista');
    if (!trilho || !lista || semMovimento) return;
    var copia = lista.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    trilho.appendChild(copia);
    trilho.classList.add('anda');
  }

  /* Carrossel: rolagem nativa com setas e teclado */
  function ativaCarrossel() {
    var trilho = pega('[data-carrossel]');
    var ant = pega('[data-carrossel-ant]');
    var prox = pega('[data-carrossel-prox]');
    if (!trilho || !ant || !prox) return;
    function passo() {
      var item = trilho.firstElementChild;
      if (!item) return trilho.clientWidth;
      var gap = parseFloat(getComputedStyle(trilho).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    }
    function rola(dir) {
      trilho.scrollBy({ left: dir * passo(), behavior: semMovimento ? 'auto' : 'smooth' });
    }
    function estado() {
      ant.disabled = trilho.scrollLeft <= 4;
      prox.disabled = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
    }
    ant.addEventListener('click', function () { rola(-1); });
    prox.addEventListener('click', function () { rola(1); });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); rola(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); rola(-1); }
    });
    trilho.addEventListener('scroll', function () { requestAnimationFrame(estado); }, { passive: true });
    window.addEventListener('resize', estado);
    estado();
  }

  /* FAQ: um aberto por vez, para navegadores sem name em <details> */
  function ativaFaq() {
    var itens = todos('.faq__item');
    itens.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        itens.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Motosserra e revelações ao rolar
     ------------------------------------------------------------------------ */
  var CORES_SERRAGEM = ['#e7c28b', '#f3dcae', '#d2a466', '#b98a52'];

  function enchesSerragem() {
    todos('.serragem').forEach(function (alvo) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 16; i++) {
        var g = document.createElement('i');
        var ang = (Math.random() * 110 + 125) * Math.PI / 180; /* para trás e para baixo */
        var dist = 40 + Math.random() * 70;
        g.style.setProperty('--dx', (Math.cos(ang) * -dist).toFixed(0) + 'px');
        g.style.setProperty('--dy', (Math.sin(ang) * -dist + 30).toFixed(0) + 'px');
        g.style.setProperty('--s', (2 + Math.random() * 4).toFixed(1) + 'px');
        g.style.setProperty('--d', (.35 + Math.random() * .4).toFixed(2) + 's');
        g.style.setProperty('--atraso', (Math.random() * .5).toFixed(2) + 's');
        g.style.setProperty('--r', (Math.random() * 540 - 270).toFixed(0) + 'deg');
        g.style.setProperty('--c', CORES_SERRAGEM[i % CORES_SERRAGEM.length]);
        frag.appendChild(g);
      }
      alvo.appendChild(frag);
    });
  }

  function observa(elementos, opcoes, aoEntrar) {
    if (!elementos.length) return;
    if (semMovimento || !('IntersectionObserver' in window)) {
      elementos.forEach(aoEntrar);
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        aoEntrar(e.target);
      });
    }, opcoes);
    elementos.forEach(function (el) { obs.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Palco do corte: a rolagem empurra a serra através de cada rodela
     ------------------------------------------------------------------------ */
  function trecho(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }

  /* Som do motor sintetizado na hora (só liga se a pessoa pedir) */
  function criaMotor() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    var ctx = new Ctx();
    var mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
    var filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 900; filtro.connect(mestre);
    var osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 46;
    var osc2 = ctx.createOscillator(); osc2.type = 'square'; osc2.frequency.value = 92;
    var g2 = ctx.createGain(); g2.gain.value = .25;
    osc.connect(filtro); osc2.connect(g2); g2.connect(filtro);
    /* ronco irregular do motor de dois tempos */
    var lfo = ctx.createOscillator(); lfo.frequency.value = 11;
    var lfoG = ctx.createGain(); lfoG.gain.value = .35;
    var trem = ctx.createGain(); trem.gain.value = .65;
    lfo.connect(lfoG); lfoG.connect(trem.gain);
    filtro.disconnect(); filtro.connect(trem); trem.connect(mestre);
    /* ruído da corrente mordendo a madeira */
    var buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    var ruido = ctx.createBufferSource(); ruido.buffer = buf; ruido.loop = true;
    var banda = ctx.createBiquadFilter(); banda.type = 'bandpass'; banda.frequency.value = 2200; banda.Q.value = .8;
    var gRuido = ctx.createGain(); gRuido.gain.value = 0;
    ruido.connect(banda); banda.connect(gRuido); gRuido.connect(mestre);
    [osc, osc2, lfo, ruido].forEach(function (n) { n.start(); });
    var ligado = false;
    return {
      ligar: function () { ligado = true; ctx.resume(); mestre.gain.setTargetAtTime(.09, ctx.currentTime, .15); },
      desligar: function () { ligado = false; mestre.gain.setTargetAtTime(0, ctx.currentTime, .1); },
      acelera: function (v) {
        if (!ligado) return;
        var t = ctx.currentTime;
        osc.frequency.setTargetAtTime(46 + v * 70, t, .08);
        osc2.frequency.setTargetAtTime(92 + v * 140, t, .08);
        lfo.frequency.setTargetAtTime(11 + v * 30, t, .08);
        filtro.frequency.setTargetAtTime(900 + v * 1800, t, .08);
        gRuido.gain.setTargetAtTime(v * .5, t, .05);
      },
      pausar: function () { if (ligado) mestre.gain.setTargetAtTime(0, ctx.currentTime, .1); },
      retomar: function () { if (ligado) mestre.gain.setTargetAtTime(.09, ctx.currentTime, .15); }
    };
  }

  function ativaPalco() {
    var palco = pega('[data-palco]');
    if (!palco || semMovimento) return;
    var itens = todos('.servico', palco);
    var n = itens.length;
    if (!n) return;
    var fixo = pega('.palco__fixo', palco);
    var canvas = pega('.palco__serragem', palco);
    var ctx = canvas.getContext('2d');
    var marcas = todos('[data-ir]', palco);
    var botaoSom = pega('.palco__som', palco);
    palco.classList.add('palco--ativo');
    palco.style.setProperty('--n', n);

    var topo = 0, altura = 0, vh = 0, larg = 0, alt = 0, dpr = 1;
    var atual = -1, ultimoCorte = itens.map(function () { return 0; });
    var graos = [], monte = null, mctx = null, colunas = [], COL = 3;
    var pedido = false, animando = false, ultimoT = 0, motor = null, visivel = false;
    var cores = ['#e9c38a', '#f4ddb0', '#d4a564', '#c08a4e', '#a9733d'];

    function medir() {
      var r = palco.getBoundingClientRect();
      topo = r.top + window.scrollY;
      altura = palco.offsetHeight;
      vh = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      larg = fixo.clientWidth; alt = fixo.clientHeight;
      canvas.width = larg * dpr; canvas.height = alt * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      monte = document.createElement('canvas');
      monte.width = canvas.width; monte.height = canvas.height;
      mctx = monte.getContext('2d'); mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      colunas = new Array(Math.ceil(larg / COL) + 1).fill(0);
      graos = [];
    }

    function solta(li, qtd) {
      var rod = pega('.rodela', li).getBoundingClientRect();
      var base = fixo.getBoundingClientRect();
      var x = rod.right - base.left - rod.width * .04;
      var y = rod.top + rod.height / 2 - base.top + 4;
      for (var i = 0; i < qtd && graos.length < 700; i++) {
        var lasca = Math.random() < .18;
        graos.push({
          x: x + Math.random() * 6, y: y + Math.random() * 6,
          vx: 2 + Math.random() * 7, vy: -2.5 + Math.random() * 4,
          s: lasca ? 3 + Math.random() * 4 : 1.2 + Math.random() * 2.4,
          l: lasca, r: Math.random() * 6.28, vr: (Math.random() - .5) * .5,
          c: cores[(Math.random() * cores.length) | 0]
        });
      }
      if (!animando) { animando = true; ultimoT = performance.now(); requestAnimationFrame(passo); }
    }

    function assenta(g) {
      var i = Math.max(0, Math.min(colunas.length - 1, Math.round(g.x / COL)));
      /* escorrega para o vizinho mais baixo, como areia */
      for (var k = 0; k < 6; k++) {
        var esq = colunas[i - 1] === undefined ? 1e9 : colunas[i - 1];
        var dir = colunas[i + 1] === undefined ? 1e9 : colunas[i + 1];
        if (esq < colunas[i] - 2 && esq <= dir) i--;
        else if (dir < colunas[i] - 2) i++;
        else break;
      }
      var yChao = alt - colunas[i];
      mctx.save();
      mctx.translate(i * COL, yChao - g.s / 2);
      mctx.rotate(g.r);
      mctx.fillStyle = g.c;
      if (g.l) mctx.fillRect(-g.s, -g.s * .3, g.s * 2, g.s * .6);
      else mctx.fillRect(-g.s / 2, -g.s / 2, g.s, g.s);
      mctx.restore();
      if (colunas[i] < alt * .18) colunas[i] += g.s * .42;
    }

    function passo(t) {
      var dt = Math.min(2.5, (t - ultimoT) / 16.67); ultimoT = t;
      ctx.clearRect(0, 0, larg, alt);
      ctx.drawImage(monte, 0, 0, larg, alt);
      for (var i = graos.length - 1; i >= 0; i--) {
        var g = graos[i];
        g.vy += .42 * dt; g.vx *= Math.pow(.985, dt);
        g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.vr * dt;
        var col = Math.max(0, Math.min(colunas.length - 1, Math.round(g.x / COL)));
        if (g.x > larg + 10) { graos.splice(i, 1); continue; }
        if (g.y >= alt - colunas[col] - g.s / 2) { assenta(g); graos.splice(i, 1); continue; }
        ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.r); ctx.fillStyle = g.c;
        if (g.l) ctx.fillRect(-g.s, -g.s * .3, g.s * 2, g.s * .6);
        else ctx.fillRect(-g.s / 2, -g.s / 2, g.s, g.s);
        ctx.restore();
      }
      if (graos.length) requestAnimationFrame(passo);
      else animando = false;
    }

    function quadro() {
      pedido = false;
      var caixa = palco.getBoundingClientRect();
      vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, -caixa.top / Math.max(1, caixa.height - vh)));
      palco.classList.toggle('palco--rolou', p > .01);
      var x = p * n;
      var i = Math.min(n - 1, Math.floor(x));
      var t = p >= 1 ? 1 : x - i;
      if (i !== atual) {
        itens.forEach(function (li, k) { li.classList.toggle('atual', k === i); });
        marcas.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
        atual = i;
      }
      var li = itens[i];
      var entra = trecho(t, 0, .1);
      /* antes de fixar, a primeira rodela já vem entrando: sem tela vazia */
      if (p <= 0 && i === 0) entra = Math.min(1, Math.max(0, 1 - caixa.top / (vh * .55)));
      var corte = trecho(t, .12, .56);
      var abre = trecho(t, .57, .78);
      var sai = trecho(t, .56, .64);
      var sx = corte <= 0 ? 1 + (1 - trecho(t, .02, .12)) * 1.3 : (1 - corte) + sai * 2;
      var so = trecho(t, .02, .09) * (1 - trecho(t, .57, .63));
      li.style.setProperty('--entra', entra.toFixed(3));
      li.style.setProperty('--corte', corte.toFixed(3));
      li.style.setProperty('--abre', (1 - Math.pow(1 - abre, 3)).toFixed(3));
      li.style.setProperty('--sx', sx.toFixed(3));
      li.style.setProperty('--so', so.toFixed(3));
      li.classList.toggle('aberto', t > .7);
      marcas.forEach(function (bt, k) {
        var f = k < i ? 1 : k > i ? 0 : Math.min(1, t / .78);
        bt.style.setProperty('--f', f.toFixed(3));
      });

      var dc = corte - ultimoCorte[i];
      ultimoCorte[i] = corte;
      var cortando = dc > 0 && corte > 0 && corte < 1;
      if (cortando) {
        solta(li, Math.min(60, Math.ceil(dc * 520)));
        li.style.setProperty('--tx', ((Math.random() - .5) * 3).toFixed(1) + 'px');
        li.style.setProperty('--ty', ((Math.random() - .5) * 3).toFixed(1) + 'px');
      } else {
        li.style.setProperty('--tx', '0px'); li.style.setProperty('--ty', '0px');
      }
      if (motor && cortando) {
        motor.acelera(Math.min(1, .35 + dc * 30));
        clearTimeout(quadro.calma);
        quadro.calma = setTimeout(function () { motor.acelera(0); }, 140);
      }
    }

    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
    medir(); quadro();
    window.addEventListener('scroll', pede, { passive: true });
    var tempo;
    window.addEventListener('resize', function () {
      clearTimeout(tempo);
      tempo = setTimeout(function () { medir(); quadro(); }, 150);
    });
    window.addEventListener('load', function () { medir(); quadro(); });

    /* teclado: ao focar um link de outro serviço, o palco vai até ele já aberto */
    itens.forEach(function (li, k) {
      li.addEventListener('focusin', function () {
        if (k === atual && li.classList.contains('aberto')) return;
        setTimeout(function () {
          var caixa = palco.getBoundingClientRect();
          window.scrollTo({ top: caixa.top + window.scrollY + (caixa.height - window.innerHeight) * ((k + .86) / n), behavior: 'instant' });
        }, 30);
      });
    });

    marcas.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = parseInt(b.getAttribute('data-ir'), 10);
        var caixa = palco.getBoundingClientRect();
        var alvo = caixa.top + window.scrollY + (caixa.height - window.innerHeight) * ((k + .86) / n);
        window.scrollTo({ top: alvo, behavior: 'smooth' });
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        visivel = e[0].isIntersecting;
        if (!motor) return;
        if (visivel) motor.retomar(); else motor.pausar();
      }).observe(palco);
    }
    botaoSom.addEventListener('click', function () {
      var ligar = botaoSom.getAttribute('aria-pressed') !== 'true';
      if (ligar && !motor) motor = criaMotor();
      if (!motor) return;
      if (ligar) motor.ligar(); else motor.desligar();
      botaoSom.setAttribute('aria-pressed', String(ligar));
      botaoSom.textContent = ligar ? 'Desligar som da motosserra' : 'Ligar som da motosserra';
    });
  }

  /* Anuário: o motivo lido acende o anel correspondente */
  function ativaAnuario() {
    var itens = todos('.motivos li');
    var aneis = todos('.anuario__anel');
    if (!itens.length || !aneis.length) return;
    function acende(k) {
      itens.forEach(function (li, j) { li.classList.toggle('ativo', j === k); });
      aneis.forEach(function (a, j) { a.classList.toggle('ativo', j <= k); });
    }
    if (!('IntersectionObserver' in window)) { itens.forEach(function (li) { li.classList.add('ativo'); }); return; }
    acende(0);
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) acende(itens.indexOf(e.target));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    itens.forEach(function (li) { obs.observe(li); });
  }

  function contaNumero(dd) {
    var m = /^(\d+)(.*)$/.exec(dd.textContent.trim());
    if (!m || semMovimento) return;
    var alvo = parseInt(m[1], 10);
    var resto = m[2];
    var inicio = null;
    function passo(t) {
      if (inicio === null) inicio = t;
      var p = Math.min(1, (t - inicio) / 1300);
      var suave = 1 - Math.pow(1 - p, 4);
      dd.textContent = Math.round(alvo * suave) + resto;
      if (p < 1) requestAnimationFrame(passo);
    }
    dd.textContent = '0' + resto;
    requestAnimationFrame(passo);
  }

  function ativaRevelacoes() {
    var mapa = [
      ['.secao .titulo', 'corte'],
      ['.cabeca__lead, .sobre__manifesto, .sobre .reel-linha, .rodape-secao, .emergencia, .mural > li, .depo, .ficha, .orcamento__pitch, .faq__item, .faq__apoio, .rodape__grade > *', 'sobe'],
      ['.caso__foto', 'foto']
    ];
    mapa.forEach(function (par) {
      todos(par[0]).forEach(function (el) {
        if (!el.hasAttribute('data-revela')) el.setAttribute('data-revela', par[1]);
      });
    });
    /* atraso em cascata para itens irmãos */
    todos('.depo, .faq__item, .mural > li').forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = (Math.min(i, 6) * 70) + 'ms';
    });

    /* Itens revelados por clip-path têm área zero antes de aparecer, e o
       IntersectionObserver não os enxerga. Para eles, observa o elemento pai. */
    var revelados = todos('[data-revela], .norma');
    var recortados = revelados.filter(function (el) {
      var r = el.getAttribute('data-revela');
      return r === 'corte' || r === 'foto';
    });
    observa(revelados.filter(function (el) { return recortados.indexOf(el) < 0; }),
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
      function (el) { el.classList.add('visivel'); });

    var porPai = new Map();
    recortados.forEach(function (el) {
      var pai = el.parentElement;
      if (!porPai.has(pai)) porPai.set(pai, []);
      porPai.get(pai).push(el);
    });
    /* threshold 0: o pai pode ser bem maior que a tela */
    observa(Array.from(porPai.keys()), { threshold: 0, rootMargin: '0px 0px -12% 0px' }, function (pai) {
      porPai.get(pai).forEach(function (el) { el.classList.add('visivel'); });
    });
    observa(todos('.caso'), { threshold: 0.35 }, function (caso) {
      caso.classList.add('visivel');
      todos('.amostra dd', caso).forEach(contaNumero);
    });
  }

  /* Jornada: progresso no topo, altímetro de corda e profundidade do topo */
  function ativaJornada() {
    var raiz = document.documentElement;
    var topo = document.getElementById('topo');
    var hero = pega('.hero');
    var alt = pega('.altimetro');
    var leitura = pega('.altimetro__leitura');
    var marcas = pega('.altimetro__marcas');
    var ALTURA = 18, ultimo = -1, pedido = false;
    function marcaSecoes() {
      if (!marcas) return;
      var total = Math.max(1, raiz.scrollHeight - window.innerHeight);
      marcas.innerHTML = '';
      todos('main > section, body > section').forEach(function (s) {
        var y = s.getBoundingClientRect().top + window.scrollY;
        var i = document.createElement('i');
        i.style.top = (Math.min(1, y / total) * 100).toFixed(2) + '%';
        marcas.appendChild(i);
      });
    }
    function quadro() {
      pedido = false;
      var total = Math.max(1, raiz.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / total));
      if (topo) topo.style.setProperty('--prog', p.toFixed(4));
      if (alt) {
        alt.style.setProperty('--prog', p.toFixed(4));
        alt.style.setProperty('--alt-vis', window.scrollY > 40 ? '1' : '0');
        var m = Math.round(ALTURA * (1 - p));
        if (m !== ultimo && leitura) { ultimo = m; leitura.textContent = m + ' m'; }
      }
      if (hero && !semMovimento) {
        var h = hero.offsetHeight || 1;
        var r = Math.min(1, Math.max(0, window.scrollY / h));
        hero.style.setProperty('--rola', r.toFixed(4));
      }
    }
    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
    window.addEventListener('scroll', pede, { passive: true });
    var tempo;
    window.addEventListener('resize', function () {
      clearTimeout(tempo);
      tempo = setTimeout(function () { marcaSecoes(); pede(); }, 200);
    });
    window.addEventListener('load', function () { marcaSecoes(); pede(); });
    marcaSecoes(); quadro();
  }

  /* Trabalhos: galeria horizontal presa à rolagem (telas largas, com movimento) */
  function ativaCasos() {
    var palco = pega('[data-casos]');
    if (!palco || semMovimento) return;
    var fixo = pega('.casos-palco__fixo', palco);
    var trilho = pega('.casos', palco);
    var itens = todos('.caso', palco);
    var barra = pega('.casos-palco__progresso', palco);
    var n = itens.length;
    if (n < 2) return;
    var largo = window.matchMedia('(min-width: 900px)');
    var ativo = false, pedido = false, w = 0;
    function quadro() {
      pedido = false;
      if (!ativo) return;
      var caixa = palco.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -caixa.top / Math.max(1, caixa.height - window.innerHeight)));
      /* um respiro parado em cada caso: a posição anda em degraus suaves */
      var x = p * (n - 1), k = Math.floor(x), f = x - k;
      var suave = f < .2 ? 0 : f > .8 ? 1 : (f - .2) / .6;
      suave = suave * suave * (3 - 2 * suave);
      var pos = Math.min(n - 1, k + suave);
      palco.style.setProperty('--tx', (-pos * w).toFixed(1) + 'px');
      if (barra) barra.style.setProperty('--p', p.toFixed(4));
      itens.forEach(function (li, j) {
        li.style.setProperty('--perto', Math.max(0, 1 - Math.abs(j - pos)).toFixed(3));
      });
    }
    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
    function liga() {
      ativo = largo.matches;
      palco.classList.toggle('casos--ativo', ativo);
      if (!ativo) {
        palco.style.removeProperty('--tx');
        itens.forEach(function (li) { li.style.removeProperty('--perto'); });
        return;
      }
      palco.style.setProperty('--n', n);
      w = fixo.clientWidth;
      palco.style.setProperty('--w', w + 'px');
      quadro();
    }
    window.addEventListener('scroll', pede, { passive: true });
    var tempo;
    window.addEventListener('resize', function () {
      clearTimeout(tempo);
      tempo = setTimeout(liga, 150);
    });
    if (largo.addEventListener) largo.addEventListener('change', liga);
    /* teclado: focar um link de um caso leva a rolagem até ele */
    itens.forEach(function (li, k) {
      li.addEventListener('focusin', function () {
        if (!ativo) return;
        setTimeout(function () {
          fixo.scrollLeft = 0;
          var caixa = palco.getBoundingClientRect();
          var alvo = caixa.top + window.scrollY + (caixa.height - window.innerHeight) * (k / (n - 1));
          window.scrollTo({ top: alvo, behavior: 'instant' });
        }, 30);
      });
    });
    liga();
  }

  function ativaAno() {
    var el = document.getElementById('ano');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- Instagram: embeds oficiais, carregados só perto da tela ---------- */
  var instaPromessa = null;
  function carregaInsta() {
    if (instaPromessa) return instaPromessa;
    instaPromessa = new Promise(function (ok, falha) {
      var s = document.createElement('script');
      s.src = 'https://www.instagram.com/embed.js';
      s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { instaPromessa = null; falha(); };
      document.body.appendChild(s);
    });
    return instaPromessa;
  }

  function blocoInsta(id) {
    var b = document.createElement('blockquote');
    b.className = 'instagram-media';
    b.setAttribute('data-instgrm-permalink', 'https://www.instagram.com/reel/' + id + '/?utm_source=ig_embed&utm_campaign=loading');
    b.setAttribute('data-instgrm-version', '14');
    b.style.cssText = 'background:#fff;border:0;margin:0 auto;max-width:540px;min-width:0;width:100%;';
    var a = document.createElement('a');
    a.href = 'https://www.instagram.com/reel/' + id + '/';
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Ver este vídeo no Instagram';
    b.appendChild(a);
    return b;
  }

  function processa() {
    if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
  }

  function ativaEmbeds() {
    var alvos = todos('[data-embed]');
    if (!alvos.length) return;
    function liga(fig) {
      if (fig.classList.contains('carregado')) return;
      fig.classList.add('carregado');
      var bloco = blocoInsta(fig.getAttribute('data-embed'));
      fig.appendChild(bloco);
      carregaInsta().then(processa, function () {
        fig.classList.remove('carregado');
        if (bloco.parentNode) bloco.parentNode.removeChild(bloco);
      });
    }
    if (!('IntersectionObserver' in window)) { alvos.forEach(liga); return; }
    /* no mural observa a fileira inteira: no celular ela desliza para o lado
       e os vídeos fora da tela nunca cruzariam a janela sozinhos */
    var grupos = [];
    alvos.forEach(function (f) {
      var alvo = f.closest('.mural') || f;
      var g = grupos.filter(function (x) { return x.alvo === alvo; })[0];
      if (!g) { g = { alvo: alvo, figs: [] }; grupos.push(g); }
      g.figs.push(f);
    });
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        grupos.forEach(function (g) { if (g.alvo === e.target) g.figs.forEach(liga); });
      });
    }, { rootMargin: '700px 0px' });
    grupos.forEach(function (g) { obs.observe(g.alvo); });
  }

  /* visor: o reel abre num diálogo, sem sair do site */
  function ativaVisor() {
    var visor = pega('.visor');
    if (!visor || typeof visor.showModal !== 'function') return;
    var palco = pega('[data-visor-palco]', visor);
    var titulo = pega('[data-visor-titulo]', visor);
    var volta = null;
    todos('[data-reel]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        volta = a;
        titulo.textContent = a.getAttribute('data-legenda') || 'Vídeo do Instagram';
        palco.innerHTML = '';
        palco.appendChild(blocoInsta(a.getAttribute('data-reel')));
        visor.showModal();
        carregaInsta().then(processa, function () {
          visor.close();
          window.open(a.href, '_blank', 'noopener');
        });
      });
    });
    pega('[data-visor-fechar]', visor).addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener('close', function () {
      palco.innerHTML = '';
      if (volta) volta.focus({ preventScroll: true });
    });
  }

  function iniciar() {
    guardaOrigem();
    ativaModal();
    ativaFormulario();
    ativaTopo();
    ativaFaixa();
    ativaCarrossel();
    ativaFaq();
    if (!semMovimento) enchesSerragem();
    ativaPalco();
    ativaAnuario();
    ativaJornada();
    ativaCasos();
    ativaRevelacoes();
    ativaEmbeds();
    ativaVisor();
    ativaAno();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
