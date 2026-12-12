// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE «PROPIEDADES PERIÓDICAS»
//  Pasados del boceto aprobado (capturas/propiedades-periodicas/boceto.html)
//  al lienzo de p5, con las mismas coordenadas (escritorio 1330 × 680).
//  Perspectiva única: todo de frente y plano (cortes del átomo, escalera de
//  energía, tabla, gráfica). El volumen sale de degradados, brillos y
//  sombras de tinta. Usa forma(), R(), E(), T() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

// Colores de los objetos (no cambian con el tema: los átomos y la escalera
// se ven siempre sobre fondo oscuro; en los temas claros, en una ventana)
const CO = {
    ink: '#071a2b', cyan: '#00c8ff', B: '#9fd6ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a',
    E: '#6cb8ff', NUC: '#ff8f7f', ZEF: '#ffb199', EXC: '#ffb35c', card: '#123a5c', hund: '#0e2b45', line: '#2d6996',
    headBg: '#0e2238', headEdge: '#9fb9cc', ventana: '#11314f',
};
const INK = CO.ink;
// Colores por nivel: los mismos del visor de Configuración electrónica
const NIV = { 1: '#f4f1de', 2: '#ffd166', 3: '#3ddc97', 4: '#4cc9f0', 5: '#b79cff', 6: '#ff7ac0', 7: '#ff8a5c' };

// Temas oscuros (Pizarra y alto contraste): colores vivos; en los claros, la versión oscura
const OSC = () => { const t = temaActual(); return t === 'pizarra' || t === 'contraste'; };
const sombra = () => !!THEME.fun;
// Colores que dependen del tema (texto sobre las tarjetas)
const K = () => OSC()
    ? { txt: THEME.text, mut: THEME.textDim, A: temaActual() === 'contraste' ? '#00ffff' : CO.cyan, B: CO.B, zef: CO.ZEF, cam: temaActual() === 'contraste' ? '#ffff00' : CO.cam, nuc: '#ffc6bb', e: '#a9d4ff', sep: temaActual() === 'contraste' ? '#888' : CO.line, exc: CO.EXC, fila: '#6cb8ff' }
    : { txt: THEME.text, mut: THEME.textDim, A: THEME.accent, B: '#4d7ea8', zef: '#b4472f', cam: '#8a5a00', nuc: '#b4472f', e: '#2f6fb8', sep: THEME.cardEdge, exc: '#b9680f', fila: '#2f6fb8' };

// Atajos
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
// Degradado radial en coordenadas del lienzo: paradas [[t, color], …]
function radial(cx, cy, r, paradas) {
    const g = cx2().createRadialGradient(cx, cy, 0, cx, cy, r);
    paradas.forEach(([o, c]) => g.addColorStop(Math.max(0, Math.min(1, o)), c));
    return g;
}
function circG(cx, cy, r, grad, op = 1) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * op; ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.1, r), 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = a0;
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

