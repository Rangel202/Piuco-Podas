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


  /* ------------------------------------------------------------------------
     A corda: um só traço do topo ao rodapé, preso por um mosquetão em cada
     seção. Vai sendo "dada" conforme a rolagem desce.
     ------------------------------------------------------------------------ */
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, pai) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(n);
    return n;
  }

  function ativaCorda() {
    var wrap = pega('.descida');
    var svg = pega('.corda');
    if (!wrap || !svg) return;
    var revela = null, mosqs = [], altura = 0, pedido = false;

    function desenha() {
      var base = wrap.getBoundingClientRect();
      var topoW = base.top + window.scrollY;
      var W = wrap.clientWidth;
      altura = wrap.offsetHeight;
      svg.setAttribute('width', W); svg.setAttribute('height', altura);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + altura);
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      var caixa = pega('.hero .caixa').getBoundingClientRect();
      var estreito = W < 900;
      var pista = Math.max(estreito ? 9 : 14, caixa.left - base.left - (estreito ? 12 : 30));

      var pontos = [{ x: pista, y: 0, tipo: 'ini' }];
      todos('[data-no]', wrap).forEach(function (n) {
        var r = n.getBoundingClientRect();
        var y = r.top - base.top;
        if (n.getAttribute('data-no') === 'passa') {
          /* fica na pista até a borda do botão e só então entra nele */
          pontos.push({ x: pista, y: y - 6, tipo: 'reto' });
          pontos.push({ x: r.left - base.left + 26, y: y + r.height / 2, tipo: 'passa' });
          pontos.push({ x: pista, y: y + r.height + 6, tipo: 'reto' });
        } else {
          pontos.push({ x: pista, y: y + 12, tipo: 'mosq' });
        }
      });
      pontos.push({ x: pista, y: altura, tipo: 'fim' });

      /* a corda tem folga: entre mosquetões ela barriga um pouco para os lados */
      var d = 'M' + pontos[0].x + ' ' + pontos[0].y;
      for (var i = 1; i < pontos.length; i++) {
        var a = pontos[i - 1], b = pontos[i];
        var dy = b.y - a.y;
        var folga = (a.x === b.x && dy > 80) ? Math.min(16, dy * .03) * (i % 2 ? 1 : -1) : 0;
        d += ' C' + (a.x + folga).toFixed(1) + ' ' + (a.y + dy * .45).toFixed(1) + ' ' +
             (b.x + folga).toFixed(1) + ' ' + (b.y - dy * .45).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
      }

      var defs = el('defs', {}, svg);
      var clip = el('clipPath', { id: 'corda-revela' }, defs);
      revela = el('rect', { x: -40, y: 0, width: W + 80, height: semMovimento ? altura : 0 }, clip);
      var g = el('g', { 'clip-path': 'url(#corda-revela)' }, svg);
      el('path', { d: d, 'class': 'corda__sombra', transform: 'translate(2 3)' }, g);
      el('path', { d: d, 'class': 'corda__base' }, g);
      el('path', { d: d, 'class': 'corda__trama' }, g);
      el('path', { d: d, 'class': 'corda__trama2' }, g);

      mosqs = [];
      pontos.forEach(function (p) {
        if (p.tipo !== 'mosq') return;
        var m = el('g', { 'class': 'mosq', transform: 'translate(' + (p.x - 11) + ' ' + (p.y - 18) + ')' }, g);
        el('path', { 'class': 'mosq__corpo', d: 'M7 2 H15 C20 2 22 6 22 10 V26 C22 31 18 34 13 34 H9 C4 34 1 31 1 26 V9 C1 5 3 2 7 2 Z' }, m);
        el('path', { 'class': 'mosq__gatilho', d: 'M22 9 L22 25' }, m);
        mosqs.push({ g: m, y: p.y });
      });
      anda();
    }

    function anda() {
      pedido = false;
      if (!revela) return;
      var base = wrap.getBoundingClientRect();
      var ate = semMovimento ? altura : Math.min(altura, -base.top + window.innerHeight * .82);
      revela.setAttribute('height', Math.max(0, ate));
      mosqs.forEach(function (m) { m.g.classList.toggle('fechado', m.y < ate - 30); });
    }

    window.addEventListener('scroll', function () {
      if (!pedido) { pedido = true; requestAnimationFrame(anda); }
    }, { passive: true });
    var tempo;
    function refaz() { clearTimeout(tempo); tempo = setTimeout(desenha, 120); }
    window.addEventListener('resize', refaz);
    window.addEventListener('load', desenha);
    if ('ResizeObserver' in window) new ResizeObserver(refaz).observe(wrap);
    desenha();
  }

  /* ------------------------------------------------------------------------
     Instagram: embed oficial. O script do Instagram só é baixado quando um
     vídeo chega perto da tela (ou quando a pessoa toca num reel).
     ------------------------------------------------------------------------ */
  var instaPromessa = null;
  function carregaInsta() {
    if (instaPromessa) return instaPromessa;
    instaPromessa = new Promise(function (ok, falha) {
      var s = document.createElement('script');
      s.src = 'https://www.instagram.com/embed.js';
      s.async = true;
      s.onload = function () { ok(); };
      s.onerror = falha;
      document.body.appendChild(s);
    });
    return instaPromessa;
  }
  function blocoInsta(id) {
    var b = document.createElement('blockquote');
    b.className = 'instagram-media';
    b.setAttribute('data-instgrm-permalink', 'https://www.instagram.com/reel/' + id + '/?utm_source=ig_embed&utm_campaign=loading');
    b.setAttribute('data-instgrm-version', '14');
    b.style.cssText = 'background:#fff;border:0;margin:0 auto;max-width:540px;min-width:280px;width:100%;';
    var a = document.createElement('a');
    a.href = 'https://www.instagram.com/reel/' + id + '/';
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Ver este vídeo no Instagram';
    b.appendChild(a);
    return b;
  }
  function processa() { if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process(); }

  function ativaEmbeds() {
    var alvos = todos('[data-embed]');
    function liga(fig) {
      if (fig.classList.contains('carregado')) return;
      fig.classList.add('carregado');
      fig.appendChild(blocoInsta(fig.getAttribute('data-embed')));
      carregaInsta().then(processa, function () { fig.classList.remove('carregado'); });
    }
    if (!('IntersectionObserver' in window)) { alvos.forEach(liga); return; }
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { obs.unobserve(e.target); liga(e.target); } });
    }, { rootMargin: '700px 0px' });
    alvos.forEach(function (f) { obs.observe(f); });
  }

  function ativaVisor() {
    var visor = pega('.visor');
    if (!visor || typeof visor.showModal !== 'function') return;
    var palco = pega('[data-visor-palco]', visor);
    var titulo = pega('[data-visor-titulo]', visor);
    var volta = null;
    todos('[data-reel]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        volta = a;
        titulo.textContent = a.getAttribute('data-legenda') || 'Vídeo do Instagram';
        palco.innerHTML = '';
        palco.appendChild(blocoInsta(a.getAttribute('data-reel')));
        visor.showModal();
        carregaInsta().then(processa, function () { window.open(a.href, '_blank', 'noopener'); visor.close(); });
      });
    });
    function fecha() { visor.close(); }
    pega('[data-visor-fechar]', visor).addEventListener('click', fecha);
    visor.addEventListener('click', function (e) { if (e.target === visor) fecha(); });
    visor.addEventListener('close', function () { palco.innerHTML = ''; if (volta) volta.focus(); });
  }

  /* Títulos sobem uma vez; números dos casos contam */
  function ativaRevelacoes() {
    var titulos = todos('.secao .titulo, .servico h3, .caso h3');
    titulos.forEach(function (t) { t.setAttribute('data-revela', ''); });
    observa(titulos, { threshold: 0, rootMargin: '0px 0px -10% 0px' }, function (t) { t.classList.add('visivel'); });
    observa(todos('.caso'), { threshold: 0.35 }, function (caso) {
      todos('.amostra dd', caso).forEach(contaNumero);
    });
  }

  function ativaAno() {
    var el = document.getElementById('ano');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  function iniciar() {
    guardaOrigem();
    ativaModal();
    ativaFormulario();
    ativaTopo();
    ativaCarrossel();
    ativaFaq();
    ativaCorda();
    ativaEmbeds();
    ativaVisor();
    ativaRevelacoes();
    ativaAno();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
