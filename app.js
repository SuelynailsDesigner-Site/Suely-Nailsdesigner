/* =====================================================================
   COMPORTAMENTO DO SITE
   Dados: config.js e fotos.js. Aqui ficam só interações e animações.
   ===================================================================== */
(function () {
'use strict';
var C = window.CONFIG, F = window.FOTOS, G = window.GALERIA;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var raiz = document.documentElement;
var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
var mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out' });
ScrollTrigger.config({ ignoreMobileResize: true });

function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function foto(n, tam, extra) {            // <img> preenchida só quando chega perto da tela
  var f = F[n];
  return '<img data-f="' + n + '" width="' + f.l + '" height="' + f.a + '" alt="' + esc(f.alt) + '" decoding="async" ' + (extra || '') + '>';
}
var fotoObs = new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (!e.isIntersecting) return; fotoObs.unobserve(e.target);
    $$('img[data-f]', e.target).forEach(function (im) {
      var n = im.dataset.f; im.removeAttribute('data-f');
      pegarFoto(n, 'p').then(function (u) { im.src = u; }).catch(function (er) { console.warn(er.message); });
    });
  });
}, { rootMargin: '900px 0px' });
var LUNULA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 22a13 13 0 0 1 26 0 19 19 0 0 0-26 0Z"/></svg>';

$$('.curva').forEach(function (s) { s.insertAdjacentHTML('afterbegin', '<i class="capa" aria-hidden="true"></i>'); });
/* Animações contínuas só rodam com a seção visível */
var foraObs = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('fora', !e.isIntersecting); }); }, { rootMargin: '80px' });
$$('main section').forEach(function (s) { foraObs.observe(s); });

/* ---------- WhatsApp ---------- */
var numero = String(C.whatsapp || '').replace(/\D/g, '');
function zap(txt) { return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(txt); }
function ligarZap(a, txt) { a.href = zap(txt); a.target = '_blank'; a.rel = 'noopener'; }
$$('[data-zap]').forEach(function (a) { ligarZap(a, a.dataset.zap); });

/* ---------- Dados da configuração ---------- */
$$('[data-cfg]').forEach(function (e) { e.textContent = C[e.dataset.cfg]; });
document.title = document.title.replace('Lúnula', C.nome) + (C.cidade ? ' em ' + C.cidade : '');
$('#ano').textContent = new Date().getFullYear();
var prof = C.profissional;
if (prof.nome) $('#profNome').textContent = prof.nome;
if (prof.historia) $('#profHistoria').textContent = prof.historia;
if (prof.experiencia) { $('#profExp').hidden = false; $('#profExp').textContent = prof.experiencia; }

(function contato() {
  function linha(t, v, h) { return '<div><dt>' + t + '</dt>' + (v ? '<dd>' + (h ? '<a href="' + esc(h) + '">' + esc(v) + '</a>' : esc(v)) + '</dd>' : '<dd class="falta">A definir</dd>') + '</div>'; }
  var tel = numero.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
  $('#dadosContato').innerHTML = linha('Endereço', [C.endereco, C.cidade].filter(Boolean).join(', ')) +
    linha('WhatsApp', tel, numero && zap('Olá!')) + (C.email ? linha('E-mail', C.email, 'mailto:' + C.email) : '') +
    linha('Instagram', C.instagram && '@' + C.instagram, 'https://www.instagram.com/' + C.instagram + '/');
  $('#horarios tbody').innerHTML = C.horarios.map(function (h) { return '<tr><td>' + esc(h.dia) + '</td><td' + (h.hora ? '>' + esc(h.hora) : ' class="falta">A definir') + '</td></tr>'; }).join('');
  if (C.endereco) { var m = $('#linkMapa'); m.hidden = false; m.target = '_blank'; m.rel = 'noopener'; m.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.endereco + ', ' + C.cidade); }
  var li = $('#linkInsta');
  if (C.instagram) { li.href = 'https://www.instagram.com/' + C.instagram + '/'; li.target = '_blank'; li.rel = 'noopener'; li.firstChild.textContent = 'Seguir @' + C.instagram; }
  else { li.href = '#galeria'; li.firstChild.textContent = 'Ver a galeria'; }
  $('#contatoFoto').innerHTML = foto('esmaltes', '(max-width:900px) 92vw, 42vw');

  // Dados estruturados para o Google: só entra o que foi preenchido
  var ld = { '@context': 'https://schema.org', '@type': 'NailSalon', name: C.nome, description: $('meta[name=description]').content };
  if (C.site) { ld.url = C.site; ld.image = C.site.replace(/\/$/, '') + '/compartilhar.jpg'; }
  if (numero) ld.telephone = '+' + numero;
  if (C.endereco) ld.address = { '@type': 'PostalAddress', streetAddress: C.endereco, addressLocality: C.cidade, addressCountry: 'BR' };
  if (C.instagram) ld.sameAs = ['https://www.instagram.com/' + C.instagram + '/'];
  ld.makesOffer = C.servicos.map(function (s) { return { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nome, description: s.texto } }; });
  var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  if (C.site) { var l = document.createElement('link'); l.rel = 'canonical'; l.href = C.site; document.head.appendChild(l); }
})();

/* ---------- Serviços ---------- */
$('#listaServicos').innerHTML = C.servicos.map(function (s, i) {
  var preco = s.preco ? '<span class="preco">' + esc(s.preco) + '</span>' :
    '<a class="preco" target="_blank" rel="noopener" href="' + esc(zap('Olá! Gostaria de saber o valor de: ' + s.nome + '.')) + '">Consultar valor</a>';
  return '<article class="cartao"><div class="cartao-foto">' + foto(s.foto, '(max-width:620px) 78vw,(max-width:1100px) 45vw, 23vw', 'style="object-position:' + esc(s.foco) + '"') + '</div><h3>' + esc(s.nome) + '</h3><p>' + esc(s.texto) +
    '</p><p class="dif">' + LUNULA + esc(s.diferencial) + '</p><div class="cartao-pe">' + preco + '<button data-servico="' + i + '" aria-label="Agendar ' + esc(s.nome) + '">Agendar</button></div></article>';
}).join('');
$('#fServico').insertAdjacentHTML('beforeend', C.servicos.map(function (s) { return '<option>' + esc(s.nome) + '</option>'; }).join('') + '<option>Ainda não sei, quero orientação</option>');
$('#listaServicos').addEventListener('click', function (e) {
  var b = e.target.closest('[data-servico]'); if (!b) return;
  $('#fServico').value = C.servicos[b.dataset.servico].nome; mudou(); irPara('#agendar', '#fNome');
});
function irPara(s, foco) {
  $(s).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
  if (foco) setTimeout(function () { $(foco).focus({ preventScroll: true }); }, calmo ? 0 : 1100);
}

