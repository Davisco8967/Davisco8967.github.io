/* M&S Labs: everything that moves on the page.
   Classic script, no dependencies. Products come from products.js. Each
   module is wrapped in safe() so that one failing piece leaves the rest
   of the page working. */
(function () {
  'use strict';

  var P = (window.MS_PRODUCTS || []).filter(function (p) { return p && p.id; });
  var LIVE = P.filter(function (p) { return p.status !== 'soon'; });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }
  function icon(id) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    var u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#' + id);
    s.appendChild(u);
    s.setAttribute('aria-hidden', 'true');
    return s;
  }
  function link(href, cls, text) {
    var a = el('a', cls, text);
    a.href = href;
    return a;
  }
  function safe(fn) {
    try { fn(); } catch (err) { if (window.console) { console.warn('[M&S]', fn.name, err); } }
  }
  function hexRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) { h = h.replace(/./g, '$&$&'); }
    var n = parseInt(h, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function productVars(node, p) {
    var c = p.colors || {};
    node.style.setProperty('--bg', c.bg || '#111');
    node.style.setProperty('--main', c.main || '#fff');
    node.style.setProperty('--accent', c.accent || c.main || '#fff');
    node.style.setProperty('--ink', c.ink || '#0A0A0B');
    if (p.iconBg) { node.style.setProperty('--icon-bg', p.iconBg); node.style.setProperty('--icon-pad', '6px'); }
  }
  function bare(url) { return url.replace(/^https?:\/\//, '').replace(/\/$/, ''); }

  // Colours of the logo: the two colours of every product, mains first.
  var PALETTE = (function () {
    var out = [];
    LIVE.forEach(function (p) { if (p.colors && p.colors.main) { out.push(p.colors.main); } });
    LIVE.forEach(function (p) { if (p.colors && p.colors.accent) { out.push(p.colors.accent); } });
    if (out.length < 2) { out = ['#4A93E0', '#2EF2A0', '#F08A4B', '#FF4D94']; }
    return out.slice(0, 8);
  })();

  /* ---------- Global colours from the products ---------- */
  function Brand() {
    var root = document.documentElement.style;
    for (var i = 0; i < 4; i++) { root.setProperty('--g' + (i + 1), PALETTE[i % PALETTE.length]); }
    var sw = $('swatches');
    if (sw) { PALETTE.forEach(function (c) { var i = el('i'); i.style.background = c; sw.appendChild(i); }); }
    var n = LIVE.length;
    document.querySelectorAll('.js-count').forEach(function (e) { e.textContent = n; });
    document.querySelectorAll('.js-count-pad').forEach(function (e) { e.textContent = pad(n); });
    var y = $('year');
    if (y) { y.textContent = new Date().getFullYear(); }
  }

  /* ---------- Product cards ---------- */
  function Cards() {
    var host = $('stack');
    if (!host) { return; }
    var total = P.length + 1;
    P.forEach(function (p, i) { host.appendChild(p.status === 'soon' ? soonCard(p, i, total) : card(p, i, total)); });
    host.appendChild(soonCard(null, P.length, total));

    function top(i, total, statusText, soon, year) {
      var t = el('div', 'card-top');
      var idx = el('span', 'card-idx', pad(i + 1) + ' ');
      idx.appendChild(el('i', null, '/ ' + pad(total)));
      var st = el('span', 'status' + (soon ? ' soon' : ''));
      st.appendChild(el('span', 'live'));
      st.appendChild(document.createTextNode(statusText));
      t.appendChild(idx);
      t.appendChild(st);
      t.appendChild(el('span', 'card-year', year));
      return t;
    }

    function card(p, i, total) {
      var art = el('article', 'card');
      art.id = 'p-' + p.id;
      art.style.setProperty('--i', i);
      productVars(art, p);
      var inner = el('div', 'card-inner');
      inner.appendChild(top(i, total, 'Disponibile', false, p.platforms ? p.platforms.length + ' piattaforme · ' + p.year : String(p.year)));

      var grid = el('div', 'card-grid');
      var info = el('div', 'card-info');
      var brand = el('div', 'card-brand');
      if (p.icon) { var im = el('img', 'card-icon'); im.src = p.icon; im.alt = ''; im.width = 46; im.height = 46; im.loading = 'lazy'; brand.appendChild(im); }
      brand.appendChild(el('span', 'card-kind', p.kind));
      info.appendChild(brand);
      info.appendChild(el('h3', 'card-name', p.name));
      info.appendChild(el('p', 'card-tag', p.tagline));
      info.appendChild(el('p', 'card-desc', p.description));
      var ul = el('ul', 'card-feats');
      (p.features || []).forEach(function (f, k) {
        var li = el('li');
        li.appendChild(el('span', null, pad(k + 1)));
        li.appendChild(document.createTextNode(f));
        ul.appendChild(li);
      });
      info.appendChild(ul);
      var cta = el('div', 'card-cta');
      var L = p.links || {};
      if (L.app) { var a1 = link(L.app, 'btn btn-main', ''); a1.appendChild(el('span', null, 'Prova ' + p.name)); a1.appendChild(icon('i-arrow')); a1.setAttribute('data-magnetic', ''); cta.appendChild(a1); }
      if (L.site) { var a2 = link(L.site, 'btn btn-line', 'Sito'); cta.appendChild(a2); }
      if (L.download) { var a3 = link(L.download, 'btn btn-line', 'Scarica'); cta.appendChild(a3); }
      if (L.code) { var a4 = link(L.code, 'btn btn-icon', ''); a4.appendChild(icon('i-github')); a4.setAttribute('aria-label', 'Codice di ' + p.name + ' su GitHub'); cta.appendChild(a4); }
      info.appendChild(cta);
      var plat = el('ul', 'card-plat');
      plat.setAttribute('aria-label', 'Dove funziona');
      (p.platforms || []).forEach(function (x) { plat.appendChild(el('li', null, x)); });
      info.appendChild(plat);
      grid.appendChild(info);

      var media = link(L.app || L.site || '#', 'card-media', '');
      media.setAttribute('data-cursor', 'Prova');
      media.setAttribute('aria-label', 'Apri ' + p.name);
      media.tabIndex = -1;
      var rig = el('div', 'media-rig');
      var win = el('figure', 'win');
      var bar = el('div', 'win-bar');
      bar.appendChild(el('i')); bar.appendChild(el('i')); bar.appendChild(el('i'));
      bar.appendChild(el('span', null, L.app ? bare(L.app) : p.name));
      win.appendChild(bar);
      var shot = el('img');
      shot.src = p.images.desktop; shot.alt = p.images.alt || ''; shot.loading = 'lazy'; shot.decoding = 'async';
      shot.width = 1600; shot.height = 1000;
      win.appendChild(shot);
      rig.appendChild(win);
      if (p.images.phone) {
        var ph = el('figure', 'phone');
        var pim = el('img');
        pim.src = p.images.phone; pim.alt = ''; pim.loading = 'lazy'; pim.decoding = 'async';
        ph.appendChild(pim);
        rig.appendChild(ph);
      }
      media.appendChild(rig);
      grid.appendChild(media);
      inner.appendChild(grid);
      art.appendChild(inner);
      return art;
    }

    function soonCard(p, i, total) {
      var art = el('article', 'card card-soon');
      art.style.setProperty('--i', i);
      var inner = el('div', 'card-inner');
      inner.appendChild(top(i, total, 'In lavorazione', true, p ? String(p.year || '') : '?'));
      var g = el('div', 'soon-grid');
      var num = el('div', 'soon-num', pad(i + 1));
      num.setAttribute('aria-hidden', 'true');
      num.appendChild(el('span', 'caret'));
      g.appendChild(num);
      var copy = el('div', 'soon-copy');
      copy.appendChild(el('h3', null, p ? p.name : 'Il prossimo prodotto'));
      copy.appendChild(el('p', null, p ? p.description : "Non sappiamo ancora come si chiamerà. Se ti serve un simulatore che non esiste, o hai un'idea per migliorare quelli che ci sono, scrivici."));
      var a = link('#contatti', 'btn btn-light', '');
      a.appendChild(el('span', null, 'Proponi un’idea'));
      a.appendChild(icon('i-arrow'));
      copy.appendChild(a);
      g.appendChild(copy);
      inner.appendChild(g);
      art.appendChild(inner);
      return art;
    }
  }

  /* ---------- Catalogue, footer, ticker, contact links ---------- */
  function Lists() {
    var rows = $('catRows');
    if (rows) {
      P.forEach(function (p, i) {
        var live = p.status !== 'soon';
        var r = live ? link(p.links.site || p.links.app, 'cat-row') : el('div', 'cat-row is-soon');
        r.setAttribute('role', 'row');
        productVars(r, p);
        if (live) { r.setAttribute('data-preview', p.images.desktop); r.setAttribute('data-cursor', 'Apri'); }
        var cells = [
          el('span', 'cat-n', pad(i + 1)),
          el('span', 'cat-name', p.name),
          el('span', 'cat-kind', p.kind),
          el('span', 'cat-plat', (p.platforms || []).join(', ')),
          el('span', 'cat-year', String(p.year || '')),
          el('span', live ? 'cat-go' : '')
        ];
        cells[1].appendChild(el('span', 'cat-sub', p.kind));
        if (live) { cells[5].appendChild(icon('i-out')); }
        cells.forEach(function (c) { c.setAttribute('role', 'cell'); r.appendChild(c); });
        rows.appendChild(r);
      });
      var s = el('div', 'cat-row is-soon');
      s.setAttribute('role', 'row');
      [pad(P.length + 1), 'Il prossimo', 'In lavorazione', '—', '—', ''].forEach(function (t, k) {
        var c = el('span', ['cat-n', 'cat-name', 'cat-kind', 'cat-plat', 'cat-year', ''][k], t);
        c.setAttribute('role', 'cell');
        if (k === 1) { c.appendChild(el('span', 'cat-sub', 'In lavorazione')); }
        s.appendChild(c);
      });
      rows.appendChild(s);
    }

    var foot = $('footProducts');
    if (foot) {
      LIVE.forEach(function (p) {
        var li = el('li');
        var a = link(p.links.site || p.links.app, null, '');
        productVars(a, p);
        a.appendChild(el('i'));
        a.appendChild(document.createTextNode(p.name));
        li.appendChild(a);
        foot.appendChild(li);
      });
    }

    var cl = $('contactLinks');
    if (cl) {
      LIVE.forEach(function (p) {
        if (!p.links.code) { return; }
        var li = el('li');
        var a = link(p.links.code.replace(/\/$/, '') + '/issues', null, '');
        productVars(a, p);
        a.appendChild(el('i'));
        a.appendChild(document.createTextNode('Segnala un problema in ' + p.name));
        li.appendChild(a);
        cl.appendChild(li);
      });
    }

    var tk = $('ticker');
    if (tk) {
      var words = [];
      LIVE.forEach(function (p) { words.push({ t: p.name, c: p.colors.main }); words.push({ t: p.kind, c: p.colors.accent, em: true }); });
      ['Gira nel browser', 'Funziona offline', 'Gratis', 'In italiano', 'Avanti e indietro'].forEach(function (t, k) {
        words.push({ t: t, c: PALETTE[k % PALETTE.length], em: k % 2 === 1 });
      });
      var group = function () {
        var g = el('div', 'tick');
        words.forEach(function (w) {
          var s = el('span', null);
          if (w.em) { s.appendChild(el('em', null, w.t)); } else { s.textContent = w.t; }
          g.appendChild(s);
          var d = el('span', 'dot');
          d.style.setProperty('--c', w.c);
          g.appendChild(d);
        });
        return g;
      };
      tk.appendChild(group());
      tk.appendChild(group());
    }
  }

  /* ---------- Hero: the dot-matrix logo ---------- */
  function Hero() {
    var canvas = $('dots');
    var slot = $('markSlot');
    var hero = $('top');
    if (!canvas || !slot) { return; }
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }

    var W = 0, H = 0, dpr = 1, gap = 9, count = 0, cols = 0, rows = 0, ox = 0, oy = 0;
    var mask = null;
    var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0, ton: 0 };
    var ripples = [[-9999, -9999, -99, 0], [-9999, -9999, -99, 0], [-9999, -9999, -99, 0], [-9999, -9999, -99, 0]];
    var ripIdx = 0;
    var t0 = performance.now();
    var introStart = 0;
    var visible = true, raf = 0, ready = false;
    var scrollP = 0;

    function fontsReady() {
      if (!document.fonts || !document.fonts.load) { return Promise.resolve(); }
      return Promise.race([
        Promise.all([document.fonts.load('800 100px Geist'), document.fonts.load('italic 400 100px "Instrument Serif"')]),
        new Promise(function (r) { setTimeout(r, 1500); })
      ]);
    }

    // The wordmark is drawn at one pixel per dot: the alpha of each pixel
    // says how much of that dot lies inside the letters.
    function buildMask() {
      var r = slot.getBoundingClientRect();
      var hr = hero.getBoundingClientRect();
      var c = document.createElement('canvas');
      c.width = cols; c.height = rows;
      var x = c.getContext('2d');
      var sx = (r.left - hr.left - ox) / gap, sy = (r.top - hr.top - oy) / gap;
      var sw = r.width / gap, sh = r.height / gap;
      var big = 100;
      var SANS = function (z) { return '800 ' + z + 'px Geist, system-ui, sans-serif'; };
      var SERIF = function (z) { return 'italic 400 ' + z + 'px "Instrument Serif", Georgia, serif'; };
      var ink = function (ch, font) {
        x.font = font;
        var m = x.measureText(ch);
        return { ch: ch, font: font, l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || m.width, up: m.actualBoundingBoxAscent || big * 0.72, down: m.actualBoundingBoxDescent || 0 };
      };
      var M = ink('M', SANS(big));
      var A0 = ink('&', SERIF(big));
      // The ampersand is as tall as the capitals, a little more.
      var az = big * (M.up * 1.06) / Math.max(1, A0.up + A0.down);
      var glyphs = [M, ink('&', SERIF(az)), ink('S', SANS(big))];
      var space = big * 0.07;
      var cx = 0, upMax = 0, downMax = 0;
      glyphs.forEach(function (g, i) {
        g.x = cx + g.l;
        cx += g.l + g.r + (i < glyphs.length - 1 ? space : 0);
        upMax = Math.max(upMax, g.up);
        downMax = Math.max(downMax, g.down);
      });
      var k = Math.min(sw / cx, sh / (upMax + downMax));
      var left = sx + (sw - cx * k) / 2;
      // Sit on the bottom of the slot, close to the headline.
      var base = sy + sh - downMax * k;
      x.fillStyle = '#fff';
      x.textBaseline = 'alphabetic';
      glyphs.forEach(function (g) {
        x.font = g.font.replace(/[\d.]+px/, (parseFloat(g.font.match(/[\d.]+px/)[0]) * k) + 'px');
        x.fillText(g.ch, left + g.x * k, base);
      });
      var data = x.getImageData(0, 0, cols, rows).data;
      mask = new Float32Array(cols * rows);
      for (var i = 0; i < cols * rows; i++) { mask[i] = data[i * 4 + 3] / 255; }
    }

    function layout() {
      var r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      gap = W < 560 ? 5 : W < 1000 ? 7 : 9;
      cols = Math.ceil(W / gap) + 1;
      rows = Math.ceil(H / gap) + 1;
      ox = (W - (cols - 1) * gap) / 2;
      oy = (H - (rows - 1) * gap) / 2;
      count = cols * rows;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      buildMask();
      var rn = $('rn');
      if (rn) { rn.textContent = count.toLocaleString('it-IT'); }
    }

    /* WebGL renderer */
    var prog, buf, loc = {};
    var VS = [
      'precision highp float;',
      'attribute vec2 a_pos;',
      'attribute vec3 a_data;',
      'uniform vec2 u_res; uniform float u_dpr; uniform float u_time; uniform float u_intro;',
      'uniform vec2 u_mouse; uniform float u_hover; uniform vec4 u_rip[4]; uniform float u_scroll; uniform float u_gap;',
      'uniform vec3 u_pal[8]; uniform float u_paln;',
      'varying vec4 v_col;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'vec3 pal(float t){ t = fract(t) * u_paln; float fi = floor(t); float f = smoothstep(0.0, 1.0, t - fi);',
      '  float nx = mod(fi + 1.0, u_paln); vec3 a = u_pal[0]; vec3 b = u_pal[0];',
      '  for (int k = 0; k < 8; k++) { float kk = float(k); if (kk == fi) a = u_pal[k]; if (kk == nx) b = u_pal[k]; }',
      '  return mix(a, b, f); }',
      'void main(){',
      '  float m = a_data.x; float r = a_data.y; float r2 = a_data.z;',
      '  float t = u_time;',
      '  vec2 home = a_pos;',
      '  float d0 = clamp(u_intro * 1.7 - r * 0.7, 0.0, 1.0);',
      '  float e = 1.0 - pow(1.0 - d0, 4.0);',
      '  vec2 start = vec2(r, r2) * u_res;',
      '  vec2 p = mix(mix(home, start, m), home, e);',
      '  float n = noise(home * 0.0065 + vec2(t * 0.06, t * 0.035));',
      '  float n2 = noise(home * 0.021 - vec2(t * 0.12, -t * 0.05));',
      '  vec2 dm = p - u_mouse; float dist = length(dm);',
      '  float R = 150.0;',
      '  float f = smoothstep(R, 0.0, dist) * u_hover;',
      '  p += (dm / max(dist, 0.001)) * f * (8.0 + 22.0 * m);',
      '  float rip = 0.0;',
      '  for (int k = 0; k < 4; k++) { vec4 q = u_rip[k]; float age = t - q.z;',
      '    if (age > 0.0 && age < 2.4) { vec2 dv = home - q.xy; float dr = length(dv); float w = exp(-pow((dr - age * 560.0) / 46.0, 2.0)) * (1.0 - age / 2.4) * q.w;',
      '      rip += w; p += (dv / max(dr, 0.001)) * w * 12.0; } }',
      '  float s = u_scroll * u_scroll;',
      '  p += vec2((r - 0.5) * 1.6, -0.8 - r2) * s * 260.0 * (0.35 + m);',
      '  p += vec2(sin(t * 0.9 + r * 6.283), cos(t * 0.8 + r2 * 6.283)) * 1.1 * m;',
      '  vec3 col = pal(home.x / u_res.x * 0.85 + home.y / u_res.y * 0.3 - t * 0.04 + n * 0.4);',
      '  vec3 bone = vec3(0.949, 0.941, 0.922);',
      '  float bgA = 0.06 + 0.15 * smoothstep(0.5, 0.92, n) + 0.12 * smoothstep(0.62, 1.0, n2);',
      '  float lit = smoothstep(R * 1.5, 0.0, dist) * u_hover;',
      '  float a = mix(bgA + lit * 0.6, 0.96, m);',
      '  vec3 c = mix(mix(bone, col, lit * 0.9), col, m);',
      '  a += rip * 0.7 * (1.0 - m); c = mix(c, col, clamp(rip, 0.0, 1.0) * (1.0 - m));',
      '  a *= mix(smoothstep(0.0, 0.6, u_intro), e, m);',
      '  a *= 1.0 - s * 0.85;',
      '  float size = mix(1.3 + lit * 2.2 + rip * 2.4, u_gap * (0.56 + 0.12 * n), m);',
      '  gl_PointSize = max(size, 0.0) * u_dpr;',
      '  vec2 clip = p / u_res * 2.0 - 1.0;',
      '  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);',
      '  v_col = vec4(c, clamp(a, 0.0, 1.0));',
      '}'
    ].join('\n');
    var FS = [
      'precision mediump float;',
      'varying vec4 v_col;',
      'void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.3, length(d)); if (a <= 0.0) discard; gl_FragColor = vec4(v_col.rgb, v_col.a * a); }'
    ].join('\n');

    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s)); }
      return s;
    }
    function initGL() {
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(prog)); }
      gl.useProgram(prog);
      ['u_res', 'u_dpr', 'u_time', 'u_intro', 'u_mouse', 'u_hover', 'u_rip', 'u_scroll', 'u_gap', 'u_pal', 'u_paln'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
      loc.a_pos = gl.getAttribLocation(prog, 'a_pos');
      loc.a_data = gl.getAttribLocation(prog, 'a_data');
      buf = gl.createBuffer();
      var pal = new Float32Array(24);
      PALETTE.forEach(function (h, i) { var c = hexRgb(h); pal[i * 3] = c[0]; pal[i * 3 + 1] = c[1]; pal[i * 3 + 2] = c[2]; });
      gl.uniform3fv(loc.u_pal, pal);
      gl.uniform1f(loc.u_paln, PALETTE.length);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; });
    }
    function upload() {
      var d = new Float32Array(count * 5);
      var seed = 7;
      var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (var j = 0, i = 0; j < rows; j++) {
        for (var k = 0; k < cols; k++, i++) {
          d[i * 5] = ox + k * gap;
          d[i * 5 + 1] = oy + j * gap;
          d[i * 5 + 2] = mask[i];
          d[i * 5 + 3] = rnd();
          d[i * 5 + 4] = rnd();
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc.a_pos);
      gl.vertexAttribPointer(loc.a_pos, 2, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(loc.a_data);
      gl.vertexAttribPointer(loc.a_data, 3, gl.FLOAT, false, 20, 8);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.u_res, W, H);
      gl.uniform1f(loc.u_dpr, dpr);
      gl.uniform1f(loc.u_gap, gap);
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      var intro = reduce ? 1 : clamp((now - introStart) / 2200, 0, 1);
      mouse.x += (mouse.tx - mouse.x) * 0.16;
      mouse.y += (mouse.ty - mouse.y) * 0.16;
      if (mouse.x < -9000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      mouse.on += (mouse.ton - mouse.on) * 0.08;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(loc.u_time, reduce ? 4 : t);
      gl.uniform1f(loc.u_intro, intro);
      gl.uniform2f(loc.u_mouse, mouse.x, mouse.y);
      gl.uniform1f(loc.u_hover, mouse.on);
      gl.uniform1f(loc.u_scroll, scrollP);
      var rp = new Float32Array(16);
      ripples.forEach(function (q, i) { rp[i * 4] = q[0]; rp[i * 4 + 1] = q[1]; rp[i * 4 + 2] = q[2]; rp[i * 4 + 3] = q[3]; });
      gl.uniform4fv(loc.u_rip, rp);
      gl.drawArrays(gl.POINTS, 0, count);
    }

    /* Plain 2D fallback, drawn once */
    function draw2D() {
      var x = canvas.getContext('2d');
      if (!x) { return; }
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      var rgb = PALETTE.map(function (h) { return hexRgb(h).map(function (v) { return Math.round(v * 255); }); });
      for (var j = 0, i = 0; j < rows; j++) {
        for (var k = 0; k < cols; k++, i++) {
          var m = mask[i];
          var px = ox + k * gap, py = oy + j * gap;
          if (m > 0.05) {
            var c = rgb[Math.floor((px / W * 0.85 + py / H * 0.3) * rgb.length) % rgb.length];
            x.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.95 * m) + ')';
            x.beginPath(); x.arc(px, py, gap * 0.3 * Math.max(m, 0.5), 0, 6.283); x.fill();
          } else if ((k * 7 + j * 13) % 5 === 0) {
            x.fillStyle = 'rgba(242,240,235,.12)';
            x.fillRect(px - 0.6, py - 0.6, 1.2, 1.2);
          }
        }
      }
    }

    function frame(now) {
      raf = 0;
      if (!ready) { return; }
      draw(now);
      var settling = Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.5 || Math.abs(mouse.ton - mouse.on) > 0.01;
      if (!reduce || settling) { kick(); }
    }
    function kick() {
      if (!raf && visible && !document.hidden && ready) { raf = requestAnimationFrame(frame); }
    }

    function setup() {
      layout();
      if (gl) {
        if (!prog) { initGL(); }
        upload();
        ready = true;
        if (reduce) { draw(performance.now()); } else { kick(); }
      } else {
        draw2D();
      }
    }

    function point(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientY >= r.top && e.clientY <= r.bottom };
    }
    var rx = $('rx'), ry = $('ry');
    window.addEventListener('pointermove', function (e) {
      var q = point(e);
      if (!q.inside) { mouse.ton = 0; return; }
      mouse.tx = q.x; mouse.ty = q.y; mouse.ton = reduce ? 0 : 1;
      if (rx) { rx.textContent = ('00' + Math.round(q.x / gap)).slice(-3); ry.textContent = ('00' + Math.round(q.y / gap)).slice(-3); }
      kick();
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { mouse.ton = 0; kick(); });
    hero.addEventListener('pointerdown', function (e) {
      if (reduce || e.target.closest('a, button')) { return; }
      var q = point(e);
      ripples[ripIdx] = [q.x, q.y, (performance.now() - t0) / 1000, 1];
      ripIdx = (ripIdx + 1) % 4;
      kick();
    });
    window.addEventListener('scroll', function () {
      var p = clamp(window.scrollY / (H || 1), 0, 1);
      if (p !== scrollP) { scrollP = p; if (reduce && ready) { draw(performance.now()); } else { kick(); } }
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', kick);

    var lastW = 0, lastH = 0, timer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var r = hero.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 120) { return; }
        lastW = r.width; lastH = r.height;
        setup();
      }, 160);
    });

    fontsReady().then(function () {
      var r = hero.getBoundingClientRect();
      lastW = r.width; lastH = r.height;
      try { setup(); } catch (err) { gl = null; setup(); if (window.console) { console.warn('[M&S] WebGL', err); } }
      introStart = performance.now();
      document.body.classList.add('loaded');
    });
  }

  /* ---------- Split headings, reveals, decoding labels ---------- */
  function Reveal() {
    document.querySelectorAll('[data-split]').forEach(function (h) {
      Array.prototype.slice.call(h.children).forEach(function (s) {
        var ln = el('span', 'ln' + (s.className ? ' ' + s.className : ''));
        s.className = '';
        h.replaceChild(ln, s);
        ln.appendChild(s);
      });
    });
    var targets = document.querySelectorAll('[data-split], [data-reveal], [data-decode]');
    if (!('IntersectionObserver' in window) || reduce) {
      targets.forEach(function (t) { t.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        io.unobserve(e.target);
        var t = e.target;
        var delay = 0;
        if (t.hasAttribute('data-reveal')) {
          var sib = Array.prototype.indexOf.call(t.parentNode.children, t);
          delay = Math.min(sib, 5) * 70;
        }
        setTimeout(function () { t.classList.add('in'); if (t.hasAttribute('data-decode')) { decode(t); } }, delay);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    var hero = document.querySelector('.hero [data-split]');
    if (hero) { setTimeout(function () { hero.classList.add('in'); }, 250); }
  }

  var GLYPHS = '01#&*+<>/\\=_[]{}ABCDEFMS';
  function decode(node, final) {
    if (reduce) { return; }
    var text = final || node.getAttribute('data-text') || node.textContent;
    node.setAttribute('data-text', text);
    var start = performance.now(), dur = 700;
    (function step(now) {
      var p = clamp((now - start) / dur, 0, 1);
      var shown = Math.floor(p * text.length);
      var out = text.slice(0, shown);
      for (var i = shown; i < text.length; i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      node.textContent = out;
      if (p < 1) { requestAnimationFrame(step); } else { node.textContent = text; }
    })(start);
  }
  function Scramble() {
    if (reduce) { return; }
    document.querySelectorAll('[data-scramble]').forEach(function (a) {
      var busy = false;
      a.addEventListener('mouseenter', function () {
        if (busy) { return; }
        busy = true;
        decode(a);
        setTimeout(function () { busy = false; }, 720);
      });
    });
  }

  /* ---------- Words that light up while scrolling ---------- */
  function Words() {
    var host = $('words');
    if (!host) { return; }
    var spans = [];
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) { return; }
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = el('span', 'w', w);
            spans.push(s);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { wrap(n); }
      });
    })(host);
    if (reduce) { spans.forEach(function (s) { s.style.opacity = 1; }); return; }
    var last = -1;
    function update() {
      var r = host.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      var lit = Math.round(p * spans.length * 1.08);
      if (lit === last) { return; }
      last = lit;
      spans.forEach(function (s, i) { s.style.opacity = i < lit ? 1 : 0.16; });
    }
    onScroll(update);
  }

  /* ---------- Scroll hub ---------- */
  var scrollFns = [];
  var ticking = false;
  function onScroll(fn) { scrollFns.push(fn); fn(); }
  window.addEventListener('scroll', function () {
    if (ticking) { return; }
    ticking = true;
    requestAnimationFrame(function () { ticking = false; scrollFns.forEach(function (f) { f(); }); });
  }, { passive: true });
  window.addEventListener('resize', function () { scrollFns.forEach(function (f) { f(); }); });

  /* ---------- Stacked cards ---------- */
  function Stack() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
    if (!cards.length || reduce) { return; }
    onScroll(function () {
      if (getComputedStyle(cards[0]).position !== 'sticky') { return; }
      for (var i = 0; i < cards.length; i++) {
        var inner = cards[i].firstChild;
        var next = cards[i + 1];
        var p = 0;
        if (next) {
          var a = cards[i].getBoundingClientRect(), b = next.getBoundingClientRect();
          p = clamp(1 - (b.top - a.top) / a.height, 0, 1);
        }
        inner.style.transform = p ? 'scale(' + (1 - p * 0.07).toFixed(4) + ')' : '';
        inner.style.setProperty('--dim', (p * 0.55).toFixed(3));
      }
    });
  }

  /* ---------- Tilt of the screenshots ---------- */
  function Tilt() {
    if (!fine || reduce) { return; }
    document.querySelectorAll('.card-media').forEach(function (m) {
      var rig = m.querySelector('.media-rig');
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        rig.style.setProperty('--ry', (-12 + dx * 14).toFixed(2) + 'deg');
        rig.style.setProperty('--rx', (5 - dy * 10).toFixed(2) + 'deg');
      });
      m.addEventListener('pointerleave', function () { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });
    });
  }

  /* ---------- Catalogue preview that follows the pointer ---------- */
  function Preview() {
    var box = $('catPreview');
    if (!box || !fine) { return; }
    var img = box.querySelector('img');
    var x = 0, y = 0, tx = 0, ty = 0, vx = 0, raf = 0, on = false;
    function loop() {
      var nx = x + (tx - x) * 0.14;
      vx = nx - x;
      x = nx;
      y += (ty - y) * 0.14;
      box.style.transform = 'translate3d(' + (x - 190) + 'px,' + (y - 119) + 'px,0) rotate(' + clamp(vx * 0.4, -10, 10).toFixed(2) + 'deg) scale(' + (on ? 1 : 0.6) + ')';
      raf = (on || Math.abs(tx - x) > 0.5) ? requestAnimationFrame(loop) : 0;
    }
    document.querySelectorAll('[data-preview]').forEach(function (row) {
      row.addEventListener('pointerenter', function (e) {
        img.src = row.getAttribute('data-preview');
        box.style.boxShadow = '0 30px 80px -10px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.12), 0 0 80px -20px ' + getComputedStyle(row).getPropertyValue('--main');
        if (!on) { x = tx = e.clientX; y = ty = e.clientY; }
        on = true;
        box.classList.add('on');
        if (!raf) { raf = requestAnimationFrame(loop); }
      });
      row.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('pointerleave', function () { on = false; box.classList.remove('on'); });
    });
  }

  /* ---------- Ticker that reacts to scroll speed ---------- */
  function Ticker() {
    var tk = $('ticker');
    if (!tk || reduce) { return; }
    var x = 0, lastY = window.scrollY, boost = 0, visible = true, raf = 0, prev = 0;
    function frame(now) {
      raf = 0;
      var dt = prev ? Math.min(now - prev, 50) : 16;
      prev = now;
      var dy = window.scrollY - lastY;
      lastY = window.scrollY;
      boost = boost * 0.92 + Math.abs(dy) * 0.08;
      var dir = dy < 0 ? -1 : 1;
      x -= (0.05 + boost * 0.05) * dt * (dy !== 0 ? dir : 1);
      var w = tk.firstChild.offsetWidth;
      if (w) { x = ((x % w) - w) % w; }
      tk.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      if (visible) { raf = requestAnimationFrame(frame); }
    }
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      prev = 0;
      if (visible && !raf) { raf = requestAnimationFrame(frame); }
    }).observe(tk.parentNode);
  }

  /* ---------- Magnetic buttons ---------- */
  function Magnetic() {
    if (!fine || reduce) { return; }
    document.querySelectorAll('[data-magnetic]').forEach(function (b) {
      var k = b.classList.contains('orb') ? 0.28 : 0.22;
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * k).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * k).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Cursor ---------- */
  function Cursor() {
    var c = $('cursor');
    if (!c || !fine || reduce) { return; }
    document.documentElement.classList.add('has-cursor');
    var dot = c.querySelector('.cursor-dot'), ring = c.querySelector('.cursor-ring'), label = $('cursorLabel');
    var x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    c.classList.add('hidden');
    function loop() {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      raf = (Math.abs(x - rx) + Math.abs(y - ry) > 0.3) ? requestAnimationFrame(loop) : 0;
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { return; }
      x = e.clientX; y = e.clientY;
      c.classList.remove('hidden');
      var t = e.target.closest ? e.target.closest('[data-cursor], a, button') : null;
      var lab = t && t.getAttribute('data-cursor');
      c.classList.toggle('label', !!lab);
      c.classList.toggle('link', !!t && !lab);
      if (lab) { label.textContent = lab; }
      if (!raf) { raf = requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { c.classList.add('hidden'); });
  }

  /* ---------- Page tone, active nav link, progress ---------- */
  function Tone() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-tone]'));
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
    var bar = $('navProgress');
    var nav = $('nav');
    var lastY = window.scrollY;
    onScroll(function () {
      var mid = window.innerHeight * 0.5;
      var cur = null;
      for (var i = 0; i < sections.length; i++) {
        var r = sections[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { cur = sections[i]; break; }
      }
      if (cur) { document.body.classList.toggle('tone-light', cur.getAttribute('data-tone') === 'light'); }
      var id = cur ? cur.id : '';
      if (id === 'catalogo') { id = 'prodotti'; }
      links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) { bar.style.transform = 'scaleX(' + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0).toFixed(4) + ')'; }
      var y = window.scrollY;
      if (nav && !document.body.classList.contains('menu-open')) { nav.classList.toggle('hide', y > lastY + 4 && y > 600); if (y < lastY - 4 || y < 600) { nav.classList.remove('hide'); } }
      lastY = y;
    });
  }

  /* ---------- Mobile menu ---------- */
  function Menu() {
    var btn = $('menuBtn'), menu = $('menu');
    if (!btn || !menu) { return; }
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add('open'); });
        document.body.style.overflow = 'hidden';
      } else {
        menu.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(function () { if (btn.getAttribute('aria-expanded') === 'false') { menu.hidden = true; } }, 300);
      }
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { set(false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  }

  /* ---------- Method tiles ---------- */
  function whenVisible(node, start, stop) {
    if (!node) { return; }
    if (reduce || !('IntersectionObserver' in window)) { start(true); return; }
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) { start(false); } else if (stop) { stop(); } }, { threshold: 0.2 }).observe(node);
  }

  function Tiles() {
    // 1. URL typed in a browser bar
    (function () {
      var text = $('urlText'), pages = $('urlPages');
      if (!text || !LIVE.length) { return; }
      var timer = 0, i = 0, running = false;
      function show(p) {
        var chip = el('span', 'url-chip');
        productVars(chip, p);
        if (p.icon) { var im = el('img'); im.src = p.icon; im.alt = ''; chip.appendChild(im); }
        chip.appendChild(document.createTextNode(p.name + ' è aperto'));
        chip.appendChild(el('b'));
        pages.innerHTML = '';
        pages.appendChild(chip);
      }
      function run() {
        var p = LIVE[i % LIVE.length];
        var url = bare(p.links.app || p.links.site);
        var k = 0;
        pages.innerHTML = '';
        (function type() {
          if (!running) { return; }
          text.textContent = url.slice(0, k);
          if (k++ < url.length) { timer = setTimeout(type, 28 + Math.random() * 40); return; }
          show(p);
          timer = setTimeout(function () { i++; run(); }, 2600);
        })();
      }
      whenVisible(text, function (still) {
        if (still) { text.textContent = bare(LIVE[0].links.app || LIVE[0].links.site); show(LIVE[0]); return; }
        if (running) { return; }
        running = true;
        run();
      }, function () { running = false; clearTimeout(timer); });
    })();

    // 2. Wi-fi going off, program still running
    (function () {
      var w = $('wifi'), s = $('wifiState');
      if (!w) { return; }
      var timer = 0;
      whenVisible(w, function (still) {
        if (still || timer) { return; }
        timer = setInterval(function () {
          var off = !w.classList.contains('off');
          w.classList.toggle('off', off);
          s.textContent = off ? 'Offline' : 'Online';
        }, 2200);
      }, function () { clearInterval(timer); timer = 0; });
    })();

    // 3. Real error messages from the two products
    (function () {
      var src = $('errSrc'), msg = $('errMsg'), from = $('errFrom');
      if (!src) { return; }
      var ERR = [
        ['mov ax, bl', 'Dimensioni diverse: AX è a 16 bit, BL è a 8 bit', 'TASM2'],
        ['(0, A, 1, B)', 'La quintupla ha 4 parti invece di 5', 'TMS2'],
        ['mov [a], [b]', 'Due operandi in memoria non sono permessi: usa un registro come appoggio.', 'TASM2'],
        ['(1, A, 1, B, >)', 'Nessuna regola parte dallo stato 0', 'TMS2']
      ];
      var i = 0, timer = 0, running = false;
      function run() {
        var e = ERR[i % ERR.length];
        src.textContent = e[0];
        from.textContent = 'Messaggio di ' + e[2];
        var k = 0;
        (function type() {
          if (!running) { return; }
          msg.textContent = e[1].slice(0, k);
          if (k++ < e[1].length) { timer = setTimeout(type, 18); return; }
          timer = setTimeout(function () { i++; run(); }, 2800);
        })();
      }
      whenVisible(src, function (still) {
        if (still) { src.textContent = ERR[0][0]; msg.textContent = ERR[0][1]; from.textContent = 'Messaggio di ' + ERR[0][2]; return; }
        if (running) { return; }
        running = true;
        run();
      }, function () { running = false; clearTimeout(timer); });
    })();

    // 4. A tape that goes forward and then back
    (function () {
      var host = $('miniTape'), dir = $('miniDir'), stepEl = $('miniStep');
      if (!host) { return; }
      var start = ['1', '0', '1', '1', '·', '·', '·'];
      var cells = start.map(function (s) { var c = el('i', null, s); host.appendChild(c); return c; });
      var history = [], tape = start.slice(), head = 0, timer = 0;
      cells[0].classList.add('head');
      function paint() {
        cells.forEach(function (c, i) { c.textContent = tape[i]; c.classList.toggle('head', i === head); });
        stepEl.textContent = history.length;
      }
      function tick() {
        if (dir.textContent === 'avanti') {
          if (history.length < 5) {
            history.push({ head: head, sym: tape[head] });
            tape[head] = tape[head] === '1' ? '0' : tape[head] === '0' ? '1' : '1';
            head = Math.min(head + 1, cells.length - 1);
          } else { dir.textContent = 'indietro'; dir.className = 'back'; }
        } else if (history.length) {
          var h = history.pop();
          head = h.head;
          tape[head] = h.sym;
        } else { dir.textContent = 'avanti'; dir.className = ''; }
        paint();
      }
      whenVisible(host, function (still) { if (still || timer) { return; } timer = setInterval(tick, 700); }, function () { clearInterval(timer); timer = 0; });
    })();

    // 5. A QR that keeps changing
    (function () {
      var q = document.querySelector('.qr-mini');
      if (!q) { return; }
      var cells = q.querySelectorAll('i');
      var fixed = [0, 4, 20];
      function shuffle() { cells.forEach(function (c, i) { c.classList.toggle('off', fixed.indexOf(i) < 0 && Math.random() < 0.45); }); }
      shuffle();
      var timer = 0;
      whenVisible(q, function (still) { if (still || timer) { return; } timer = setInterval(shuffle, 1400); }, function () { clearInterval(timer); timer = 0; });
    })();

    // 6. Code typed line by line
    (function () {
      var pre = $('codeMini');
      if (!pre) { return; }
      var SNIPS = [
        [['c-com', '; TASM2 · conta da 10 a 1'], '\n', ['c-op', 'mov'], '  ', ['c-reg', 'cx'], ', ', ['c-num', '10'], '\n', 'ciclo:', '\n', '  ', ['c-op', 'dec'], '  ', ['c-reg', 'cx'], '\n', '  ', ['c-op', 'jnz'], '  ciclo', '\n', ['c-op', 'mov'], '  ', ['c-reg', 'ah'], ', ', ['c-num', '4Ch'], '\n', ['c-op', 'int'], '  ', ['c-num', '21h']],
        [['c-com', '; TMS2 · contatore binario'], '\n', '(', ['c-st', '0'], ', ', ['c-sym', '1'], ', ', ['c-st', '0'], ', ', ['c-sym', '0'], ', <)', '\n', '(', ['c-st', '0'], ', ', ['c-sym', '0'], ', ', ['c-st', 'R'], ', ', ['c-sym', '1'], ', >)', '\n', '(', ['c-st', '0'], ', ', ['c-sym', '-'], ', ', ['c-st', 'R'], ', ', ['c-sym', '1'], ', >)', '\n', '(', ['c-st', 'R'], ', ', ['c-sym', '[01]'], ', ', ['c-st', 'R'], ', ', ['c-sym', '[01]'], ', >)', '\n', '(', ['c-st', 'R'], ', ', ['c-sym', '-'], ', ', ['c-st', '0'], ', ', ['c-sym', '-'], ', <)']
      ];
      var i = 0, timer = 0, running = false;
      function render(parts, n) {
        pre.innerHTML = '';
        var left = n;
        for (var k = 0; k < parts.length && left > 0; k++) {
          var part = parts[k];
          var txt = typeof part === 'string' ? part : part[1];
          var cut = txt.slice(0, left);
          left -= cut.length;
          if (typeof part === 'string') { pre.appendChild(document.createTextNode(cut)); } else { pre.appendChild(el('span', part[0], cut)); }
        }
        pre.appendChild(el('span', 'cur'));
      }
      function run() {
        var parts = SNIPS[i % SNIPS.length];
        var len = parts.reduce(function (a, p) { return a + (typeof p === 'string' ? p : p[1]).length; }, 0);
        var n = 0;
        (function type() {
          if (!running) { return; }
          render(parts, n);
          if (n++ < len) { timer = setTimeout(type, 22); return; }
          timer = setTimeout(function () { i++; run(); }, 2600);
        })();
      }
      whenVisible(pre, function (still) {
        if (still) { render(SNIPS[0], 9999); return; }
        if (running) { return; }
        running = true;
        run();
      }, function () { running = false; clearTimeout(timer); });
    })();
  }

  /* ---------- Numbers ---------- */
  function Stats() {
    document.querySelectorAll('[data-count-to]').forEach(function (n) {
      var v = n.getAttribute('data-count-to');
      var to = v === 'products' ? LIVE.length : parseInt(v, 10) || 0;
      var fmt = function (x) { return v === 'products' ? pad(x) : String(x); };
      if (reduce || !('IntersectionObserver' in window)) { n.textContent = fmt(to); return; }
      n.textContent = fmt(0);
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) { return; }
        io.disconnect();
        var start = performance.now(), dur = 1400;
        (function step(now) {
          var p = clamp((now - start) / dur, 0, 1);
          var e = 1 - Math.pow(1 - p, 4);
          n.textContent = fmt(Math.round(to * e));
          if (p < 1) { requestAnimationFrame(step); }
        })(start);
      }, { threshold: 0.6 });
      io.observe(n);
    });
  }

  /* ---------- Giant footer wordmark lit by the pointer ---------- */
  function Giant() {
    var g = $('giant');
    if (!g) { return; }
    var lit = g.querySelector('.giant-lit');
    g.addEventListener('pointermove', function (e) {
      var r = g.getBoundingClientRect();
      lit.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      lit.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    if (!fine && !reduce) {
      // On touch screens the light moves by itself.
      var t = 0, raf = 0, vis = false;
      var loop = function () {
        raf = 0;
        if (!vis) { return; }
        t += 0.008;
        lit.style.setProperty('--mx', (50 + Math.sin(t) * 40) + '%');
        lit.style.setProperty('--my', (50 + Math.cos(t * 1.3) * 30) + '%');
        raf = requestAnimationFrame(loop);
      };
      new IntersectionObserver(function (en) {
        vis = en[0].isIntersecting;
        if (vis && !raf) { raf = requestAnimationFrame(loop); }
      }).observe(g);
    }
  }

  safe(Brand);
  safe(Cards);
  safe(Lists);
  safe(Reveal);
  safe(Hero);
  safe(Scramble);
  safe(Words);
  safe(Stack);
  safe(Tilt);
  safe(Preview);
  safe(Ticker);
  safe(Magnetic);
  safe(Cursor);
  safe(Tone);
  safe(Menu);
  safe(Tiles);
  safe(Stats);
  safe(Giant);
})();