// Formato de números: espacio fino de miles y coma decimal (es)
const nf = (v, d = 0) => {
    const s = Math.abs(v).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (v < 0 ? '−' : '') + s.join(i18n.lang === 'en' ? '.' : ',');
};
// Número con los decimales justos (2,2 · 4,15 · 10,7)
const nz = (v) => { const r = Math.round(v * 100) / 100; return nf(r, Number.isInteger(r) ? 0 : (Math.round(r * 10) === r * 10 ? 1 : 2)); };
const supN = (n) => String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
const cargaTxt = (q) => q === 0 ? '' : (Math.abs(q) > 1 ? supN(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻');

// ═════════ PIEZAS DEL BOCETO ═════════
function tarjetaE(r, fill) {
    if (sombra()) forma(R(r.x + 4, r.y + 5, r.w, r.h, 24), { f: INK, op: 0.55 });
    forma(R(r.x, r.y, r.w, r.h, 24), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
// Ventana oscura (en los temas claros, para que los átomos y la escalera se vean igual)
function ventana(x, y, w, h, r = 16) {
    if (OSC()) return;
    forma(R(x, y, w, h, r), { f: radial(x + w / 2, y + h * 0.42, Math.max(w, h) * 0.7, [[0, '#1d4c74'], [1, '#0d2a44']]), s: '#0b2236', sw: 1.5 });
}
function papel(x, y, w, h) {
    if (sombra()) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: sombra() ? INK : THEME.paperLine, sw: sombra() ? 2.5 : 1.5 });
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => [x2 - hd * Math.cos(a + t), y2 - hd * Math.sin(a + t)];
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a);
    const pu = P([x2, y2], p(0.45), p(-0.45));
    if (borde) { forma(`M${x1} ${y1}L${ex} ${ey}`, { s: INK, sw: w + 3.5, lc: 'round' }); forma(pu, { f: INK, s: INK, sw: 3.5, lj: 'round' }); }
    forma(`M${x1} ${y1}L${ex} ${ey}`, { s: col, sw: w, lc: 'round' });
    forma(pu, { f: col, s: col, sw: 1, lj: 'round' });
}
// Etiqueta en píldora oscura con borde de color. oscura: siempre sobre fondo oscuro
function etiqueta(x, y, t, col, an = 'middle', fs = 16, oscura = true) {
    const lf = letraLegible(fs), w = ancho(t, fs) + 20, h = lf + 11;
    const x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    const osc = oscura || OSC();
    if (sombra()) forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: INK });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: osc ? '#0f2338' : THEME.panelBg, s: col, sw: 2 });
    T(x0 + w / 2, y + lf * 0.36, t, { fs, w: 700, a: 'middle', c: osc ? col : THEME.text });
    return w;
}
// Sello de papel del momento clave, girado −5°
function selloPapel(x, y, t, sub, t0, m) {
    const fsT = m ? 19 : 23, fsS = m ? 13 : 15;
    const w = Math.max(m ? 250 : 316, ancho(t, fsT) + 50, ancho(sub, fsS, 600) + 40), h = m ? 70 : 82;
    const e = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * Math.PI / 180, s: e }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + (m ? 32 : 38), t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + (m ? 56 : 63), sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
// Z_ef con subíndice
function Zef(x, y, resto, o) { return Tsub(x, y, [['Z'], [i18n.t('ef'), true], [resto || '']], o); }