/* ---------- Monte a sua unha ---------- */
var FORMAS = {   // todos os desenhos têm os mesmos pontos, por isso um vira o outro
  Quadrada:  'M10 60 L10 150 C10 178 30 190 50 190 C70 190 90 178 90 150 L90 60 C90 40 90 30 84 27 L16 27 C10 30 10 40 10 60 Z',
  Oval:      'M10 80 L10 150 C10 178 30 190 50 190 C70 190 90 178 90 150 L90 80 C90 44 74 24 50 24 L50 24 C26 24 10 44 10 80 Z',
  Amendoada: 'M10 92 L10 150 C10 178 30 190 50 190 C70 190 90 178 90 150 L90 92 C90 52 66 16 52 9 L48 9 C34 16 10 52 10 92 Z',
  Bailarina: 'M10 96 L10 150 C10 178 30 190 50 190 C70 190 90 178 90 150 L90 96 C90 62 78 20 72 6 L28 6 C22 20 10 62 10 96 Z',
  Stiletto:  'M10 104 L10 150 C10 178 30 190 50 190 C70 190 90 178 90 150 L90 104 C88 62 60 14 51 -8 L49 -8 C40 14 12 62 10 104 Z'
};
var CORES = [['Nude pele', '#d8a48f'], ['Rosé', '#c4747e'], ['Champagne', '#d2ae79'], ['Leite', '#f1e4de'], ['Cereja', '#b01f31'], ['Vinho', '#5d1629'], ['Café', '#553128'], ['Grafite', '#37333d']];
var ACAB = ['Brilho', 'Fosco', 'Cromado', 'Francesinha'];
var estilo = { forma: 'Amendoada', cor: 1, acab: 'Brilho' }, estiloEnviado = null;
(function montador() {
  var d = FORMAS.Amendoada, esc5 = [[40, 92, .78, -13], [150, 34, .92, -6], [268, 6, 1, 0], [388, 30, .93, 6], [500, 96, .72, 13]];
  $('#vitrine').innerHTML = '<div class="vitrine-mov"><svg viewBox="18 0 620 380" role="img" aria-labelledby="vitTit"><title id="vitTit">Prévia do estilo</title><defs>' +
    '<clipPath id="ucl"><path class="forma" d="' + d + '"/></clipPath>' +
    '<linearGradient id="uVol" x1="0" x2="1"><stop stop-color="#000" stop-opacity=".42"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient>' +
    '<linearGradient id="uCro" x1="0" x2="1" y2=".14"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".16" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#000" stop-opacity=".38"/><stop offset=".46" stop-color="#fff" stop-opacity=".75"/><stop offset=".62" stop-color="#000" stop-opacity=".5"/><stop offset=".8" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>' +
    '<linearGradient id="uLuz" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>' +
    '<radialGradient id="uFg"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="uSo"><stop stop-color="#12040a" stop-opacity=".62"/><stop offset=".55" stop-color="#12040a" stop-opacity=".34"/><stop offset="1" stop-color="#12040a" stop-opacity="0"/></radialGradient>' +
    '<g id="uNail"><g clip-path="url(#ucl)"><rect id="uA" x="0" y="-20" width="100" height="220"/><path id="uB" d="M-10 0 Q50 -22 110 0 V240 H-10Z"/>' +
    '<path id="uTip" d="M-5 -30 H105 V70 Q50 22 -5 70Z"/>' +
    '<path d="M22 190 A28 22 0 0 1 78 190Z" fill="#fff" opacity=".13"/>' +
    '<rect id="uCr" x="0" y="-20" width="100" height="220" fill="url(#uCro)" style="mix-blend-mode:soft-light"/><rect x="0" y="-20" width="100" height="220" fill="url(#uVol)"/>' +
    '<g id="uGl"><path d="M27 50 C20 78 20 120 24 158 C28 162 33 160 33 154 C31 120 32 84 37 56 C37 46 30 44 27 50Z" fill="url(#uLuz)" stroke="#fff" stroke-opacity=".16" stroke-width="3.5"/><path d="M78 92 Q80 130 76 160" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>' +
    '<ellipse id="uFo" cx="38" cy="95" rx="30" ry="84" fill="url(#uFg)" opacity="0"/></g></g></defs>' +
    esc5.map(function (e) { return '<g transform="translate(' + e[0] + ' ' + e[1] + ') rotate(' + e[3] + ' 50 190) scale(' + (e[2] * 1.28) + ' ' + (e[2] * 1.72) + ')"><ellipse cx="50" cy="128" rx="74" ry="98" fill="url(#uSo)"/><g class="unha"><use href="#uNail"/></g></g>'; }).join('') + '</svg></div>';
  $('#opFormas').innerHTML = Object.keys(FORMAS).map(function (k) { return '<button type="button" data-v="' + k + '"><svg viewBox="0 -8 100 200" aria-hidden="true"><path d="' + FORMAS[k] + '"/></svg>' + k + '</button>'; }).join('');
  $('#opCores').innerHTML = CORES.map(function (c, i) { return '<button type="button" data-v="' + i + '" style="--cor:' + c[1] + '" aria-label="' + c[0] + '" title="' + c[0] + '"></button>'; }).join('');
  $('#opAcab').innerHTML = ACAB.map(function (a) { return '<button type="button" data-v="' + a + '">' + a + '</button>'; }).join('');
  function marcar() {
    [['#opFormas', estilo.forma], ['#opCores', String(estilo.cor)], ['#opAcab', estilo.acab]].forEach(function (p) { $$(p[0] + ' button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === p[1]); }); });
    $('#nomeCor').textContent = CORES[estilo.cor][0];
    $('#vitTit').textContent = 'Prévia: ' + textoEstilo(estilo);
  }
  // Na francesinha a cor escolhida vai para a ponta e a base fica nude
  function corBase() { return estilo.acab === 'Francesinha' ? '#e6bfb1' : CORES[estilo.cor][1]; }
  function pintar(anima) {
    var a = $('#uA'), b = $('#uB'), c = corBase(), t = anima && !calmo ? 1 : 0, fr = estilo.acab === 'Francesinha';
    gsap.killTweensOf([a, b]);
    if (b.dataset.c) a.setAttribute('fill', b.dataset.c);
    if (t && b.dataset.c !== c) {        // a cor nova sobe da cutícula à ponta
      b.setAttribute('fill', c); gsap.fromTo(b, { attr: { transform: 'translate(0 215)' } }, { attr: { transform: 'translate(0 -30)' }, duration: 1.1, ease: 'power2.inOut' });
    } else { b.setAttribute('fill', c); b.setAttribute('transform', 'translate(0 -30)'); if (!b.dataset.c) a.setAttribute('fill', c); }
    b.dataset.c = c;
    gsap.to('#uTip', { attr: { fill: CORES[estilo.cor][1] }, opacity: fr ? 1 : 0, y: fr ? 0 : -50, duration: .9 * t });
    gsap.to('#uCr', { opacity: estilo.acab === 'Cromado' ? 1 : 0, duration: .7 * t });
    gsap.to('#uGl', { opacity: estilo.acab === 'Fosco' ? 0 : 1, duration: .7 * t });
    gsap.to('#uFo', { opacity: estilo.acab === 'Fosco' ? .26 : 0, duration: .7 * t });
  }
  $('#uTip').setAttribute('fill', CORES[1][1]);
  $('#opFormas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estilo.forma = b.dataset.v; marcar(); gsap.to('#vitrine .forma', { attr: { d: FORMAS[estilo.forma] }, duration: calmo ? 0 : 1, ease: 'elastic.out(1,.75)', overwrite: true }); });
  $('#opCores').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estilo.cor = +b.dataset.v; marcar(); pintar(true); });
  $('#opAcab').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; estilo.acab = b.dataset.v; marcar(); pintar(true); });
  $('#levarEstilo').addEventListener('click', function () { estiloEnviado = { forma: estilo.forma, cor: estilo.cor, acab: estilo.acab }; mudou(); irPara('#agendar', '#fNome'); });
  $('#tirarEstilo').addEventListener('click', function () { estiloEnviado = null; mudou(); $('#fObs').focus(); });
  marcar(); pintar(false);
  if (mouse && !calmo) {
    var s = $('.vitrine-mov'), rx = gsap.quickTo(s, 'rotationX', { duration: .9 }), ry = gsap.quickTo(s, 'rotationY', { duration: .9 });
    $('#formatos').addEventListener('pointermove', function (e) { ry((e.clientX / innerWidth - .5) * 16); rx((e.clientY / innerHeight - .5) * -10); });
  }
})();
function textoEstilo(e) { return e.forma + ', ' + CORES[e.cor][0] + ', ' + e.acab.toLowerCase(); }

