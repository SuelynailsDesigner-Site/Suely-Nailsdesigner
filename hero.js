/* =====================================================================
   HERO — cinco "unhas de gel" com fotografia dentro, iluminadas em tempo
   real (WebGL2). A luz segue o mouse, a troca de foto acontece como uma
   pincelada e, ao rolar, as unhas se abrem até cobrir a tela.
   Sem WebGL, o site usa as mesmas fotos recortadas em CSS.
   ===================================================================== */
(function () {
'use strict';

/* Fotos da abertura. foco = ponto da foto que deve ficar visível (0 a 1). */
var HERO_FOTOS = window.HERO_FOTOS = [
  { foto: 'cromada',    foco: [.52, .42] },
  { foto: 'perolada',   foco: [.55, .45] },
  { foto: 'onca-prata', foco: [.5,  .5] }
];

var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uLuz, uFocA, uFocB;
uniform vec4 uArea;                 // x, y, largura, altura das unhas (px)
uniform float uT, uIn, uOpen, uMix, uN, uGap, uAspA, uAspB;
uniform sampler2D uA, uB;

vec4 area(){ return mix(uArea, vec4(0.,0.,uRes), uOpen); }
vec2 cobre(vec2 p, vec4 R, float asp, vec2 foc, float z){
  vec2 q = (p - R.xy) / R.zw;
  float s = (R.z / R.w) / asp;
  vec2 k = s > 1. ? vec2(1., 1./s) : vec2(s, 1.);
  k *= z;
  return clamp(foc + (q - foc) * k, .001, .999);
}
float perfil(float i, float n){       // altura de cada dedo
  float c = (i + .5) / n * 2. - 1.;
  return 1. - .30 * pow(abs(c + .12), 1.8);
}
// r < 1 dentro da unha; n = inclinação da superfície
float unha(vec2 p, float hw, float h, out vec2 n){
  float a = min(hw * 2.5, h * .46), b = hw * .62;
  float x = p.x / hw, y = 0.;
  if (p.y > h - a) y = (p.y - h + a) / a;
  else if (p.y < b) y = (p.y - b) / b;
  n = vec2(x, y);
  return y > 0. ? pow(pow(abs(x), 1.75) + pow(y, 1.9), .55) : pow(pow(abs(x), 2.3) + pow(abs(y), 2.3), 1./2.3);
}
void main(){
  vec2 p = gl_FragCoord.xy;
  vec4 R = area();
  float slot = R.z / uN;
  float ab = smoothstep(0., 1., uOpen);
  vec4 col = vec4(0.);
  float fi = clamp(floor((p.x - R.x) / slot), 0., uN - 1.);
  for (float k = -1.; k <= 1.; k++) {
    float i = fi + k;
    if (i < 0. || i >= uN || (k != 0. && ab > .98)) continue;
    float cx = R.x + (i + .5) * slot;
    float hw = slot * .5 - mix(uGap, -1., ab);
    float e = clamp(uIn * 1.75 - i / uN * .75, 0., 1.);
    e = 1. - pow(1. - e, 4.);
    float H = R.w * mix(perfil(i, uN), 1., ab);
    float base = R.y + (R.w - H) * .42;
    base -= (1. - e) * (R.y + R.w * 1.1);
    base += (sin(uT * .55 + i * 1.1) * .010 + .018 * exp(-pow((uLuz.x - cx) / slot, 2.)) * step(0., uLuz.y)) * R.w * (1. - ab);
    // aberta, a ponta e a base saem da tela
    float extra = hw * 2.6 * ab;
    H += extra * 2.; base -= extra;
    vec2 q = vec2(p.x - cx, p.y - base), n, n2;
    // sombra
    float rs = unha(q + vec2(-hw * .10, hw * .34), hw, H, n2);
    float sh = (1. - smoothstep(.72, 1.28, rs)) * .30 * (1. - ab) * e;
    col = mix(col, vec4(.30, .08, .12, 1.), sh * (1. - col.a));
    if (k != 0.) continue;                     // a unha nunca sai da própria faixa
    float r = unha(q, hw, H, n);
    float aa = 1.4 / hw;
    float m = 1. - smoothstep(1. - aa, 1. + aa, r);
    if (m <= 0.) continue;

    float z = sqrt(max(0., 1. - min(r * r, 1.)));
    float rel = 1. - ab;                       // relevo some ao abrir
    vec2 lente = -n * pow(1. - z, 2.) * hw * .42 * rel;
    vec2 par = (uLuz / uRes - .5) * vec2(-16., -12.) * uRes.x / 1400.;
    float zoom = mix(.94, .90, sin(uT * .11) * .5 + .5);
    vec2 pf = p + lente + par;
    vec3 A = texture(uA, vec2(0., 1.) + vec2(1., -1.) * cobre(pf, R, uAspA, uFocA, zoom)).rgb;
    vec3 c = A;
    if (uMix > 0.) {
      vec3 B = texture(uB, vec2(0., 1.) + vec2(1., -1.) * cobre(pf, R, uAspB, uFocB, zoom)).rgb;
      float mi = clamp(uMix * 1.6 - i / uN * .6, 0., 1.);
      mi = mi * mi * (3. - 2. * mi);
      float frente = mi * 1.16 - .06 - .035 * n.x * n.x + .012 * sin(q.x / hw * 9. + i * 3.);
      float t = q.y / H;
      c = mix(B, A, smoothstep(frente - .004, frente + .004, t));
      float fio = exp(-pow((t - frente) * 46., 2.)) * step(.001, mi) * step(mi, .999);
      c += vec3(1., .93, .88) * fio * .75;     // borda molhada da pincelada
    }
    // luz: reflexo longo que desliza com o mouse
    float lx = clamp((uLuz.x - cx) / (uRes.x * .5), -1., 1.) * .62;
    float corpo = smoothstep(0., .16, q.y / H) * (1. - smoothstep(.62, .97, q.y / H));
    float faixa = smoothstep(.13, .0, abs(n.x - lx + .05 * n.y)) ;
    float fina = smoothstep(.035, .0, abs(n.x - lx - .24));
    c += vec3(1., .96, .93) * (faixa * .27 + fina * .22) * corpo * rel;
    c += vec3(1., .86, .80) * pow(1. - z, 3.) * .42 * rel;       // borda de vidro
    c *= mix(1., 1. - .22 * smoothstep(.2, 1., n.x * sign(-lx + .001)), rel * .7);
    // brilho próprio da foto perto da luz
    float lum = dot(c, vec3(.3, .59, .11));
    float perto = exp(-dot(p - uLuz, p - uLuz) / pow(uRes.y * .30, 2.));
    c += c * smoothstep(.38, .95, lum) * perto * .2;
    // varredura de luz na entrada
    float var_ = (p.x + p.y * .35) / uRes.x - mix(-.2, 1.7, smoothstep(.45, 1., uIn));
    c += vec3(1., .95, .9) * exp(-pow(var_ * 13., 2.)) * .5 * step(uIn, .999);
    // fundo escurece ao abrir, para o texto
    c = mix(c, c * vec3(.46, .36, .38), smoothstep(.55, 1., uOpen));
    col = mix(col, vec4(c, 1.), m);
  }
  o = vec4(col.rgb * col.a, col.a);
}`;

function carrega(src) {
  return new Promise(function (ok, erro) {
    var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = src;
  });
}

window.Hero = {
  fotos: HERO_FOTOS,
  endereco: function (i) { var n = HERO_FOTOS[i].foto; return FOTOS[n].arquivo || 'data:image/webp;base64,' + PACOTE[n + '-h']; },
  atual: 0, aberto: 0, entrada: 0,
  iniciar: async function (canvas, palco) {
    var H = this, gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // WebGL desenhado pelo processador trava: nesse caso usa a versão leve
    var inf = gl.getExtension('WEBGL_debug_renderer_info'), placa = String(gl.getParameter(inf ? inf.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(placa) && !window.FORCAR_WEBGL) return false;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
    var pl = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes','uLuz','uFocA','uFocB','uArea','uT','uIn','uOpen','uMix','uN','uGap','uAspA','uAspB','uA','uB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

    var tex = [];
    async function textura(i) {
      if (tex[i]) return tex[i];
      var n = HERO_FOTOS[i].foto, im = await carrega(H.endereco(i));
      // decodifica fora da linha principal, para não engasgar a animação
      var fonte = im; try { fonte = await createImageBitmap(im, innerWidth * Math.min(devicePixelRatio || 1, 1.5) < 1000 ? { resizeWidth: 1000, resizeQuality: 'high' } : {}); } catch (e) {}
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); if (fonte.close) fonte.close();
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex[i] = { t: t, asp: im.naturalWidth / im.naturalHeight, f: HERO_FOTOS[i].foco };
    }
    var A = await textura(0), B = null, mix = { v: 0 };

    var W, HH, dpr, area, n, gap, nitidez = 1, lentos = 0, ultimo = 0, economia = false, marca = '';
    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = palco.clientWidth; HH = palco.clientHeight;
      dpr = Math.min(dpr, Math.sqrt(1.9e6 / (W * HH))) * nitidez;   // teto de pixels por quadro
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(HH * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
      if (W > 900 || W / HH > 1.2) {       // y medido a partir de baixo
        var w = Math.min(W * .5, HH * 1.02, 830), x = W - w - Math.max(W * .045, (W - 1640) / 2 + 60);
        area = [x, HH * .09, w, HH * .77]; n = 5; gap = w * .0075;
      } else {
        var livre = HH - document.getElementById('heroTexto').offsetHeight - Math.max(64, HH * .09) - 24;
        area = [W * .05, HH - livre + 4, W * .9, Math.max(livre - 78, 160)]; n = W > 560 ? 5 : 4; gap = 4;
      }
      H.sujo = true;
    }
    var luz = [0, 0], alvo = null, t0 = performance.now(), visivel = true, quadro = 0;
    palco.addEventListener('pointermove', function (e) { alvo = [e.clientX, HH - e.clientY]; H.tocou = performance.now(); }, { passive: true });
    function desenhar(agora) {
      var T = (agora - t0) / 1000;
      // sem mouse por perto, a luz passeia sozinha
      var livreL = !alvo || agora - H.tocou > 3500;
      var ax = livreL ? area[0] + area[2] * (.5 + .55 * Math.sin(T * .5)) : alvo[0];
      var ay = livreL ? area[1] + area[3] * (.55 + .25 * Math.cos(T * .37)) : alvo[1];
      var s = livreL ? .025 : .09; luz[0] += (ax - luz[0]) * s; luz[1] += (ay - luz[1]) * s;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uLuz, luz[0] * dpr, luz[1] * dpr);
      gl.uniform4f(U.uArea, area[0] * dpr, area[1] * dpr, area[2] * dpr, area[3] * dpr);
      gl.uniform1f(U.uT, H.calmo ? 0 : T); gl.uniform1f(U.uIn, H.entrada); gl.uniform1f(U.uOpen, H.aberto);
      gl.uniform1f(U.uMix, mix.v); gl.uniform1f(U.uN, n); gl.uniform1f(U.uGap, gap * dpr);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1i(U.uA, 0); gl.uniform1f(U.uAspA, A.asp); gl.uniform2fv(U.uFocA, [A.f[0], 1 - A.f[1]]);
      var b = B || A;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(U.uB, 1); gl.uniform1f(U.uAspB, b.asp); gl.uniform2fv(U.uFocB, [b.f[0], 1 - b.f[1]]);
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (H.aberto < .002) {
        var fx = 26 * dpr; gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.max(0, area[0] * dpr - fx), 0, area[2] * dpr + fx * 2, canvas.height);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function laco(t) {
      quadro = 0; if (!visivel || H.leve) { ultimo = 0; return; }
      // Aparelho lento (menos de 25 quadros por segundo): primeiro baixa a resolução;
      // se não bastar, entra em economia e só redesenha quando algo muda.
      if (ultimo && t - ultimo < 400 && H.entrada > .05) lentos = t - ultimo > 40 ? lentos + 1 : Math.max(0, lentos - .5);
      ultimo = t;
      if (lentos > 10 && !economia) { lentos = 0; if (dpr > .8) { nitidez *= .8; medir(); } else { economia = true; if (H.aoFicarLento && !window.FORCAR_WEBGL) H.aoFicarLento(); } }
      var m = [H.aberto.toFixed(3), H.entrada.toFixed(3), mix.v.toFixed(3), H.atual, alvo && t - H.tocou < 900 ? t : 0, canvas.width, canvas.height].join();
      if (!economia || m !== marca) { marca = m; desenhar(t); }
      if (!H.calmo) quadro = requestAnimationFrame(laco); }
    H.pintar = function () { if (!quadro) quadro = requestAnimationFrame(laco); };
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) H.pintar(); }).observe(palco);
    var largura = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== largura || W > 900) { largura = innerWidth; medir(); H.pintar(); } });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); document.documentElement.classList.remove('com-gl'); });

    H.trocando = false;
    H.mostrar = async function (i) {
      if (i === H.atual || H.trocando) return false;
      H.trocando = true;
      try { B = await textura(i); } catch (e) { H.trocando = false; return false; }
      H.atual = i;
      var fim = function () { A = B; B = null; mix.v = 0; H.trocando = false; H.pintar(); };
      if (H.calmo) fim(); else gsap.to(mix, { v: 1, duration: 2.1, ease: 'power1.inOut', onComplete: fim });
      return true;
    };
    medir(); luz = [area[0] + area[2] * .2, area[1] + area[3] * .6];
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); H.pintar(); });
    H.pintar();
    H.adiantar = function () { (async function () { for (var i = 1; i < HERO_FOTOS.length; i++) {
      while (H.aberto > 0) await new Promise(function (r) { setTimeout(r, 600); });   // nunca durante a rolagem
      await textura(i); await new Promise(function (r) { setTimeout(r, 400); });
    } })().catch(function () {}); };
    return true;
  }
};
})();