// ═════════ ÁTOMO POR DENTRO ═════════
// Electrón: bola azul con brillo; hueco: círculo discontinuo; sel: halo cian
function electron(x, y, r = 7.5, o = {}) {
    if (o.sel) {
        circG(x, y, r + 16, radial(x, y, r + 16, [[0, 'rgba(0,200,255,.45)'], [1, 'rgba(0,200,255,0)']]));
        circ_(x, y, r + 6.5, { s: CO.cyan, sw: 2.6 });
    }
    if (o.hueco) { circ_(x, y, r, { f: 'rgba(11,34,54,.6)', s: '#9fd6ff', sw: 2, dash: [3, 3] }); return; }
    const op = o.op == null ? 1 : o.op;
    circ_(x, y + 1.5, r + 1.5, { f: INK, op: 0.55 * op });
    circ_(x, y, r, { f: radial(x - r * 0.3, y - r * 0.35, r * 1.5, [[0, '#e6f4ff'], [0.42, CO.E], [1, '#2a6fb0']]), s: INK, sw: 2, op });
    circ_(x - r * 0.32, y - r * 0.35, r * 0.28, { f: '#fff', op: 0.85 * op });
}
// Núcleo con resplandor, brillo y carga
function nucleo(cx, cy, Z, r = 12, sinTexto) {
    circG(cx, cy, r + 18, radial(cx, cy, r + 18, [[0, 'rgba(255,143,127,.45)'], [0.55, 'rgba(255,143,127,.15)'], [1, 'rgba(255,143,127,0)']]));
    circ_(cx + 1.5, cy + 2, r, { f: INK, op: 0.6 });
    circ_(cx, cy, r, { f: radial(cx - r * 0.35, cy - r * 0.4, r * 1.6, [[0, '#ffe0d8'], [0.4, CO.NUC], [1, '#b8443a']]), s: INK, sw: r > 9 ? 2.6 : 1.8 });
    circ_(cx - r * 0.35, cy - r * 0.4, r * 0.22, { f: '#fff', op: 0.7 });
    if (!sinTexto) T(cx, cy + (Z > 9 ? 4.2 : 4.5), '+' + Z, { fs: Z > 9 ? 11.5 : 12.5, w: 700, a: 'middle', c: INK, fija: true });
}
// Corona con volumen: la densidad sube hasta el radio del nivel y se apaga hacia fuera
function corona(cx, cy, R, col, fuerza = 1) {
    const Ro = R * 1.45, k = (x) => x / Ro;
    circG(cx, cy, Ro, radial(cx, cy, Ro, [[0, rgba(col, 0)], [k(R * 0.55), rgba(col, 0.06 * fuerza)], [k(R), rgba(col, 0.46 * fuerza)], [k(R * 1.18), rgba(col, 0.16 * fuerza)], [1, rgba(col, 0)]]));
    circ_(cx, cy, R, { s: col, sw: 1.4, so: 0.6, dash: [2, 5] });
}
// Capas internas: esfera compacta y translúcida que apantalla
function capasInternas(cx, cy, rc, col) {
    circG(cx, cy, rc + 10, radial(cx, cy, rc + 10, [[0.6, rgba(col, 0.25)], [1, rgba(col, 0)]]));
    circ_(cx, cy, rc, { f: radial(cx - rc * 0.2, cy - rc * 0.3, rc * 1.4, [[0, 'rgba(255,255,255,.55)'], [0.5, rgba(col, 0.55)], [1, rgba(col, 0.18)]]), s: col, sw: 1.6 });
}
function foco(cx, cy, r) { circG(cx, cy, r, radial(cx, cy, r, [[0, 'rgba(45,119,173,.55)'], [1, 'rgba(45,119,173,0)']])); }
// Cota del radio: línea de puntos desde el núcleo y la lectura en píldora
function cotaRadio(cx, cy, R, ang, txt, col = '#dcebf6', fs = 15) {
    const x2 = cx + R * Math.cos(ang), y2 = cy + R * Math.sin(ang), x1 = cx + 18 * Math.cos(ang), y1 = cy + 18 * Math.sin(ang);
    const xm = cx + R * 0.58 * Math.cos(ang), ym = cy + R * 0.58 * Math.sin(ang);
    forma(`M${x1} ${y1}L${x2} ${y2}`, { s: INK, sw: 5, lc: 'round' });
    forma(`M${x1} ${y1}L${x2} ${y2}`, { s: col, sw: 2, lc: 'round', dash: [1, 4.5] });
    circ_(x2, y2, 3, { f: col });
    etiqueta(xm, ym + 20, txt, col, 'middle', fs);
}
// Flecha de atracción del electrón hacia el núcleo
function atraccion(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1);
    if (d < 46) return;
    flecha(x1 + 14 * Math.cos(a), y1 + 14 * Math.sin(a), x2 - 24 * Math.cos(a), y2 - 24 * Math.sin(a), CO.ZEF, 3.4, 12, true);
}
// Regla de escala
function regla(x, y, sc, pm, col = '#cfe3f3') {
    const w = pm * sc;
    forma(`M${x} ${y - 6}V${y + 6}M${x} ${y}H${x + w}M${x + w} ${y - 6}V${y + 6}`, { s: col, sw: 2, lc: 'round' });
    T(x + w + 8, y + 5, nf(pm) + ' pm', { fs: 15, c: col, sys: true });
}