/* ---------- Galeria ---------- */
var CATS = [['todas', 'Todas'], ['naturais', 'Naturais'], ['gel', 'Em gel'], ['alongamentos', 'Alongamentos'], ['francesinhas', 'Francesinhas'], ['decoradas', 'Decoradas'], ['nail-art', 'Nail art'], ['delicadas', 'Delicadas'], ['sofisticadas', 'Sofisticadas']];
var pecas = [], listaLupa = [], catAtual = 'todas', galeriaT = 0;
(function galeria() {
  var mos = $('#mosaico'), fil = $('#filtros');
  fil.innerHTML = CATS.map(function (c, i) { return '<button data-c="' + c[0] + '" aria-pressed="' + !i + '">' + (i ? '' : '<span class="marca-f"></span>') + c[1] + '</button>'; }).join('');
  mos.innerHTML = G.map(function (g, i) {
    return '<button class="peca fx-' + g.fx + '" data-i="' + i + '" data-e="' + (i * 7 % 4) + '" aria-label="Ampliar: ' + esc(g.titulo) + '"><span class="move"><span class="corte">' + foto(g.foto, '(max-width:620px) 48vw,(max-width:1000px) 34vw, 28vw') + '<span class="luz"></span><span class="nome">' + esc(g.titulo) + '</span></span></span></button>';
  }).join('');
  pecas = $$('.peca', mos).map(function (el, i) { return { el: el, g: G[i], on: true, lw: 1 }; });

  // Colunas de larguras diferentes: composição assimétrica sem cortar as fotos
  function medidas(W, qtd) {
    var gap = W < 620 ? 8 : 16, p = W < 620 ? [1.12, .88] : W < 1000 ? [1.15, .85, 1] : [1.2, .8, 1.05, .95];
    if (qtd < p.length) p = p.slice(0, Math.max(qtd, 2));
    var s = p.reduce(function (a, b) { return a + b; }, 0), util = W - gap * (p.length - 1), x = 0;
    if (qtd < 4 && W > 1000) { util = Math.min(util, qtd * 420); }
    return { gap: gap, cols: p.map(function (k, i) { var w = util * k / s, c = { x: x, w: w, y: W < 620 ? 0 : [0, 70, 24, 110][i] }; x += w + gap; return c; }) };
  }
  function posicionar(anima) {
    var W = mos.clientWidth, vis = pecas.filter(function (p) { return p.on; }), m = medidas(W, vis.length), fim = 0;
    vis.forEach(function (p) {
      var f = F[p.g.foto], c = m.cols.reduce(function (a, b) { return b.y < a.y - 4 ? b : a; });
      p.x = c.x; p.y = c.y; p.w = c.w; p.h = c.w * Math.min(Math.max(f.a / f.l, .62), 1.5);
      c.y += p.h + m.gap; fim = Math.max(fim, c.y);
    });
    if (!anima) {
      vis.forEach(function (p) { gsap.set(p.el, { x: p.x, y: p.y, width: p.w, height: p.h, scale: 1 }); p.lw = p.w; });
      mos.style.height = fim + 'px';
    }
    return { vis: vis, fim: fim };
  }
  function filtrar(cat, bt) {
    if (cat === catAtual) return; catAtual = cat;
    var marca = $('.marca-f', fil), de = marca.getBoundingClientRect();
    $$('button', fil).forEach(function (b) { b.setAttribute('aria-pressed', b === bt); });
    bt.appendChild(marca); var pa = marca.getBoundingClientRect(), t = calmo ? 0 : 1;
    gsap.fromTo(marca, { x: de.left - pa.left, y: de.top - pa.top, width: de.width, height: de.height }, { x: 0, y: 0, width: pa.width, height: pa.height, duration: .7 * t, ease: 'expo.out', overwrite: true, onComplete: function () { marca.removeAttribute('style'); } });
    if (fil.scrollWidth > fil.clientWidth) fil.scrollTo({ left: bt.offsetLeft - fil.clientWidth / 2 + bt.offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' });
    var antes = pecas.map(function (p) { return p.on; });
    pecas.forEach(function (p) { p.on = cat === 'todas' || (' ' + p.g.cat + ' ').indexOf(' ' + cat + ' ') >= 0; });
    var r = posicionar(true), n = 0;
    // Cada foto já recebe o tamanho final; só posição e escala são animadas
    pecas.forEach(function (p, i) {
      var el = p.el; gsap.killTweensOf(el);
      var x0 = +gsap.getProperty(el, 'x'), y0 = +gsap.getProperty(el, 'y'), s0 = +gsap.getProperty(el, 'scaleX'), w0 = p.lw * s0;
      if (p.on) {
        el.classList.add('vista'); el.style.visibility = 'visible'; el.disabled = false;
        if (p.lw !== p.w) { el.style.width = p.w + 'px'; el.style.height = p.h + 'px'; p.lw = p.w; }
        if (antes[i]) gsap.fromTo(el, { x: x0, y: y0, scale: w0 / p.w }, { x: p.x, y: p.y, scale: 1, opacity: 1, duration: .95 * t, ease: 'expo.inOut', force3D: true });
        else gsap.fromTo(el, { x: p.x + p.w * .09, y: p.y + p.h * .09, opacity: 0, scale: .82 }, { x: p.x, y: p.y, opacity: 1, scale: 1, duration: .8 * t, delay: (.35 + n++ * .05) * t });
      } else if (antes[i]) { el.disabled = true; gsap.to(el, { x: x0 + w0 * .07, y: y0 + w0 * .07, opacity: 0, scale: s0 * .86, duration: .4 * t, ease: 'power2.in', onComplete: function () { el.style.visibility = 'hidden'; } }); }
      else { el.disabled = true; el.style.visibility = 'hidden'; }
    });
    // a altura muda uma vez só: antes se a galeria cresce, depois se encolhe
    clearTimeout(galeriaT); var ajusta = function () { mos.style.height = r.fim + 'px'; ScrollTrigger.refresh(); };
    if (r.fim >= mos.offsetHeight) mos.style.height = r.fim + 'px';
    galeriaT = setTimeout(ajusta, 1000 * t);
    $('#contagem').textContent = r.vis.length + ' fotos em ' + bt.textContent;
  }
  fil.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filtrar(b.dataset.c, b); });
  mos.addEventListener('click', function (e) {
    var b = e.target.closest('.peca'); if (!b) return;
    var v = pecas.filter(function (p) { return p.on; });
    abrirLupa(v.map(function (p) { return { foto: p.g.foto, titulo: p.g.titulo, el: $('.corte', p.el) }; }), v.findIndex(function (p) { return p.el === b; }));
  });
  posicionar(false);
  var lw = mos.clientWidth;
  new ResizeObserver(function () { if (mos.clientWidth !== lw) { lw = mos.clientWidth; pecas.forEach(function (p) { gsap.killTweensOf(p.el); if (p.on) gsap.set(p.el, { opacity: 1, scale: 1 }); }); posicionar(false); ScrollTrigger.refresh(); } }).observe(mos);
  var ob = new IntersectionObserver(function (es) {
    es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) { ob.unobserve(e.target); setTimeout(function () { e.target.classList.add('vista'); }, i * 90); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  pecas.forEach(function (p) { ob.observe(p.el); });
})();

/* ---------- Posição do mouse dentro das fotos (profundidade) ---------- */
if (mouse && !calmo) {
  var mover = function (sel, inclina) {
    $$(sel).forEach(function (el) {
      var ry = inclina && gsap.quickTo(el, 'rotationY', { duration: .6 }), rx = inclina && gsap.quickTo(el, 'rotationX', { duration: .6 });
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1;
        el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3));
        if (inclina) { ry(x * 9); rx(-y * 7); }
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); if (inclina) { ry(0); rx(0); } });
    });
  };
  mover('.fx-prof'); mover('.cartao-foto', true);
  // Botões principais acompanham o cursor de leve
  $$('.hero .bt, #levarEstilo, .bt-g').forEach(function (b) {
    var x = gsap.quickTo(b, 'x', { duration: .5 }), y = gsap.quickTo(b, 'y', { duration: .5 });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .18); y((e.clientY - r.top - r.height / 2) * .28); });
    b.addEventListener('pointerleave', function () { x(0); y(0); });
  });
}

/* ---------- Foto ampliada ---------- */
var lupa = $('#lupa'), palcoL = $('#lupaPalco'), iL = 0, figL = null, ocupada = false;
function caixaL(n) {                      // maior retângulo que cabe na tela
  var f = F[n], cel = innerWidth < 700, mw = innerWidth - (cel ? 24 : 190), mh = innerHeight - (cel ? 240 : 170), w = Math.min(mw, mh * f.l / f.a), h = w * f.a / f.l;
  return { w: w, h: h, x: (innerWidth - w) / 2, y: (cel ? 78 : 60) + (mh - h) / 2 + (cel ? 0 : 10) };
}
function figura(i) {
  var it = listaLupa[i], b = caixaL(it.foto), fg = document.createElement('figure');
  fg.innerHTML = foto(it.foto, '', 'draggable="false"').replace('data-f=', 'data-g=');
  // começa com a foto da página e troca pela grande quando ela estiver decodificada
  var im = $('img', fg), gr = false;
  pegarFoto(it.foto, 'p').then(function (u) { if (!gr) im.src = u; });
  pegarFoto(it.foto, 'g').then(function (u) { var t = new Image(); t.src = u; return t.decode().then(function () { gr = true; im.src = u; }); }).catch(function () {});
  fg.style.cssText = 'left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px';
  palcoL.appendChild(fg); return fg;
}
function legenda() {
  var it = listaLupa[iL];
  $('#lupaLegenda').textContent = it.titulo;
  ligarZap($('#lupaZap'), 'Olá! Vi no site a foto "' + it.titulo + '" e gostaria de fazer uma unha nesse estilo.');
}
function recorte(el, b) {                 // de onde a foto cresce
  var r = el.getBoundingClientRect(), s = Math.max(r.width / b.w, r.height / b.h);
  return { s: s, x: r.left + r.width / 2 - b.x - b.w / 2, y: r.top + r.height / 2 - b.y - b.h / 2, cx: Math.max(0, (1 - r.width / s / b.w) * 50), cy: Math.max(0, (1 - r.height / s / b.h) * 50) };
}
function abrirLupa(lista, i) {
  listaLupa = lista; iL = i; palcoL.innerHTML = ''; palcoL.className = 'lupa-palco'; lupa.showModal(); document.body.classList.add('preso');
  figL = figura(i); legenda();
  var so = lista.length < 2; $('#lupaAnt').hidden = $('#lupaProx').hidden = so;
  if (calmo) return;
  ocupada = true; var b = caixaL(lista[i].foto), r = recorte(lista[i].el, b);
  gsap.fromTo(lupa, { '--bd': 0 }, { '--bd': 1, duration: .6 });
  gsap.fromTo(figL, { x: r.x, y: r.y, scale: r.s, clipPath: 'inset(' + r.cy + '% ' + r.cx + '% round 14px)' }, { x: 0, y: 0, scale: 1, clipPath: 'inset(0% 0% round 14px)', duration: .95, ease: 'expo.inOut', onComplete: function () { ocupada = false; } });
  gsap.fromTo('.lupa>button,.lupa-legenda,.lupa-zap', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, delay: .6, stagger: .05, clearProps: 'transform,opacity' });
}
function passar(d) {
  if (ocupada || listaLupa.length < 2) return;
  iL = (iL + d + listaLupa.length) % listaLupa.length; palcoL.className = 'lupa-palco';
  var velha = figL; figL = figura(iL); legenda();
  if (calmo) { velha.remove(); return; }
  ocupada = true;
  gsap.to(velha, { xPercent: -26 * d, scale: .9, opacity: 0, duration: .8, ease: 'power3.inOut', onComplete: function () { velha.remove(); } });
  gsap.fromTo(figL, { clipPath: d > 0 ? 'inset(0% 0% 0% 100% round 14px)' : 'inset(0% 100% 0% 0% round 14px)', x: 90 * d }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', x: 0, duration: .95, ease: 'expo.inOut', onComplete: function () { ocupada = false; } });
  gsap.fromTo($('img', figL), { scale: 1.25 }, { scale: 1, duration: 1.3, ease: 'power3.out', clearProps: 'transform' });
}
function fecharLupa() {
  if (!lupa.open || lupa.dataset.fim) return;
  var fim = function () { lupa.close(); delete lupa.dataset.fim; ocupada = false; document.body.classList.remove('preso'); gsap.set(lupa, { clearProps: '--bd' }); var el = listaLupa[iL].el.closest('button,a'); if (el) el.focus({ preventScroll: true }); };
  if (calmo) return fim();
  lupa.dataset.fim = 1; palcoL.className = 'lupa-palco'; $('img', figL).style.transform = '';
  var el = listaLupa[iL].el, q = el.getBoundingClientRect();
  gsap.killTweensOf(figL); gsap.to(lupa, { '--bd': 0, duration: .55, delay: .1 });
  gsap.to('.lupa>button,.lupa-legenda,.lupa-zap', { opacity: 0, duration: .2, onComplete: function () { gsap.set('.lupa>button,.lupa-legenda,.lupa-zap', { clearProps: 'opacity', delay: .6 }); } });
  if (q.bottom > 0 && q.top < innerHeight) { var r = recorte(el, caixaL(listaLupa[iL].foto)); gsap.to(figL, { x: r.x, y: r.y, scale: r.s, clipPath: 'inset(' + r.cy + '% ' + r.cx + '% round 14px)', duration: .7, ease: 'expo.inOut', onComplete: fim }); }
  else gsap.to(figL, { opacity: 0, scale: .9, duration: .4, onComplete: fim });
}
$('#lupaAnt').addEventListener('click', function () { passar(-1); });
$('#lupaProx').addEventListener('click', function () { passar(1); });
$('#lupaFecha').addEventListener('click', fecharLupa);
lupa.addEventListener('cancel', function (e) { e.preventDefault(); fecharLupa(); });
lupa.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') passar(1); if (e.key === 'ArrowLeft') passar(-1); });
(function gestos() {                      // arrastar troca de foto; tocar amplia; ampliada, arrastar passeia
  var ini = null, px = 0, py = 0, Z = 2.4;
  function aplicar() { var m = 50 * (1 - 1 / Z); px = Math.max(-m, Math.min(m, px)); py = Math.max(-m, Math.min(m, py)); $('img', figL).style.transform = 'scale(' + Z + ') translate(' + px + '%,' + py + '%)'; }
  palcoL.addEventListener('pointerdown', function (e) { if (e.button) return; ini = { x: e.clientX, y: e.clientY, px: px, py: py, alvo: e.target, t: Date.now() }; try { palcoL.setPointerCapture(e.pointerId); } catch (_) {} });
  palcoL.addEventListener('pointermove', function (e) {
    var amp = palcoL.classList.contains('amplia'), r = figL && { w: figL.offsetWidth, h: figL.offsetHeight };
    if (!r) return;
    if (amp && e.pointerType === 'mouse') { var b = figL.getBoundingClientRect(); px = -((e.clientX - b.left) / b.width - .5) * 60; py = -((e.clientY - b.top) / b.height - .5) * 60; aplicar(); }
    else if (amp && ini) { palcoL.classList.add('arrasta'); px = ini.px + (e.clientX - ini.x) / r.w * 100 / Z; py = ini.py + (e.clientY - ini.y) / r.h * 100 / Z; aplicar(); }
    else if (ini && !ocupada && !calmo) gsap.set(figL, { x: (e.clientX - ini.x) * .6 });
  });
  function solta(e) {
    if (!ini) return; var dx = e.clientX - ini.x, dy = e.clientY - ini.y, alvo = ini.alvo, amp = palcoL.classList.contains('amplia'); ini = null; palcoL.classList.remove('arrasta');
    if (ocupada) return;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      gsap.set(figL, { x: 0 });
      if (alvo.tagName !== 'IMG') return fecharLupa();
      if (amp) { palcoL.classList.remove('amplia'); alvo.style.transform = ''; }
      else { palcoL.classList.add('amplia'); var b = figL.getBoundingClientRect(); px = -((e.clientX - b.left) / b.width - .5) * 60; py = -((e.clientY - b.top) / b.height - .5) * 60; aplicar(); }
    } else if (!amp) { if (Math.abs(dx) > 60 && listaLupa.length > 1) passar(dx < 0 ? 1 : -1); else gsap.to(figL, { x: 0, duration: .4 }); }
  }
  palcoL.addEventListener('pointerup', solta);
  palcoL.addEventListener('pointercancel', function () { ini = null; if (figL) gsap.to(figL, { x: 0, duration: .3 }); });
})();
addEventListener('resize', function () { if (lupa.open && figL && !ocupada) { var b = caixaL(listaLupa[iL].foto); gsap.set(figL, { left: b.x, top: b.y, width: b.w, height: b.h }); } });