// ═════════ ESCALERA DE ENERGÍA ═════════
// Estante de vidrio con sus electrones (como en Configuración, pero a su profundidad real)
function estante(x, y, w, sb, cnt, cap, o = {}) {
    const col = NIV[+sb[0]];
    rect_(x + 2, y - 9, w, 22, 8, { f: INK, op: 0.55 });
    rect_(x, y - 12, w, 22, 8, { f: radial(x + w / 2, y - 12, w, [[0, '#2a6595'], [1, '#143e60']]), s: INK, sw: 2.6 });
    rect_(x + 1.5, y - 10.5, w - 3, 19, 6.5, { s: col, so: 0.8, sw: 1.6 });
    rect_(x + 5, y - 9, w * 0.3, 4, 2, { f: '#fff', op: 0.28 });
    const pas = Math.min(14, (w - 12) / cap);
    for (let i = 0; i < cap; i++) {
        const ex = x + 6 + pas / 2 + i * pas;
        if (i < cnt) circ_(ex, y - 1, Math.min(5.2, pas * 0.38), { f: radial(ex - 1.5, y - 2.5, 6, [[0, '#e6f4ff'], [0.45, CO.E], [1, '#2a6fb0']]), s: INK, sw: 1.3 });
        else circ_(ex, y - 1, Math.min(4.6, pas * 0.33), { s: '#7fa7c9', sw: 1.2, dash: [2, 2] });
    }
    if (o.sel) rect_(x - 5, y - 17, w + 10, 32, 12, { s: CO.cyan, sw: 2.6 });
    if (o.etq !== false) T(x - 8, y + 5, sb, { fs: 16, w: 700, a: 'end', c: col, borde: CO.card, bw: 4 });
}
// Cabeza oscura de lectura (como la del termómetro)
function cabezaLectura(x, y, v, ud, col = CO.txt, w = 118) {
    const h = 50;
    rect_(x + 3, y + 4, w, h, 12, { f: INK });
    rect_(x, y, w, h, 12, { f: CO.headBg, s: CO.headEdge, sw: 2 });
    T(x + w / 2, y + 28, v, { fs: 24, w: 700, a: 'middle', c: col });
    T(x + w / 2, y + 44, ud, { fs: 13, w: 600, a: 'middle', c: '#9fb9cc', sys: true, fija: true });
}
function franjaLibre(x, y, w, corto) {
    rect_(x, y, w, 34, 10, { f: 'rgba(127,214,255,.16)', s: '#7fd6ff', so: 0.5, sw: 1.4, dash: [5, 4] });
    T(x + 12, y + 22, corto ? 'E = 0' : i18n.t("E = 0 · electrón libre"), { fs: 15, w: 600, c: '#bfe8ff', sys: true });
}

// ═════════ TABLA PERIÓDICA QUE COLOREA LA PROPIEDAD ═════════
// t de 0 a 1 → azul oscuro … amarillo (secuencial)
function colorValor(t) {
    const st = [[0, [24, 64, 99]], [0.35, [38, 118, 166]], [0.65, [110, 190, 205]], [1, [255, 224, 138]]];
    for (let i = 1; i < st.length; i++) if (t <= st[i][0]) {
        const [a, ca] = st[i - 1], [b, cb] = st[i], k = (t - a) / (b - a);
        return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`;
    }
    return 'rgb(255,224,138)';
}
function leyendaColor(x, y, w, h, izq, der, col) {
    for (let i = 0; i < 40; i++) rect_(x + i * w / 40, y, w / 40 + 0.6, h, 0, { f: colorValor(i / 39) });
    rect_(x, y, w, h, 0, { s: INK, sw: 1.2 });
    T(x - 6, y + h, izq, { fs: 15, c: col, a: 'end', sys: true });
    T(x + w + 6, y + h, der, { fs: 15, c: col, sys: true });
}

// ═════════ GRÁFICA ═════════
function botonAmpliar(x, y, grande) {
    rect_(x, y, 28, 28, 8, { f: '#eef5fb', s: THEME.paperInk, sw: 1.5 });
    T(x + 14, y + 20, grande ? '✕' : '⤢', { fs: 16, w: 700, a: 'middle', c: '#24323f', fija: true });
}