/* ---------- Estúdio: a foto troca conforme o texto passa ---------- */
(function historia() {
  var arts = $$('#historiaTextos article'), box = $('#historiaFotos');
  arts.forEach(function (a) {
    var im = foto(a.dataset.foto, '(max-width:900px) 88vw, 48vw', 'style="object-position:' + a.dataset.foco + '"');
    var f1 = document.createElement('figure'); f1.innerHTML = im; box.appendChild(f1);
    var f2 = document.createElement('figure'); f2.innerHTML = im; a.insertBefore(f2, a.firstChild);
  });
  var figs = $$('figure', box), at = 0, z = 1;
  figs.forEach(function (f, i) { f.style.zIndex = i ? 0 : 1; });
  function troca(i) {
    if (i === at) return; var sobe = i > at; at = i; var f = figs[i]; f.style.zIndex = ++z;
    if (calmo) return;
    gsap.fromTo(f, { clipPath: sobe ? 'ellipse(90% 0% at 50% 100%)' : 'ellipse(90% 0% at 50% 0%)' }, { clipPath: sobe ? 'ellipse(120% 125% at 50% 100%)' : 'ellipse(120% 125% at 50% 0%)', duration: 1.2, ease: 'power3.inOut', overwrite: true });
    gsap.fromTo($('img', f), { scale: 1.22 }, { scale: 1, duration: 1.6, overwrite: true });
  }
  arts.forEach(function (a, i) { ScrollTrigger.create({ trigger: a, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) troca(i); } }); });
})();

/* ---------- Avaliações ---------- */
(function avaliacoes() {
  var t = $('#trilho'), est = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.2l-5.8 3.2 1.3-6.5L2.7 9.4l6.5-.8z"/></svg>';
  t.innerHTML = C.depoimentos.map(function (d) {
    var n = Math.round(d.nota);
    return '<article class="aval"><div class="estrelas" role="img" aria-label="Nota ' + n + ' de 5">' + [1, 2, 3, 4, 5].map(function (k) { return k <= n ? est : est.replace('<svg', '<svg class="off"'); }).join('') + '</div><blockquote>' + esc(d.texto) + '</blockquote><footer><div><b>' + esc(d.nome) + '</b><span>' + esc(d.servico) + '</span></div>' + (d.exemplo ? '<mark>Exemplo</mark>' : '') + '</footer></article>';
  }).join('');
  $('#notaDemo').hidden = !C.depoimentos.some(function (d) { return d.exemplo; });
  var cs = $$('.aval', t), pts = $('#pontos'); pts.innerHTML = cs.map(function () { return '<i></i>'; }).join('');
  var at = 0;
  function ver() {
    var e0 = cs[0].offsetLeft, max = t.scrollWidth - t.clientWidth, melhor = 1e9;
    cs.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - e0 - t.scrollLeft); if (d < melhor) { melhor = d; at = i; } });
    if (t.scrollLeft >= max - 4 && max > 4) at = cs.length - 1;
    cs.forEach(function (c, i) { var fora = c.offsetLeft - e0 - t.scrollLeft < -60 ? 1 : 0; c.style.setProperty('--s', fora ? .93 : 1); c.style.setProperty('--o', fora ? .45 : 1); pts.children[i].className = i === at ? 'on' : ''; });
    $('#avAnt').disabled = t.scrollLeft < 8; $('#avProx').disabled = t.scrollLeft >= max - 8;
  }
  function ir(d) { var i = Math.max(0, Math.min(cs.length - 1, at + d)); t.scrollTo({ left: cs[i].offsetLeft - cs[0].offsetLeft, behavior: calmo ? 'auto' : 'smooth' }); }
  $('#avAnt').onclick = function () { ir(-1); }; $('#avProx').onclick = function () { ir(1); };
  t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); } });
  var qv = 0; t.addEventListener('scroll', function () { if (!qv) qv = requestAnimationFrame(function () { qv = 0; ver(); }); }, { passive: true }); addEventListener('resize', ver); ver();
})();

/* ---------- Agendamento ---------- */
var form = $('#form'), CAMPOS = ['fNome', 'fServico', 'fData', 'fHora', 'fObs'];
var hoje = new Date(), hojeISO = [hoje.getFullYear(), ('0' + (hoje.getMonth() + 1)).slice(-2), ('0' + hoje.getDate()).slice(-2)].join('-');
$('#fData').min = hojeISO;
function dataBR(v) { var p = v.split('-'); if (p.length < 3) return ''; var d = new Date(+p[0], p[1] - 1, +p[2]); return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }); }
function mensagem(html) {
  var v = function (id, pad) { var x = $('#' + id).value.trim(); if (id === 'fData' && x) x = dataBR(x); x = x || (html ? pad : ''); return html ? (x === pad ? '<span>' + esc(x) + '</span>' : '<b>' + esc(x) + '</b>') : x; };
  var l = ['Olá! Meu nome é ' + v('fNome', '(seu nome)') + ' e gostaria de agendar um horário.', '',
    'Procedimento: ' + v('fServico', '(escolha o procedimento)'), 'Data de preferência: ' + v('fData', '(escolha a data)'), 'Horário de preferência: ' + v('fHora', '(escolha o horário)')];
  if (estiloEnviado) l.push('Estilo: ' + (html ? '<b>' + esc(textoEstilo(estiloEnviado)) + '</b>' : textoEstilo(estiloEnviado)));
  if ($('#fObs').value.trim()) l.push('Observações: ' + v('fObs', ''));
  l.push('', 'Aguardo a confirmação. Obrigada!');
  return l.join('\n');
}
function mudou() {
  $('#campoEstilo').hidden = !estiloEnviado;
  if (estiloEnviado) { $('#estiloTexto').textContent = textoEstilo(estiloEnviado); $('#estiloCor').style.background = CORES[estiloEnviado.cor][1]; }
  var h = mensagem(true), b = $('#balao'); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; }
  try { sessionStorage.setItem('pedido', JSON.stringify({ c: CAMPOS.map(function (i) { return $('#' + i).value; }), e: estiloEnviado })); } catch (_) {}
}
try { var sv = JSON.parse(sessionStorage.getItem('pedido')); if (sv) { CAMPOS.forEach(function (i, k) { $('#' + i).value = sv.c[k] || ''; }); estiloEnviado = sv.e; } } catch (_) {}
mudou();
function validar(id) {
  var e = $('#' + id), v = e.value.trim(), m = '';
  if (id === 'fNome' && v.length < 2) m = 'Escreva seu nome para o estúdio saber quem é.';
  if (id === 'fServico' && !v) m = 'Escolha um procedimento. Se estiver em dúvida, use a última opção da lista.';
  if (id === 'fData') m = !v ? 'Escolha uma data de preferência.' : v < hojeISO ? 'Essa data já passou. Escolha de hoje em diante.' : '';
  if (id === 'fHora' && !v) m = 'Escolha um horário de preferência.';
  var er = $('#e' + id.slice(1)); if (er) er.textContent = m;
  if (m) e.setAttribute('aria-invalid', 'true'); else e.removeAttribute('aria-invalid');
  return !m;
}
form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) validar(e.target.id); mudou(); });
form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var ruins = ['fNome', 'fServico', 'fData', 'fHora'].filter(function (i) { return !validar(i); });
  if (ruins.length) { $('#' + ruins[0]).focus(); if (!calmo) gsap.fromTo('.campo:has([aria-invalid])', { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1,.35)', clearProps: 'transform' }); return; }
  var url = zap(mensagem(false)), a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  $('#retorno').innerHTML = 'Sua mensagem está pronta no WhatsApp. ' + (numero ? 'Toque em enviar e aguarde a confirmação do estúdio.' : 'O número do estúdio ainda não foi configurado, então escolha o contato na lista.') + ' Se não abriu, <a target="_blank" rel="noopener" href="' + esc(url) + '">abra por aqui</a>.';
});

/* ---------- Perguntas ---------- */
$('#listaPerguntas').innerHTML = C.perguntas.map(function (q, i) { return '<div class="perg"><h3><button aria-expanded="false" aria-controls="r' + i + '">' + esc(q.p) + '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 12a14 14 0 0 0 20 0"/></svg></button></h3><div class="resp" id="r' + i + '"><p>' + esc(q.r) + '</p></div></div>'; }).join('');
$('#listaPerguntas').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return; var p = b.closest('.perg'), ab = !p.classList.contains('ab');
  $$('.perg.ab').forEach(function (o) { o.classList.remove('ab'); $('button', o).setAttribute('aria-expanded', 'false'); });
  if (ab) { p.classList.add('ab'); b.setAttribute('aria-expanded', 'true'); }
  setTimeout(function () { ScrollTrigger.refresh(); }, 650);
});

/* ---------- Instagram ---------- */
$('#feed').innerHTML = C.feed.map(function (p) { return '<a href="' + esc(p.link || '#instagram') + '"' + (p.link ? ' target="_blank" rel="noopener"' : ' data-lupa') + '>' + foto(p.foto, '(max-width:800px) 32vw, 16vw') + '</a>'; }).join('');
$('#feed').addEventListener('click', function (e) {
  var a = e.target.closest('[data-lupa]'); if (!a) return; e.preventDefault();
  var l = $$('[data-lupa]', this);
  abrirLupa(l.map(function (x) { var n = C.feed[$$('a', $('#feed')).indexOf(x)].foto; return { foto: n, titulo: F[n].alt, el: x }; }), l.indexOf(a));
});

/* ---------- Fotos: observa os blocos (a máscara de entrada esconderia a própria imagem) ---------- */
$$('.cartoes, .peca, .historia-fotos, .historia-textos article, .feed, .contato-foto').forEach(function (b) { fotoObs.observe(b); });

/* ---------- Topo, menu e progresso ---------- */
(function topo() {
  var t = $('#topo'), b = $('#abreMenu'), m = $('#menu'), ult = 0, links = $$('a[href^="#"]', m), hero = $('#inicio');
  links.forEach(function (a, i) { a.style.setProperty('--i', i); });
  function menu(ab) { t.classList.toggle('aberto', ab); b.setAttribute('aria-expanded', ab); b.setAttribute('aria-label', ab ? 'Fechar menu' : 'Abrir menu'); document.body.classList.toggle('preso', ab); }
  b.addEventListener('click', function () { menu(!t.classList.contains('aberto')); });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && t.classList.contains('aberto')) { menu(false); b.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', function () { menu(false); });
  var q = false;
  var vh, hH, total, agT, agB, barra = $('#progresso'), flut = $('#zapFlutua'), est = {};
  function medir() { vh = innerHeight; hH = hero.offsetHeight; total = Math.max(1, raiz.scrollHeight - vh); var a = $('#agendar').getBoundingClientRect(); agT = a.top + scrollY; agB = a.bottom + scrollY; }
  function classe(el, c, v) { if (est[c + el.id] !== v) { est[c + el.id] = v; el.classList.toggle(c, v); } }
  function rolar() {
    q = false; var y = scrollY, fimHero = hH - vh * .9;
barra.style.transform = 'scaleX(' + Math.min(1, y / total).toFixed(4) + ')';
    classe(t, 'rolou', y > fimHero); classe(t, 'sobre-foto', y <= fimHero && !calmo && y > (hH - vh) * .34);
    if (Math.abs(y - ult) > 6) { classe(t, 'some', y > ult && y > fimHero && !t.classList.contains('aberto')); ult = y; }
    classe(flut, 'some', (innerWidth < 700 && y < vh * .4) || (agT - y < vh * .6 && agB - y > vh * .5));
  }
  addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(rolar); } }, { passive: true }); medir(); rolar();
  ScrollTrigger.addEventListener('refresh', function () { medir(); rolar(); }); addEventListener('resize', medir);
  var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = links.filter(function (l) { return l.hash === '#' + e.target.id && !l.classList.contains('bt'); })[0]; if (a) a.classList.toggle('aqui', e.isIntersecting); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { ob.observe(s); });
})();

/* ---------- Animações de texto e seções ---------- */
$$('.palavras').forEach(function (e) {
  var t = e.textContent.trim(); e.setAttribute('aria-label', t); if (!/^H/.test(e.tagName)) e.setAttribute('role', 'text');
  e.innerHTML = t.split(/\s+/).map(function (w) { return '<span class="p" aria-hidden="true"><i>' + esc(w) + '</i></span>'; }).join(' ');
});
if (!calmo) {
  $$('h2.palavras').forEach(function (h) { gsap.from($$('i', h), { yPercent: 115, rotation: 5, transformOrigin: '0 100%', duration: 1.15, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: h, start: 'top 88%' } }); });
  $$('.surge').forEach(function (e) { gsap.from(e, { opacity: 0, y: 26, duration: .9, scrollTrigger: { trigger: e, start: 'top 92%' } }); });
  // a curva da cutícula relaxa enquanto a seção chega
  $$('.curva').forEach(function (s) { gsap.fromTo($('.capa', s), { scaleY: 1 }, { scaleY: .62, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 15%', scrub: true } }); });
  // cartões: a foto se abre da base para a ponta
  ScrollTrigger.batch('.cartao', { start: 'top 88%', once: true, onEnter: function (l) {
    gsap.fromTo(l.map(function (c) { return $('.cartao-foto', c); }), { clipPath: 'inset(100% 0% 0% 0%)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.3, ease: 'expo.inOut', stagger: .12, clearProps: 'clipPath' });
    gsap.fromTo(l.map(function (c) { return $$('h3,p,.cartao-pe', c); }).reduce(function (a, b) { return a.concat(b); }, []), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, delay: .55, stagger: .04, clearProps: 'opacity,transform' });
  } });
  gsap.set('.cartao-foto', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.from('.unha', { y: 260, opacity: 0, duration: 1.5, ease: 'elastic.out(1,.8)', stagger: .09, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#vitrine', start: 'top 78%' } });
  gsap.from('.feed a', { clipPath: 'inset(0% 0% 100% 0%)', y: function (i) { return 40 + i * 16; }, duration: 1.1, ease: 'expo.out', stagger: .08, clearProps: 'all', scrollTrigger: { trigger: '.feed', start: 'top 86%' } });
  gsap.fromTo('#contatoFoto img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#contatoFoto', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.rodape-marca', { backgroundPositionX: '100%' }, { backgroundPositionX: '22%', duration: 2, ease: 'power2.out', scrollTrigger: { trigger: '.rodape-marca', start: 'top 92%' } });
  $$('.historia-textos figure').forEach(function (f) { gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: f, start: 'top 88%' } }); });
}

/* ---------- Hero ---------- */
(async function hero() {
  var H = window.Hero, palco = $('.palco'), res = $('#heroReserva'); H.calmo = calmo;
  raiz.classList.add('gl-espera');
  res.innerHTML = [16, 5, 0, 8, 24].map(function (d, i) { return '<i style="--i:' + i + ';--d:' + d + '"></i>'; }).join('');
  var gl = false;
  var limite = new Promise(function (r) { setTimeout(r, 4000, 'demora'); });   // nunca prende a visitante na abertura
  var carga = H.iniciar($('#heroCanvas'), palco).catch(function (e) { console.warn('Hero sem WebGL:', e.message); return false; });
  carga.then(function (ok) { gl = ok; raiz.classList.toggle('com-gl', !!ok); raiz.classList.remove('gl-espera'); if (ok) trocas(); else leve(); });
  H.aoFicarLento = function () { H.leve = true; raiz.classList.remove('com-gl'); leve(); };
  function leve() {                        // aparelho sem aceleração gráfica ou lento: versão leve
      $$('i', res).forEach(function (i) { i.style.backgroundImage = 'url(' + H.endereco(0) + ')'; });
      $('#heroCheia').style.backgroundImage = 'linear-gradient(rgba(44,18,25,.62),rgba(44,18,25,.62)),url(' + H.endereco(0) + ')';
      $('#heroTrocas').hidden = true;
  }

  var pal = $$('h1 i', palco), resto = ['.hero-sub', '.hero-acoes', '#heroTrocas', '.topo'];
  if (calmo) { H.entrada = 1; await carga; H.pintar && H.pintar(); return; }
  gsap.set(pal, { yPercent: 115, rotation: 6, transformOrigin: '0 100%' }); gsap.set(resto, { opacity: 0 });

  // Abertura: a unha recebe a cor e o fundo se recolhe para cima
  var visto = false; try { visto = sessionStorage.getItem('abriu'); sessionStorage.setItem('abriu', 1); } catch (_) {}
  var ab = $('#abertura'), pula = visto || location.hash || scrollY > 50;
  if (pula) ab.style.display = 'none';
  else await gsap.timeline().fromTo('.ab-linha', { strokeDasharray: 560, strokeDashoffset: 560 }, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' })
    .fromTo('.ab-tinta', { y: 230 }, { y: -20, duration: .85, ease: 'power2.inOut' }, .25).fromTo('.ab-luz', { strokeDasharray: 120, strokeDashoffset: 120 }, { strokeDashoffset: 0, duration: .4 }, .85);
  await Promise.race([carga, limite]);
  var tl = gsap.timeline();
  if (!pula) tl.to('.abertura svg', { y: -90, opacity: 0, duration: .5, ease: 'power2.in' }, 0)
    .fromTo(ab, { clipPath: 'ellipse(150% 150% at 50% 0%)' }, { clipPath: 'ellipse(150% 0% at 50% 0%)', duration: 1, ease: 'power3.inOut', onComplete: function () { ab.remove(); } }, .15);
  var t = pula ? 0 : .55;
  tl.to(H, { entrada: 1, duration: 2.3, ease: 'none' }, t)
    .fromTo('.hero-reserva i', { yPercent: 130 }, { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: .1 }, t)
    .to(pal, { yPercent: 0, rotation: 0, duration: 1.25, ease: 'expo.out', stagger: .09 }, t + .25)
    .fromTo('.hero-sub', { y: 24 }, { y: 0, opacity: 1, duration: .9 }, t + .75).fromTo('.hero-acoes', { y: 24 }, { y: 0, opacity: 1, duration: .9 }, t + .9)
    .to(['.topo', '#heroTrocas'], { opacity: 1, duration: .8, clearProps: 'opacity' }, t + 1);

  tl.eventCallback('onComplete', function () { if (H.adiantar) (window.requestIdleCallback || setTimeout)(H.adiantar); });

  // Rolagem: texto sai, unhas se abrem em tela cheia, manifesto entra
  var mp = $$('#manifesto i');
  gsap.set('#manifesto', { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .6 } })
    .to('#heroTexto', { opacity: 0, x: -70, duration: .22 }, 0).set('#heroTexto', { visibility: 'hidden' }, .22)
    .to(['#heroTrocas', '.arcos'], { autoAlpha: 0, duration: .15 }, 0)
    .to(H, { aberto: 1, duration: .55, ease: 'power2.inOut' }, .06)
    .to('#heroReserva', { scale: 1.5, duration: .4 }, .06).to('#heroCheia', { opacity: 1, duration: .28 }, .16)
    .set('#manifesto', { visibility: 'visible' }, .5)
    .fromTo(mp, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .07, stagger: .014 }, .5)
    .to({}, { duration: .12 });

  function trocas() {
    var cx = $('#heroTrocas'), dur = 7, rel = null, pausa = calmo, bts;
    H.fotos.forEach(function (f, i) { cx.insertAdjacentHTML('beforeend', '<button class="troca" aria-label="Mostrar foto ' + (i + 1) + '"><i><b></b></i></button>'); });
    bts = $$('.troca', cx);
    // O contador roda na placa de vídeo e para quando a abertura sai da tela
    function contar() {
      if (rel) { rel.onfinish = null; rel.cancel(); rel = null; }
      bts.forEach(function (b, i) { $('b', b).style.transform = 'scaleX(' + (i === H.atual && pausa ? 1 : 0) + ')'; b.setAttribute('aria-current', i === H.atual); });
      if (pausa || !naTela) return;
      rel = $('b', bts[H.atual]).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur * 1000, fill: 'forwards' });
      rel.onfinish = function () { document.hidden || H.aberto > .05 ? contar() : ir((H.atual + 1) % H.fotos.length); };
    }
    var naTela = true;
    new IntersectionObserver(function (e) { if (naTela !== e[0].isIntersecting) { naTela = !naTela; contar(); } }).observe(palco);
    async function ir(i) { if (await H.mostrar(i)) contar(); else if (!H.trocando) contar(); }
    bts.forEach(function (b, i) { b.addEventListener('click', function () { ir(i); }); });
    $('#heroPausa').addEventListener('click', function () { pausa = !pausa; cx.classList.toggle('parado', pausa); this.setAttribute('aria-label', pausa ? 'Retomar troca de fotos' : 'Pausar troca de fotos'); contar(); });
    cx.classList.toggle('parado', pausa); contar();
  }
})();
addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
