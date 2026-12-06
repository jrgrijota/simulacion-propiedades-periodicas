// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «PROPIEDADES PERIÓDICAS» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Datos medidos: js/datos.js. Reglas de Slater y vecinos: js/quimica.js.
//  Dibujos del boceto aprobado: js/dibujo.js. Retos: js/retos.js.
//
//  Retícula del boceto (1330 × 680):
//  Fila 1 (y 0–430): el átomo por dentro (dos cortes a escala y «la cuenta
//  de la carga») · tarjeta central de cada modo · panel de estado.
//  Fila 2 (y 446–680): tabla periódica que colorea la propiedad · gráfica
//  frente a Z en papel (ampliable).
//  Móvil: una columna de 370 con las mismas piezas una debajo de otra.
//
//  Cinco modos: Radio atómico · Radio iónico · Ionización · Afinidad ·
//  Electronegatividad. «Comparar con» elige el segundo átomo (siguiente del
//  periodo o del grupo). Las energías son siempre MEDIDAS; el modelo de
//  Slater solo explica qué las hace cambiar.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const MODOS = ['radio', 'ion', 'ei', 'ae', 'en'];
const S = {
    modo: 'radio',
    A: 11,                     // elemento elegido
    cmp: 'grupo',              // periodo | grupo | ninguno (en «Radio iónico»: atomo | iso | ninguno)
    cmpIon: 'iso',
    sel: null,                 // Ionización: subnivel interior elegido (null = el más externo)
    q: 0,                      // Ionización: electrones ya arrancados uno a uno
    anadido: false,            // Afinidad: ya se ha añadido el electrón
    arrancado: false,          // Ionización interior: ya se ha arrancado
    anim: null,                // { tipo, t0, dur, … }
    sello: null,               // { t, sub, t0 }
    tag: '', tagT0: 0,
    hoverZ: null, hoverG: null,
    grande: false,             // gráfica ampliada
    tUlt: 0,
};

// Colores de lo que rodea a la escena en cada tema
const TEMA_PROPIO = {
    pizarra:   { celdaVacia: '#1a3550', celdaBorde: '#4f7da3', celdaTxt: '#9fc0dc', panel: '#15395a' },
    dia:       { celdaVacia: '#d3e2ef', celdaBorde: '#a9c6de', celdaTxt: '#4d6b85', panel: '#f7fbff' },
    marca:     { celdaVacia: '#eef2f7', celdaBorde: '#cbd5e1', celdaTxt: '#5a687c', panel: '#ffffff' },
    contraste: { celdaVacia: '#111111', celdaBorde: '#888888', celdaTxt: '#ffffff', panel: '#000000' },
};

const nombre = (Z) => i18n.t(NOMBRE[Z - 1]);
const artEl = (Z) => Z === 47 ? 'la' : 'el';
const delN = (Z) => (Z === 47 ? 'de la ' : 'del ') + nombre(Z);
const elN = (Z) => artEl(Z) + ' ' + nombre(Z);
const ElN = (Z) => (Z === 47 ? 'La ' : 'El ') + nombre(Z);
const alN = (Z) => (Z === 47 ? 'a la ' : 'al ') + nombre(Z);
const enN = (Z) => 'en ' + elN(Z);
const EnN = (Z) => 'En ' + elN(Z);
const ANIONES = { 7: 'nitruro', 8: 'óxido', 9: 'fluoruro', 16: 'sulfuro', 17: 'cloruro', 34: 'seleniuro', 35: 'bromuro', 52: 'telururo', 53: 'yoduro' };
const simIon = (Z, q) => SIM[Z - 1] + cargaTxt(q);
const nomIon = (Z, q) => q < 0 ? (ANIONES[Z] || 'anión') : 'ion ' + nombre(Z);
const plural = (n, s, p) => n === 1 ? s : p;
const pct = (a, b) => { const v = Math.round((b / a - 1) * 100); return v === 0 ? 'igual' : (v > 0 ? '+' : '−') + Math.abs(v) + ' %'; };
const dif = (a, b, d = 2) => { const v = Math.round((b - a) * 100) / 100; return Math.abs(v) < 0.005 ? 'igual' : (v > 0 ? '+' : '−') + nz(Math.abs(v)); };
const veces = (a, b) => { const r = b / a; return r >= 10 ? nf(Math.round(r)) : nf(r, 1); };
const redE = (v) => v >= 10000 ? nf(Math.round(v / 100) * 100) : nf(Math.round(v));
const bloqueD = (Z) => { const g = grupoDe(Z); return g >= 3 && g <= 12; };
const ultimoLleno = (Z) => { const a = cfgDe(Z - 1 > 0 ? Z - 1 : Z, 0), b = cfgDe(Z, 0); let best = null, d = 0; Object.keys(b).forEach(s => { const k = b[s] - (a[s] || 0); if (k > d) { d = k; best = s; } }); return best; };

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    if (S.grande) LAY.gra = LAY.graG;
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    const gra = { x: 616, y: 446, w: 714, h: 234 };
    return {
        movil: false, W: 1330, H: 680,
        at: { x: 0, y: 0, w: 600, h: 430 }, mid: { x: 616, y: 0, w: 290, h: 430 }, pan: { x: 922, y: 0, w: 408, h: 430 },
        tab: { x: 0, y: 446, w: 600, h: 234 }, gra, graN: gra, graG: { x: 0, y: 0, w: 1330, h: 680 },
    };
}
function retMovil() {
    const gra = { x: 0, y: 1612, w: 370, h: 280 };
    return {
        movil: true, W: 370, H: 1892,
        at: { x: 0, y: 0, w: 370, h: 572 }, mid: { x: 0, y: 588, w: 370, h: 380 }, pan: { x: 0, y: 984, w: 370, h: 338 },
        tab: { x: 0, y: 1338, w: 370, h: 258 }, gra, graN: gra, graG: { x: 0, y: 1338, w: 370, h: 554 },
    };
}
// Paneles de los dos átomos dentro de la tarjeta
function panelesAtomo() {
    const r = LAY.at;
    if (!LAY.movil) return [0, 1].map(i => ({ x: r.x + i * 300, w: 300, cx: r.x + i * 300 + 150, cy: r.y + 204, Rlim: 110, yCab: r.y + 62, yRegla: r.y + 324 }));
    return [0, 1].map(i => ({ x: r.x + i * 185, w: 185, cx: r.x + i * 185 + 92, cy: r.y + 214, Rlim: 76, yCab: r.y + 86, yRegla: r.y + 318 }));
}

// ═════════ ESTADO DERIVADO ═════════
// Segundo elemento según «Comparar con»
function elegidoB() {
    if (S.modo === 'ion') return null;
    if (S.modo === 'ei' && (S.sel || S.q > 0)) return null;
    if (S.cmp === 'periodo') return vecinoPeriodo(S.A);
    if (S.cmp === 'grupo') return vecinoGrupo(S.A);
    return null;
}
const ionDe = (Z) => ION[Z] ? ION[Z][0] : null;
function ionB() {
    const q = ionDe(S.A); if (q == null) return null;
    if (S.cmpIon === 'iso') { const s = serieDe(S.A); if (!s) return null; const j = s.i + 1 < s.serie.length ? s.i + 1 : s.i - 1; return { Z: s.serie[j][0], q: s.serie[j][1], dir: j > s.i ? 1 : -1 }; }
    if (S.cmpIon === 'atomo') return { Z: S.A, q: 0, atomo: true };
    return null;
}

// ═════════ COMPOSICIÓN DE CADA MODO ═════════
// Devuelve lo que se dibuja en «El átomo por dentro»: izq y der = { e (especie), o (opciones), cab }
function composicion() {
    const m = S.modo, A = S.A, b = elegidoB();
    const cabA = (txt) => ({ sym: SIM[A - 1], nom: nombre(A), lin2: cfgCorta(cfgDe(A, 0)), tag: txt || 'elegido', lado: 'A' });
    const cabB = (Z, dir, cmp) => ({ sym: SIM[Z - 1], nom: nombre(Z), lin2: cfgCorta(cfgDe(Z, 0)), tag: (cmp === 'grupo' ? (dir > 0 ? '↓' : '↑') : (dir > 0 ? '→' : '←')) + (dir > 0 ? ' siguiente' : ' anterior'), lado: 'B' });
    if (m === 'ion') {
        const q = ionDe(A);
        if (q == null) return { izq: { e: especie(A, 0, 'cov'), o: { sel: true }, cab: Object.assign(cabA('sin ion'), { lin2: cfgCorta(cfgDe(A, 0)) + ' · r. covalente' }) }, der: null, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
        const ei = especie(A, q), cfgI = cfgDe(A, q), ne = totalE(cfgI);
        const lin = (Z, qq) => { const c = cfgDe(Z, qq); return totalE(c) <= 10 ? cfgTxt(c) : cfgCorta(c); };
        const izq = { e: ei, o: { sel: true }, cab: { sym: simIon(A, q), nom: nomIon(A, q), lin2: lin(A, q), tag: 'elegido', lado: 'A' } };
        const B = ionB();
        if (!B) return { izq, der: null, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
        if (B.atomo) return { izq, der: { e: especie(A, 0, 'cov'), o: { sel: true }, cab: { sym: SIM[A - 1], nom: nombre(A), lin2: cfgCorta(cfgDe(A, 0)), tag: 'su átomo', lado: 'B' } }, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
        return { izq, der: { e: especie(B.Z, B.q), o: { sel: true }, cab: { sym: simIon(B.Z, B.q), nom: nomIon(B.Z, B.q), lin2: lin(B.Z, B.q), tag: ne + ' e⁻', lado: 'B' } }, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
    }
    if (m === 'ei' && S.sel) {
        const e = especie(A, 0);
        return { izq: { e, o: {}, cab: cabA('átomo entero') }, der: { e, o: { zoom: true, selSb: S.sel }, cab: { sym: SIM[A - 1], nom: nombre(A), lin2: 'interior ampliado', tag: '', lado: 'B' } }, sub: 'el átomo entero y su interior ampliado' };
    }
    if (m === 'ei' && S.q > 0) {
        const e = especie(A, S.q, 'escalado'), c = cfgDe(A, S.q);
        return { izq: { e, o: { sel: true }, cab: { sym: simIon(A, S.q), nom: 'ion ' + nombre(A), lin2: cfgCorta(c) || '—', tag: 'ahora', lado: 'A' } }, der: { e: especie(A, 0), o: { sel: true }, cab: Object.assign(cabA('átomo neutro'), { lado: 'B' }) }, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
    }
    if (m === 'ae') {
        const opA = opcionesAE(A);
        const izq = { e: especie(A, 0), o: opA, cab: cabA() };
        return { izq, der: b ? { e: especie(b.Z, 0), o: opcionesAE(b.Z), cab: cabB(b.Z, b.dir, S.cmp) } : null, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
    }
    const izq = { e: especie(A, 0), o: { sel: true }, cab: cabA() };
    return { izq, der: b ? { e: especie(b.Z, 0), o: { sel: true }, cab: cabB(b.Z, b.dir, S.cmp) } : null, sub: 'a escala, salvo el núcleo · los puntos no son órbitas' };
}
// Afinidad: dónde va el electrón que llega
function opcionesAE(Z) {
    const c = cfgDe(Z, 0), llega = subLlega(c), nNuevo = +llega[0], nm = nMax(c), cA = cfgDe(Z, -1);
    const est = AE[Z - 1] != null;
    const o = { llega, estable: est, zef: zefDe(Z, cA, llega).zef };
    if (nNuevo > nm) o.fuera = { n: nNuevo };
    else o.hueco = true;
    return o;
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', 'Escena: a la izquierda, el corte de dos átomos a escala, con el núcleo, las capas internas y los electrones externos, y debajo la cuenta de la carga (protones frente a lo que apantallan los electrones). En el centro, una tarjeta propia de cada propiedad. A la derecha, el panel que explica el cambio. Abajo, la tabla periódica coloreada y la gráfica de la propiedad frente al número atómico.');
    frameRate(60);
    iniciarSelectorTema();
    crearRejilla();
    iniciarEventos();
    aplicarUrl();
    actualizarUI();
    fitCanvas();
    colocarMandos();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else despertar(); });
    if (window.ResizeObserver) new ResizeObserver(() => { colocarSello(); despertar(); }).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
    despertar();
}
function despertar() { S.tUlt = millis(); loop(); }
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzarAnim();
    const comp = composicion();
    dibujarAtomos(comp);
    dibujarCentral(comp);
    const est = estado();
    if (est.tag !== S.tag) { S.tag = est.tag; S.tagT0 = millis(); anunciar({ tag: est.tag + S.A + S.modo + S.q + (S.sel || ''), txt: est.tag + '. ' + est.msg }); }
    dibujarPanel(est);
    if (!S.grande) dibujarTabla();
    dibujarGrafica();
    dibujarSello();
    escribirFrase();
    colocarNiveles();
    const quieto = !S.anim && !(S.sello && millis() - S.sello.t0 < 600) && millis() - S.tagT0 > 600;
    if (quieto && millis() - S.tUlt > 1200) noLoop();
}

// ═════════ ANIMACIONES ═════════
const suave = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function animT() { return S.anim ? (millis() - S.anim.t0) / 1000 / S.anim.dur : 1; }
function avanzarAnim() {
    const a = S.anim; if (!a) return;
    if (a.tipo === 'recorrer') {
        if (millis() - a.tPaso < (MOV_REDUCIDO ? 2600 : 1700)) return;
        a.i++;
        if (a.i >= a.lista.length) { pararAnim(); finRecorrer(a); return; }
        a.tPaso = millis();
        if (S.modo === 'ion') { S.A = a.lista[a.i]; } else S.A = a.lista[a.i];
        actualizarUI();
        return;
    }
    if (animT() < 1) return;
    S.anim = null;
    if (a.tipo === 'arrancar') finArrancar(a);
    if (a.tipo === 'anadir') finAnadir(a);
    actualizarUI();
}
function pararAnim() { S.anim = null; actualizarUI(); }
function accion() {
    if (S.anim && S.anim.tipo === 'recorrer') { pararAnim(); return; }
    if (S.anim) return;
    const m = S.modo;
    if (m === 'radio' || m === 'en') {
        const lista = S.cmp === 'periodo' ? filaDe(S.A) : columnaDe(S.A);
        let i = lista.indexOf(S.A); if (i >= lista.length - 1) i = 0;
        S.A = lista[i]; S.anim = { tipo: 'recorrer', lista, i, tPaso: millis(), cmp: S.cmp };
        if (S.cmp === 'ninguno') S.cmp = 'periodo';
    } else if (m === 'ion') {
        const s = serieDe(S.A);
        if (!s) return;
        const lista = s.serie.map(x => x[0]);
        let i = s.i; if (i >= lista.length - 1) i = 0;
        S.A = lista[i]; S.cmpIon = 'iso'; S.anim = { tipo: 'recorrer', lista, i, tPaso: millis(), iso: true };
    } else if (m === 'ei') {
        if (S.sel) { if (S.arrancado) { S.arrancado = false; S.sello = null; } else S.anim = { tipo: 'arrancar', t0: millis(), dur: MOV_REDUCIDO ? 0.2 : 1.5, interior: true }; }
        else {
            const n = (EIS[S.A] || [EI[S.A - 1]]).length;
            if (S.q >= n || (S.q > 0 && !EIS[S.A])) { S.q = 0; S.sello = null; }
            else S.anim = { tipo: 'arrancar', t0: millis(), dur: MOV_REDUCIDO ? 0.2 : 1.4 };
        }
    } else if (m === 'ae') {
        if (S.anadido) { S.anadido = false; S.sello = null; }
        else S.anim = { tipo: 'anadir', t0: millis(), dur: MOV_REDUCIDO ? 0.2 : 1.8 };
    }
    actualizarUI();
}
function finRecorrer(a) {
    if (a.iso) RETOS_ESCENA.hecho('iso');
    else if (S.modo === 'radio' && a.cmp === 'grupo') RETOS_ESCENA.hecho('grupo');
}
function finArrancar(a) {
    if (a.interior) {
        S.arrancado = true;
        const nv = nivelesEnergia(S.A), ext = nv[0], el = nv.find(x => x.sb === S.sel);
        if (el && ext) S.sello = { t: '¡' + veces(ext.E, el.E).toUpperCase() + ' VECES MÁS!', sub: 'que arrancar el ' + ext.sb, t0: millis() };
        if (S.sel === '1s') RETOS_ESCENA.hecho('interior');
        anunciar({ tag: 'arr' + Date.now(), txt: 'Arrancado un electrón ' + S.sel + ' ' + delN(S.A) + '.' });
        return;
    }
    S.q++;
    S.sello = null;
    if (EIS[S.A] && S.q < EIS[S.A].length && esSalto(S.A, S.q)) {
        const E = EIS[S.A];
        S.sello = { t: '¡SALTO: ' + veces(E[S.q - 1], E[S.q]).toUpperCase() + ' VECES MÁS!', sub: 'el siguiente sale de un nivel interior', t0: millis() };
        RETOS_ESCENA.hecho('salto');
    }
    anunciar({ tag: 'arr' + Date.now(), txt: 'Arrancado el electrón ' + S.q + '. Queda el ion ' + simIon(S.A, S.q) + '.' });
}
function finAnadir() {
    S.anadido = true;
    const b = elegidoB(), cand = [S.A, b ? b.Z : null].filter(Boolean);
    const inest = cand.find(z => AE[z - 1] == null);
    if (inest) {
        const cl = claseInestable(inest);
        S.sello = { t: '¡' + SIM[inest - 1] + '⁻ NO ES ESTABLE!', sub: cl === 'nivel' ? 'el electrón iría a un nivel nuevo' : cl === 'subnivel' ? 'el electrón iría a un subnivel nuevo' : 'tendría que compartir orbital', t0: millis() };
        if (GASES_NOBLES.includes(inest)) RETOS_ESCENA.hecho('gasnoble');
    }
}

// ═════════ EL ÁTOMO POR DENTRO ═════════
function escalaAtomos(comp) {
    const P = panelesAtomo()[0];
    const rs = [comp.izq, comp.der].filter(Boolean).filter(x => !x.o.zoom).map(x => x.e.rExt);
    return P.Rlim / Math.max(...rs);
}
function reglaPm(sc, maxPx) { const op = [5, 10, 20, 50, 100, 200, 500]; let pm = 5; op.forEach(v => { if (v * sc <= maxPx) pm = v; }); return pm; }
function dibujarAtomos(comp) {
    const r = LAY.at, k = K(), m = LAY.movil;
    tarjetaE(r);
    T(r.x + 20, r.y + 32, 'El átomo por dentro', { fs: 18, w: 700, c: k.txt });
    if (m) T(r.x + 20, r.y + 54, comp.sub, { fs: 12.5, c: k.mut, sys: true });
    else T(Math.max(r.x + 188, r.x + 32 + ancho('El átomo por dentro', 18)), r.y + 32, comp.sub, { fs: 14.5, c: k.mut, sys: true });
    const PS = panelesAtomo(), sc = escalaAtomos(comp);
    // ventanas oscuras de los temas claros
    PS.forEach((P, i) => { if (i === 0 || comp.der) ventana(P.x + 10, r.y + (m ? 112 : 92), P.w - 20, m ? 222 : 240); });
    if (comp.der) forma(`M${r.x + (m ? 185 : 300)} ${r.y + (m ? 70 : 46)}V${r.y + (m ? 330 : 340)}`, { s: THEME.cardEdge, sw: 1.5, dash: [4, 5] });
    const pos0 = dibujarUnAtomo(PS[0], comp.izq, sc, 'A');
    let pos1 = null;
    if (comp.der) pos1 = dibujarUnAtomo(PS[1], comp.der, comp.der.o.zoom ? null : sc, 'B', pos0);
    else dibujarSinB(PS[1]);
    // regla de escala
    const pm = reglaPm(sc, m ? 70 : 84);
    regla(PS[0].x + (m ? 16 : 24), PS[0].yRegla, sc, pm, OSC() ? '#cfe3f3' : '#e8f3fb');
    // la cuenta de la carga
    forma(`M${r.x + 18} ${r.y + (m ? 330 : 336)}H${r.x + r.w - 18}`, { s: THEME.cardEdge, sw: 1.5 });
    dibujarCuentas(comp);
}
function dibujarSinB(P) {
    const k = K(), m = LAY.movil, cy = P.cy;
    let t1 = 'Sin comparación', t2 = 'elige «periodo» o «grupo»';
    if (S.modo === 'ion') { t1 = ionDe(S.A) == null ? 'Sin ion habitual' : 'Sin comparación'; t2 = ionDe(S.A) == null ? 'elige otro elemento' : 'elige «su átomo» o «isoelectrónico»'; }
    if (S.modo === 'ei' && S.q > 0) { t1 = ''; }
    if (!t1) return;
    T(P.cx, cy - 6, t1, { fs: m ? 14 : 17, w: 600, a: 'middle', c: k.mut });
    T(P.cx, cy + 18, t2, { fs: m ? 12 : 15, a: 'middle', c: k.mut, sys: true });
}
// Dibuja un átomo (o ion) en su panel. Devuelve datos de posición para las animaciones.
function dibujarUnAtomo(P, it, sc, lado, otro) {
    const e = it.e, o = it.o, m = LAY.movil, cx = P.cx, cy = P.cy;
    const cab = it.cab, k = K(), colLado = lado === 'A' ? k.A : k.B;
    // Cabecera: símbolo, nombre, configuración y etiqueta
    const fsS = m ? 22 : 26, sw = ancho(cab.sym, fsS) + 10;
    T(P.x + (m ? 14 : 20), P.yCab, cab.sym, { fs: fsS, w: 700, c: OSC() ? '#fff' : THEME.title || THEME.text });
    T(P.x + (m ? 14 : 20) + sw, P.yCab - 5, cab.nom, { fs: m ? 13 : 17, w: 600, c: k.txt });
    T(P.x + (m ? 14 : 20) + (m ? 0 : sw), P.yCab + (m ? 18 : 15), cab.lin2, { fs: m ? 12 : 15, c: k.mut, sys: true });
    if (cab.tag && !m) etiqueta(P.x + 282, P.yCab - 4, cab.tag, colLado, 'end', 15, false);
    if (cab.tag && m) circ_(P.x + P.w - 18, P.yCab - 8, 6, { f: lado === 'A' ? k.A : 'none', s: colLado, sw: 2, dash: lado === 'B' ? [3, 2] : null });

    if (o.zoom) return dibujarZoom(P, e, o);
    const R = e.r[e.nm] * sc;
    foco(cx, cy, P.Rlim + 34);
    corona(cx, cy, R, NIV[e.nm]);
    if (e.nm > 1) capasInternas(cx, cy, Math.max(6, e.r[e.nm - 1] * sc), NIV[e.nm - 1]);
    // nivel nuevo (afinidad de los gases nobles): anillo discontinuo muy fuera
    let Rf = null;
    if (o.fuera) { Rf = Math.min(P.Rlim * 1.22, Math.max(R * 1.7, R + 40)); circ_(cx, cy, Rf, { s: NIV[o.fuera.n], so: 0.75, sw: 2, dash: [10, 7] }); }
    // electrones del último nivel
    const pn = porNivel(e.c), cnt = pn[e.nm] || 0, a0 = -Math.PI * (o.hueco || o.fuera ? 0.5 : 0.3);
    const slots = cnt + (o.hueco ? 1 : 0), pos = [];
    const t = S.anim && S.anim.tipo === 'arrancar' && !S.anim.interior && lado === 'A' && S.modo === 'ei' ? suave(animT()) : 0;
    const apinado = R < 26 && !o.hueco && t === 0;   // ion muy pequeño: los puntos no caben, se dice con un rótulo
    if (apinado && cnt) etiqueta(cx + R + 8, cy - R - 18, cnt + ' e⁻ en el nivel ' + e.nm, NIV[e.nm], 'start', m ? 12 : 15);
    for (let i = 0; i < slots; i++) {
        const a = a0 + i * 2 * Math.PI / Math.max(slots, 1), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        pos.push([x, y]);
        if (apinado) continue;
        const esHueco = o.hueco && i === slots - 1;
        if (esHueco) { if (!(S.modo === 'ae' && S.anadido && o.estable)) electron(x, y, 7.5, { hueco: true }); continue; }
        if (i === 0 && o.sel && t > 0) {   // el electrón que se arranca sale volando
            const d = t * (P.Rlim * 1.3), x2 = x + d * Math.cos(a), y2 = y + d * Math.sin(a);
            forma(`M${x} ${y}L${x2} ${y2}`, { s: CO.cyan, sw: 2, so: 0.5 * (1 - t), dash: [2, 5] });
            electron(x2, y2, 7.5, { sel: true, op: 1 - Math.max(0, (t - 0.6) / 0.4) });
            continue;
        }
        electron(x, y, 7.5, { sel: o.sel && i === 0 });
    }
    // electrón de la afinidad: llega (y se queda) o no se queda
    if (S.modo === 'ae') dibujarLlegada(P, o, pos, R, Rf, lado);
    nucleo(cx, cy, e.Z, 12);
    // flecha de atracción y cota del radio
    if (o.sel && pos[0] && t === 0 && !apinado) atraccion(pos[0][0], pos[0][1], cx, cy);
    if (S.modo === 'ae' && pos.length && o.hueco) { const h = pos[pos.length - 1]; if (!(S.anim && S.anim.tipo === 'anadir')) atraccion(h[0], h[1], cx, cy); }
    const angC = Math.PI * (o.hueco || o.fuera ? 0.875 : 0.97);
    cotaRadio(cx, cy, R, angC, (e.estimado ? '≈ ' + nf(Math.round(e.rExt)) : nf(e.rExt, e.rExt % 1 ? 1 : 0)) + ' pm', '#dcebf6', m ? 12.5 : 15);
    // rótulo de las capas internas
    if (e.nm > 1 && !m && S.modo !== 'ae') {
        const rc = Math.max(6, e.r[e.nm - 1] * sc), x = cx + rc * 0.7, y = cy + rc * 0.7, col = NIV[e.nm - 1];
        forma(`M${x} ${y}L${cx + 74} ${cy + 92}`, { s: col, sw: 1.6 });
        circ_(x, y, 2.6, { f: col });
        const n = internos(e);
        T(cx + 80, cy + 112, n + ' e⁻ internos', { fs: 15, w: 600, c: col, a: 'middle', sys: true, borde: '#0b2236', bw: 4 });
    }
    if (o.fuera && !m) etiqueta(cx, cy + Rf - 42, o.fuera.n + 's: nivel nuevo, más lejos', NIV[o.fuera.n], 'middle', 15);
    if (o.fuera && m) etiqueta(cx, cy + Math.min(P.Rlim + 4, 86), 'nivel nuevo', NIV[o.fuera.n], 'middle', 12);
    return { pos, R, cx, cy };
}
// Electrón que llega en «Afinidad»
function dibujarLlegada(P, o, pos, R, Rf, lado) {
    const cx = P.cx, cy = P.cy, anim = S.anim && S.anim.tipo === 'anadir';
    const x0 = cx + P.w * 0.36, y0 = cy - (LAY.movil ? 96 : 100);
    if (!anim && !S.anadido) {           // espera arriba a la derecha
        if (lado === 'A' || o.fuera || !o.estable) electron(x0, y0, 8, {});
        else electron(x0, y0, 8, {});
        return;
    }
    let dest, t = anim ? suave(animT()) : 1;
    if (o.fuera) { const a = -Math.PI * 0.22; dest = [cx + Rf * Math.cos(a), cy + Rf * Math.sin(a)]; }
    else dest = pos[pos.length - 1];
    if (o.fuera) { electron(dest[0], dest[1], 7.5, { hueco: true, sel: true }); }
    if (o.estable) {
        const x = x0 + (dest[0] - x0) * t, y = y0 + (dest[1] - y0) * t - Math.sin(t * Math.PI) * 30;
        if (t < 1) forma(`M${x0} ${y0}Q${(x0 + dest[0]) / 2} ${Math.min(y0, dest[1]) - 40} ${x} ${y}`, { s: CO.E, sw: 2.4, so: 0.6, dash: [3, 7], lc: 'round' });
        electron(x, y, 7.5, { sel: t >= 1 });
    } else {
        // llega cerca y se vuelve a ir: no se queda
        const ida = Math.min(1, t * 1.7), vuelta = Math.max(0, t * 1.7 - 1) / 0.7;
        const xi = x0 + (dest[0] - x0) * suave(ida) * 0.8, yi = y0 + (dest[1] - y0) * suave(ida) * 0.8;
        const x = Math.min(xi + vuelta * 40, P.x + P.w - 50), y = Math.max(yi - vuelta * 30, P.yCab + 52);
        electron(x, y, 7.5, { op: anim ? 1 - vuelta * 0.6 : 0.4 });
        if (!anim) T(x, y - 16, 'no se queda', { fs: 13, w: 700, a: 'middle', c: CO.ZEF, sys: true, borde: '#0b2236', bw: 4 });
    }
}
// Interior ampliado (electrón cercano al núcleo)
function dibujarZoom(P, e, o) {
    const cx = P.cx, cy = P.cy, nSel = +o.selSb[0];
    const nShow = Math.min(e.nm, nSel + 1), rTop = e.r[nShow] || e.rExt;
    const sc = P.Rlim / rTop, m = LAY.movil;
    foco(cx, cy, P.Rlim + 34);
    for (let n = nShow; n >= 1; n--) corona(cx, cy, e.r[n] * sc, NIV[n], n === nSel ? 1.2 : 0.8);
    const pn = porNivel(e.c), pos = [];
    const t = S.anim && S.anim.tipo === 'arrancar' && S.anim.interior ? suave(animT()) : (S.arrancado ? 1 : 0);
    for (let n = 1; n <= nShow; n++) {
        const Rn = e.r[n] * sc, cnt = n === nSel ? (e.c[o.selSb] || 0) + (lista(e.c).filter(([sb]) => +sb[0] === n && sb !== o.selSb).reduce((a, [, kk]) => a + kk, 0)) : pn[n];
        const a0 = -Math.PI * 0.62;
        for (let i = 0; i < cnt; i++) {
            const a = a0 + i * 2 * Math.PI / cnt, x = cx + Rn * Math.cos(a), y = cy + Rn * Math.sin(a);
            const elegido = n === nSel && i === 0;
            if (elegido && t > 0) {
                const d = t * P.Rlim * 1.4, x2 = x + d * Math.cos(a), y2 = y + d * Math.sin(a);
                if (t < 1) { forma(`M${x} ${y}L${x2} ${y2}`, { s: CO.cyan, sw: 2, so: 0.6, dash: [2, 5] }); electron(x2, y2, 7, { sel: true, op: 1 - t * 0.7 }); }
                electron(x, y, 7, { hueco: true });
                continue;
            }
            electron(x, y, 7, { sel: elegido });
            if (elegido) pos.push([x, y]);
        }
    }
    nucleo(cx, cy, e.Z, 8, true);
    const r1 = e.r[nSel];
    etiqueta(cx + (m ? 0 : 56), cy - (m ? 92 : 70), o.selSb + ': a unos ' + nf(Math.max(1, Math.round(r1))) + ' pm', CO.cyan, 'middle', m ? 12 : 15);
    if (nShow > nSel) cotaRadio(cx, cy, e.r[nShow] * sc, Math.PI * 0.755, nf(Math.round(e.r[nShow])) + ' pm', '#dcebf6', m ? 12.5 : 15);
    const pm = reglaPm(sc, m ? 70 : 84);
    regla(P.x + (m ? 12 : 24), P.yRegla, sc, pm, OSC() ? '#cfe3f3' : '#e8f3fb');
    // ventana de ampliación desde el átomo entero
    const PA = panelesAtomo()[0];
    circ_(PA.cx, PA.cy, 22, { s: CO.cyan, sw: 2, dash: [4, 3] });
    forma(`M${PA.cx + 16} ${PA.cy - 16}L${P.x + 6} ${P.cy - P.Rlim + 4}M${PA.cx + 16} ${PA.cy + 16}L${P.x + 6} ${P.cy + P.Rlim - 4}`, { s: CO.cyan, sw: 1.2, op: 0.45 });
    // cuántas veces se amplía
    const scA = escalaAtomos({ izq: { e, o: {} } }), vz = Math.round(sc / scA);
    if (!m) etiqueta(P.x + 282, P.yCab - 4, vz + ' veces', '#9fd6ff', 'end', 15);
    return { pos, cx, cy };
}

// ═════════ LA CUENTA DE LA CARGA ═════════
// Fila de arriba: un bloque por protón. Abajo: lo que apantalla cada electrón (ancho = su
// aportación de Slater), con el color de su nivel; los del mismo nivel, rayados. Lo que queda es Z_ef.
function cuentasDe(comp) {
    const r = [];
    const it = (x) => { if (!x) return null; const e = x.e; let sb = e.sale;
        if (x.o.zoom) sb = x.o.selSb;
        if (S.modo === 'ae' && x.o.llega) { const cA = cfgDe(e.Z, -1); return { Z: e.Z, c: cA, sb: x.o.llega }; }
        if (S.modo === 'ion' && e.q < 0) sb = subSale(e.c);
        return { Z: e.Z, c: e.c, sb }; };
    r.push(it(comp.izq)); r.push(it(comp.der));
    return r;
}
function dibujarCuentas(comp) {
    const cs = cuentasDe(comp), m = LAY.movil, r = LAY.at;
    const Zmax = Math.max(...cs.filter(Boolean).map(c => c.Z));
    clave(r.x + 18, r.y + (m ? 352 : 357), m);
    if (!m) {
        const u = 262 / Zmax;
        cs.forEach((c, i) => { if (c) cuenta(r.x + i * 300 + 18, r.y + 366, u, c, null); });
    } else {
        const u = 296 / Zmax;
        cs.forEach((c, i) => { if (c) cuenta(r.x + 16, r.y + 404 + i * 86, u, c, (i === 0 ? comp.izq.cab.sym : comp.der.cab.sym) + ' · electrón ' + c.sb); });
    }
}
// Tres maneras de tapar (reglas de Slater): la clave, una sola vez para los dos átomos
const TAPA = {
    dentro: { col: '#a9c1d6', txt: '1: más dentro' },
    debajo: { col: '#ffd166', txt: '0,85: nivel n − 1' },
    mismo: { col: '#7fd6ff', txt: '0,35: su nivel n' },
};
function muestraTapa(x, y, w, h, tipo) {
    const t = TAPA[tipo];
    if (tipo === 'mismo') {
        rect_(x, y, w, h, 3, { f: OSC() ? '#0e2b45' : '#d8e6f2', s: t.col, sw: 1.8 });
        recortar(R(x, y, w, h, 3), () => { for (let s = -h; s < w + h; s += 6) forma(`M${x + s} ${y + h}L${x + s + h} ${y}`, { s: t.col, sw: 2.2, so: 0.9 }); });
    } else rect_(x, y, w, h, 3, { f: t.col, s: INK, sw: 1.4 });
}
function clave(x, y, m) {
    const k = K(), fs = m ? 12 : 15;
    let xx = x;
    T(xx, y, 'Cada e⁻ tapa', { fs, w: 700, c: k.txt, sys: true });
    xx += ancho('Cada e⁻ tapa', fs, 700, true) + (m ? 8 : 12);
    ['dentro', 'debajo', 'mismo'].forEach((tp, i) => {
        if (m && i === 1) { xx = x; y += 18; }
        muestraTapa(xx, y - (m ? 10 : 12), m ? 16 : 20, m ? 11 : 14, tp);
        xx += (m ? 20 : 26);
        T(xx, y, TAPA[tp].txt, { fs, w: 600, c: k.mut, sys: true });
        xx += ancho(TAPA[tp].txt, fs, 600, true) + (m ? 12 : 16);
    });
}
// La cuenta de un átomo: barra de protones; debajo, lo que tapan los electrones agrupado en
// las tres clases, cada grupo con su cuenta («8 · 0,85»), y el hueco que queda: Z_ef
function cuenta(x, y, u, c, etq) {
    const k = K(), { partes, S: Sl, zef } = slater(c.Z, c.c, c.sb), m = LAY.movil, h = m ? 16 : 18, fs = m ? 12 : 15;
    if (etq) { T(x, y - 8, etq, { fs: m ? 12.5 : 15, w: 700, c: k.txt }); }
    // protones
    const wP = c.Z * u, colZ = OSC() ? CO.ZEF : '#b4472f';
    rect_(x, y, wP, h, 4, { f: CO.NUC, s: INK, sw: 1.4 });
    const tP = c.Z + (c.Z === 1 ? ' protón' : ' protones');
    const anP = ancho(tP, fs, 700, true);
    if (anP + 12 < wP) T(x + 7, y + h - (m ? 3.5 : 4), tP, { fs, w: 700, c: '#4a130b', sys: true });
    else T(x + wP + 6, y + h - (m ? 3.5 : 4), tP, { fs, w: 700, c: k.nuc, sys: true });
    // grupos que tapan
    const tipoDe = (p) => p.tipo === 'mismo' ? 'mismo' : p.k === 0.85 ? 'debajo' : 'dentro';
    const grupos = [];
    ['dentro', 'debajo', 'mismo'].forEach(tp => {
        const ps = partes.filter(p => tipoDe(p) === tp); if (!ps.length) return;
        const n = ps.reduce((a, p) => a + p.cnt, 0), kk = ps[0].k;
        grupos.push({ tp, n, k: kk, v: n * kk });
    });
    const y2 = y + h + 5;
    let xx = x;
    const rot = [];
    grupos.forEach(g => {
        const w = Math.max(2, g.v * u);
        muestraTapa(xx + 0.5, y2, w - 1, h, g.tp);
        rot.push({ cx: xx + w / 2, t: g.n + ' · ' + nz(g.k), col: OSC() ? TAPA[g.tp].col : k.txt, tp: g.tp });
        xx += w;
    });
    const xe = x + wP;
    if (xe - xx > 2) rect_(xx + 1, y2, xe - xx - 2, h, 4, { f: rgba(CO.ZEF, 0.16), s: colZ, sw: 2, dash: [4, 3] });
    // rótulos debajo, sin pisarse
    const yR = y2 + h + (m ? 15 : 18);
    rot.push({ cx: (xx + xe) / 2, zef: true });
    let fin = x - 4;
    rot.forEach(q => {
        const w = q.zef ? ancho('Zef = ' + nz(zef), fs, 700, true) : ancho(q.t, fs, 700, true);
        let x0 = Math.max(q.cx - w / 2, fin + 8);
        if (q.zef) x0 = Math.min(Math.max(x0, q.cx - w / 2), x + (m ? 338 : 274) - w);
        if (q.zef) Zef(x0, yR, ' = ' + nz(zef), { fs, w: 700, c: colZ });
        else T(x0, yR, q.t, { fs, w: 700, c: q.col, sys: true });
        fin = x0 + w;
    });
}

// ═════════ TARJETA CENTRAL ═════════
function dibujarCentral(comp) {
    const r = LAY.mid, k = K();
    tarjetaE(r);
    const tit = (t, s, s2) => {
        T(r.x + 18, r.y + 32, t, { fs: 18, w: 700, c: k.txt });
        if (s) T(r.x + 18, r.y + 52, s, { fs: 15, c: k.mut, sys: true });
        if (s2) T(r.x + 18 + ancho(s, 15, 500, true) + 10, r.y + 52, s2, { fs: 15, w: 700, c: OSC() ? '#ff8a7a' : '#b4472f', sys: true });
    };
    const m = S.modo;
    if (m === 'radio') { tit('Tamaño comparado', 'a escala · contornos superpuestos'); cardTamano(comp); }
    else if (m === 'ion') {
        if (ionDe(S.A) != null && serieDe(S.A) && S.cmpIon !== 'atomo') { tit('Serie isoelectrónica', 'todos con ' + totalE(cfgDe(S.A, ionDe(S.A))) + ' e⁻, como ' + elN(totalE(cfgDe(S.A, ionDe(S.A))))); cardSerie(); }
        else { tit('Del átomo a su ion', 'a escala · contornos superpuestos'); cardAtomoIon(); }
    }
    else if (m === 'ei') {
        if (S.sel) { tit('Energía para arrancarlo', 'kJ/mol', 'escala comprimida'); cardInterior(); }
        else if (S.q > 0) { tit('Energías sucesivas', 'kJ/mol', 'escala comprimida'); cardSucesivas(); }
        else { tit('Energía para arrancarlo', 'medida · kJ/mol'); cardEscaleraEI(); }
    }
    else if (m === 'ae') { tit('Energía que se libera', 'medida · kJ/mol'); cardEscaleraAE(comp); }
    else { const b = elegidoB(); tit('El par del enlace', SIM[S.A - 1] + '–' + SIM[(b ? b.Z : S.A) - 1] + ' · a escala (radio covalente)'); cardEnlace(); }
}
// Contornos superpuestos a la misma escala y sus lecturas
function contornos(lista, cy, Rmax) {
    const r = LAY.mid, cx = r.x + r.w / 2, maxR = Math.max(...lista.map(x => x.r)), sc = Rmax / maxR;
    foco(cx, cy, Rmax + 20);
    lista.slice().sort((a, b) => b.r - a.r).forEach(x => {
        const R = x.r * sc;
        circ_(cx, cy, R, { f: rgba(x.niv, x.dash ? 0.06 : 0.13), s: x.col, sw: x.dash ? 2.4 : 3, dash: x.dash ? [7, 5] : null });
    });
    lista.forEach((x, i) => {
        const R = x.r * sc, ang = (i ? 1 : -1) * Math.PI * 0.18, x2 = cx + R * Math.cos(ang), y2 = cy + R * Math.sin(ang);
        forma(`M${cx} ${cy}L${x2} ${y2}`, { s: x.col, sw: 2, dash: [1, 4], lc: 'round' });
        circ_(x2, y2, 3.5, { f: x.col });
    });
    circ_(cx, cy, 5, { f: radial(cx - 2, cy - 2, 7, [[0, '#ffe0d8'], [0.45, CO.NUC], [1, '#b8443a']]), s: INK, sw: 1.5 });
}
function lecturas(a, b) {
    const r = LAY.mid, y = r.y + (LAY.movil ? 330 : 346), w = LAY.movil ? 150 : 118;
    cabezaLectura(r.x + 18, y, a.v, a.ud, a.col, w);
    if (b) cabezaLectura(r.x + r.w - 18 - w, y, b.v, b.ud, b.col, w);
}
function cardTamano(comp) {
    const r = LAY.mid, A = comp.izq.e, B = comp.der && comp.der.e, m = LAY.movil;
    ventana(r.x + 12, r.y + 64, r.w - 24, m ? 252 : 270);
    const L = [{ r: A.rExt, col: CO.cyan, niv: NIV[A.nm] }];
    if (B) L.push({ r: B.rExt, col: CO.B, niv: NIV[B.nm], dash: true });
    contornos(L, r.y + (m ? 192 : 200), m ? 112 : 128);
    lecturas({ v: nf(A.rExt), ud: SIM[A.Z - 1] + ' · pm', col: CO.cyan }, B ? { v: nf(B.rExt), ud: SIM[B.Z - 1] + ' · pm · ' + pct(A.rExt, B.rExt), col: CO.B } : null);
}
function cardAtomoIon() {
    const r = LAY.mid, q = ionDe(S.A), m = LAY.movil;
    ventana(r.x + 12, r.y + 64, r.w - 24, m ? 252 : 270);
    const at = especie(S.A, 0, 'cov');
    if (q == null) {
        contornos([{ r: at.rExt, col: CO.B, niv: NIV[at.nm], dash: true }], r.y + (m ? 192 : 200), m ? 100 : 110);
        lecturas({ v: nf(at.rExt), ud: SIM[S.A - 1] + ' · pm · covalente', col: CO.B });
        return;
    }
    const io = especie(S.A, q);
    contornos([{ r: io.rExt, col: CO.cyan, niv: NIV[io.nm] }, { r: at.rExt, col: CO.B, niv: NIV[at.nm], dash: true }], r.y + (m ? 192 : 200), m ? 112 : 128);
    lecturas({ v: nf(io.rExt, io.rExt % 1 ? 1 : 0), ud: simIon(S.A, q) + ' · pm', col: CO.cyan }, { v: nf(at.rExt), ud: SIM[S.A - 1] + ' · pm · covalente', col: CO.B });
}
// Serie isoelectrónica en columna, a escala
function cardSerie() {
    const r = LAY.mid, s = serieDe(S.A), B = ionB(), k = K(), m = LAY.movil;
    ventana(r.x + 12, r.y + 64, r.w - 24, r.h - 78);
    const n = s.serie.length, rmax = Math.max(...s.serie.map(x => x[2]));
    const disp = r.h - 92, alto = (sc_) => s.serie.reduce((a, x) => a + Math.max(2 * x[2] * sc_, 40) + 6, -6);
    let sc = m ? 0.3 : 0.31; while (alto(sc) > disp && sc > 0.05) sc -= 0.005;
    let y = r.y + 74 + Math.max(0, (disp - alto(sc)) / 2); const x = r.x + 30 + rmax * sc;
    s.serie.forEach(([Z, q, rr]) => {
        const R = rr * sc, h = Math.max(2 * R, 40); y += h / 2;
        circ_(x, y, R, { f: radial(x - R * 0.2, y - R * 0.3, R * 1.4, [[0, 'rgba(255,255,255,.35)'], [0.6, rgba(NIV[nMax(cfgDe(Z, q))], 0.30)], [1, rgba(NIV[nMax(cfgDe(Z, q))], 0.12)]]), s: NIV[nMax(cfgDe(Z, q))], sw: 1.6 });
        circ_(x, y, 3.2, { f: CO.NUC, s: INK, sw: 1 });
        if (Z === S.A) circ_(x, y, R + 5, { s: CO.cyan, sw: 2.6 });
        if (B && Z === B.Z) circ_(x, y, R + 5, { s: CO.B, sw: 2.2, dash: [5, 4] });
        const col = Z === S.A ? CO.cyan : (B && Z === B.Z) ? CO.B : '#eef7ff';
        const tx = r.x + 30 + rmax * sc * 2 + 20, lab = simIon(Z, q);
        T(tx, y - 2, lab, { fs: m ? 17 : 19, w: 700, c: col });
        T(tx + ancho(lab, m ? 17 : 19) + 8, y - 2, nf(rr, rr % 1 ? 1 : 0) + ' pm', { fs: m ? 15 : 16, w: 700, c: col });
        T(tx, y + 17, Z + ' protones', { fs: 15, c: '#b5d3ec', sys: true });
        y += h / 2 + 6;
    });
}
// Escalera de la primera energía de ionización (lineal), con A y B
function cardEscaleraEI() {
    const r = LAY.mid, b = elegidoB(), A = S.A, Bz = b ? b.Z : null, m = LAY.movil;
    ventana(r.x + 10, r.y + 60, r.w - 20, r.h - 70);
    franjaLibre(r.x + 14, r.y + 64, r.w - 28);
    const vals = [EI[A - 1]].concat(Bz ? [EI[Bz - 1]] : []), mx = [500, 1000, 1500, 2000, 2500, 3000].find(v => v >= Math.max(...vals) * 1.08) || 3000;
    const yTop = r.y + 112, yBot = r.y + (m ? 280 : 302), Y = (E) => yTop + E / mx * (yBot - yTop);
    const xEje = r.x + 56, xa = r.x + (Bz ? 128 : 170), xb = r.x + 226;
    forma(`M${xEje} ${r.y + 100}V${yBot}`, { s: '#8fb3d1', sw: 2 });
    const paso = mx <= 1000 ? 250 : 500;
    for (let v = 0; v <= mx; v += paso) { forma(`M${xEje - 5} ${Y(v)}H${xEje + 3}`, { s: '#8fb3d1', sw: 2 }); T(xEje - 9, Y(v) + 5, nf(v), { fs: 15, a: 'end', c: '#b5d3ec', sys: true }); }
    const t = S.anim && S.anim.tipo === 'arrancar' ? suave(animT()) : 0;
    const shelf = (x, Z, col, sel) => {
        const c = cfgDe(Z, 0), sb = subSale(c), E = EI[Z - 1], y = Y(E);
        estante(x - 38, y, 76, sb, c[sb], CAP[sb[1]], { sel });
        if (sel && t > 0) { const ye = y - 1 - t * (y - (r.y + 82)); electron(x, ye, 6, { sel: true, op: 1 - Math.max(0, (t - 0.8) / 0.2) }); }
        flecha(x, y - 16, x, r.y + 100, col, 3.4, 12, true);
        etiqueta(x, (y - 16 + r.y + 100) / 2 + 8, nf(Math.round(E)), col, 'middle', 16);
        T(x, yBot + 30, SIM[Z - 1], { fs: 20, w: 700, a: 'middle', c: col });
        nivelBtn(x - 42, y - 18, 84, 34, sb, Z === A);
    };
    nivelesVisibles = [];
    shelf(xa, A, CO.cyan, true);
    if (Bz) shelf(xb, Bz, CO.B, false);
    // niveles interiores, fuera de escala
    const yz = r.y + (m ? 318 : 344);
    let zz = ''; for (let i = 0; i < 22; i++) zz += `l12 ${i % 2 ? 6 : -6} `;
    forma(`M${r.x + 16} ${yz}${zz}`, { s: '#5f86a8', sw: 1.6 });
    const intA = nivelesEnergia(A).slice(1, 3), intB = Bz ? nivelesEnergia(Bz).slice(1, 3) : [];
    if (!intA.length) { T(r.x + 20, yz + 26, 'interiores: solo hasta el kriptón (Z = 36)', { fs: 15, c: '#b5d3ec', sys: true }); return; }
    T(r.x + 20, yz + 26, 'más abajo, niveles interiores ↓', { fs: 15, w: 600, c: '#b5d3ec', sys: true });
    intA.forEach((nv, i) => {
        const yy = yz + 52 + i * 22;
        T(r.x + 40, yy, nv.sb, { fs: 15, w: 700, c: NIV[+nv.sb[0]], a: 'end' });
        T(xa, yy, redE(nv.E), { fs: 15, a: 'middle', c: '#dcebf6', sys: true });
        const b2 = intB.find(x => x.sb === nv.sb); if (b2) T(xb, yy, redE(b2.E), { fs: 15, a: 'middle', c: '#dcebf6', sys: true });
        nivelBtn(r.x + 14, yy - 17, Bz ? 150 : r.w - 28, 22, nv.sb, true);
    });
}
// Escalera comprimida de todos los subniveles del átomo (electrón interior)
function cardInterior() {
    const r = LAY.mid, A = S.A, nv = nivelesEnergia(A), m = LAY.movil;
    ventana(r.x + 10, r.y + 60, r.w - 20, r.h - 70);
    franjaLibre(r.x + 14, r.y + 64, r.w - 28);
    const Emin = 100, Emax = Math.max(...nv.map(x => x.E)) * 1.9;
    const yTop = r.y + 112, yBot = r.y + r.h - 36, Y = (E) => yTop + (Math.log10(Math.max(E, Emin)) - Math.log10(Emin)) / (Math.log10(Emax) - Math.log10(Emin)) * (yBot - yTop);
    const xEje = r.x + 82, xa = r.x + 150;
    forma(`M${xEje} ${r.y + 100}V${yBot}`, { s: '#8fb3d1', sw: 2 });
    [100, 1000, 10000, 100000, 1000000].filter(v => v <= Emax).forEach(v => { forma(`M${xEje - 5} ${Y(v)}H${xEje + 3}`, { s: '#8fb3d1', sw: 2 }); T(xEje - 9, Y(v) + 5, nf(v), { fs: 15, a: 'end', c: '#b5d3ec', sys: true }); });
    nivelesVisibles = [];
    const c = cfgDe(A, 0), t = S.anim && S.anim.tipo === 'arrancar' ? suave(animT()) : (S.arrancado ? 1 : 0);
    let ySel = null, ySale = null;
    nv.forEach((x) => {
        const y = Y(x.E), sel = x.sb === S.sel;
        estante(xa - 34, y, 68, x.sb, c[x.sb] - (sel && t >= 1 ? 1 : 0), CAP[x.sb[1]], { sel });
        nivelBtn(xa - 70, y - 17, 140, 32, x.sb, true);
        if (sel) ySel = y; if (x.fuente === 'nist') ySale = y;
    });
    if (ySel != null) {
        const xf = xa + 82;
        flecha(xf, ySel, xf, r.y + 100, CO.cyan, 3.4, 12, true);
        const el = nv.find(x => x.sb === S.sel);
        etiqueta(xf, Math.min(ySel - 40, (ySel + r.y + 100) / 2 + 40), redE(el.E), CO.cyan, 'middle', 16);
        if (t > 0 && t < 1) electron(xa, ySel - t * (ySel - (r.y + 82)), 6, { sel: true });
    }
    if (ySale != null) {
        forma(`M${xa + 48} ${ySale}V${r.y + 102}`, { s: CO.B, sw: 2, dash: [4, 4] });
        T(xa, ySale - 20, nf(Math.round(EI[A - 1])), { fs: 16, w: 700, c: CO.B, a: 'middle' });
    }
}
// Energías sucesivas: una barra por electrón arrancado (escala comprimida)
function cardSucesivas() {
    const r = LAY.mid, A = S.A, E = EIS[A] || [EI[A - 1]], q = S.q, m = LAY.movil;
    ventana(r.x + 10, r.y + 60, r.w - 20, r.h - 70);
    const n = Math.min(E.length, Math.max(q + 1, 3)), orden = ordenSalida(A, n);
    const x0 = r.x + 70, x1 = r.x + r.w - 20, yB = r.y + r.h - 60, yT = r.y + 84;
    const Emin = 100, Emax = Math.max(...E.slice(0, n)) * 1.6;
    const Y = (v) => yB - (Math.log10(v) - Math.log10(Emin)) / (Math.log10(Emax) - Math.log10(Emin)) * (yB - yT);
    forma(`M${x0} ${yT}V${yB}H${x1}`, { s: '#8fb3d1', sw: 2 });
    [100, 1000, 10000, 100000].filter(v => v <= Emax).forEach(v => { forma(`M${x0 - 5} ${Y(v)}H${x0 + 3}`, { s: '#8fb3d1', sw: 2 }); T(x0 - 9, Y(v) + 5, nf(v), { fs: 15, a: 'end', c: '#b5d3ec', sys: true }); });
    const bw = Math.min(34, (x1 - x0 - 10) / n - 6);
    for (let i = 0; i < n; i++) {
        const x = x0 + 10 + i * (bw + 6), y = Y(E[i]), sb = orden[i], col = NIV[+sb[0]], hecho = i < q, sig = i === q;
        if (i > q) continue;
        rect_(x + 2, y + 3, bw, yB - y, 5, { f: INK, op: 0.4 });
        rect_(x, y, bw, yB - y, 5, { f: hecho ? rgba(col, 0.85) : rgba(col, 0.25), s: sig ? CO.cyan : INK, sw: sig ? 2.6 : 1.6, dash: sig ? [5, 3] : null });
        T(x + bw / 2, yB + 20, (i + 1) + '.º', { fs: 15, a: 'middle', c: sig ? CO.cyan : '#b5d3ec', sys: true });
        T(x + bw / 2, yB + 38, sb, { fs: 15, w: 700, a: 'middle', c: col });
        if (i > 0 && esSalto(A, i)) etiqueta(x + bw / 2, y - 20, '¡salto!', CO.EXC, 'middle', 14);
        else if (sig || i === 0) T(x + bw / 2, y - 8, redE(E[i]), { fs: 14, w: 700, a: 'middle', c: sig ? CO.cyan : '#dcebf6', fija: m });
    }
    if (q >= E.length) T(r.x + r.w / 2, r.y + 100, 'no hay más datos medidos', { fs: 15, a: 'middle', c: '#b5d3ec', sys: true });
}
// Escalera de la afinidad: el electrón cae desde E = 0 al hueco; lo que cae es lo que se libera
function cardEscaleraAE(comp) {
    const r = LAY.mid, b = elegidoB(), A = S.A, Bz = b ? b.Z : null, m = LAY.movil;
    ventana(r.x + 10, r.y + 60, r.w - 20, r.h - 70);
    franjaLibre(r.x + 14, r.y + 64, r.w - 28, AE[A - 1] == null || (Bz && AE[Bz - 1] == null));
    const vals = [AE[A - 1] || 0].concat(Bz ? [AE[Bz - 1] || 0] : []), mx = [100, 200, 300, 400].find(v => v >= Math.max(...vals) * 1.1) || 400;
    const yTop = r.y + 112, yBot = r.y + (m ? 290 : 302), Y = (E) => yTop + E / mx * (yBot - yTop);
    const xEje = r.x + 56, xa = r.x + (Bz ? 128 : 170), xb = r.x + 226;
    forma(`M${xEje} ${r.y + 100}V${yBot}`, { s: '#8fb3d1', sw: 2 });
    const paso = mx / 4;
    for (let v = 0; v <= mx; v += paso) { forma(`M${xEje - 5} ${Y(v)}H${xEje + 3}`, { s: '#8fb3d1', sw: 2 }); T(xEje - 9, Y(v) + 5, nf(v), { fs: 15, a: 'end', c: '#b5d3ec', sys: true }); }
    const t = S.anim && S.anim.tipo === 'anadir' ? suave(animT()) : (S.anadido ? 1 : 0);
    const col = (Z, colr) => {
        const x = Z === A ? xa : xb, o = opcionesAE(Z), c = cfgDe(Z, 0), ae = AE[Z - 1];
        if (ae != null) {
            const y = Y(ae), lleno = t >= 1;
            estante(x - 38, y, 76, o.llega, (c[o.llega] || 0) + (lleno ? 1 : 0), CAP[o.llega[1]], { sel: Z === A });
            flecha(x, r.y + 100, x, y - 18, colr, 3.4, 12, true);
            etiqueta(x, (r.y + 100 + y - 18) / 2 - 6, nf(ae, ae < 10 ? 1 : 0), colr, 'middle', 16);
            if (t > 0 && t < 1) electron(x, r.y + 82 + t * (y - 1 - (r.y + 82)), 6, { sel: true });
            if (t === 0) electron(x + 26, r.y + 81, 6, {});
        } else {
            // el hueco queda por encima de E = 0: no cae
            rect_(x - 34, r.y + 70, 68, 22, 8, { s: NIV[+o.llega[0]], sw: 2, dash: [5, 4] });
            T(x - 40, r.y + 86, o.llega, { fs: 16, w: 700, c: NIV[+o.llega[0]], a: 'end', borde: CO.card, bw: 4 });
            const bob = S.anim && S.anim.tipo === 'anadir' ? Math.sin(t * Math.PI * 3) * 6 : 0;
            electron(x, r.y + 81 + bob - (t >= 1 ? 0 : 0), 7, { op: t >= 1 ? 0.5 : 1 });
            const ls = ['el ' + o.llega + ' queda', 'por encima', 'de E = 0:'];
            ls.forEach((l, i) => T(x, r.y + 134 + i * 20, l, { fs: 15, w: 600, a: 'middle', c: '#dcebf6', sys: true }));
            T(x, r.y + 198, 'no cae', { fs: 16, w: 700, a: 'middle', c: CO.ZEF, sys: true });
        }
        T(x, yBot + 30, SIM[Z - 1], { fs: 20, w: 700, a: 'middle', c: colr });
    };
    col(A, CO.cyan);
    if (Bz) col(Bz, CO.B);
    const ref = AE[A - 1] != null ? A : (Bz && AE[Bz - 1] != null ? Bz : null);
    T(r.x + 20, r.y + r.h - (m ? 44 : 58), 'se libera lo que el electrón «cae»', { fs: 15, c: '#b5d3ec', sys: true });
    if (ref) T(r.x + 20, r.y + r.h - (m ? 22 : 36), 'en tablas: ΔH = −' + nf(AE[ref - 1], AE[ref - 1] < 10 ? 1 : 0) + ' kJ/mol (' + SIM[ref - 1] + ')', { fs: 15, c: '#b5d3ec', sys: true });
}
// El par del enlace A–B a escala (radio covalente) y la escala de Pauling
function cardEnlace() {
    const r = LAY.mid, b = elegidoB(), ZA = S.A, ZB = b ? b.Z : S.A, m = LAY.movil;
    ventana(r.x + 10, r.y + 60, r.w - 20, r.h - 70);
    const enA = EN[ZA - 1], enB = EN[ZB - 1], cA = COV[ZA - 1], cB = COV[ZB - 1];
    const y = r.y + (m ? 186 : 196), disp = r.w - 60, sc = Math.min(0.75, disp / (2 * cA + 2 * cB) * 0.98);
    const rA = cA * sc, rB = cB * sc, d = (cA + cB) * sc, xA = r.x + 30 + rA + (disp - 2 * (rA + rB) * 1.0) / 2, xB = xA + d;
    [[xA, rA, ZA, '#ffd166'], [xB, rB, ZB, '#3ddc97']].forEach(([x, rr, Z, c0]) => {
        const col = NIV[nMax(cfgDe(Z, 0))] || c0;
        circ_(x, y, rr, { f: radial(x - rr * 0.2, y - rr * 0.3, rr * 1.4, [[0, 'rgba(255,255,255,.32)'], [0.6, rgba(col, 0.30)], [1, rgba(col, 0.10)]]), s: col, sw: 2 });
        circ_(x, y, 6, { f: radial(x - 2, y - 2, 8, [[0, '#ffe0d8'], [0.45, CO.NUC], [1, '#b8443a']]), s: INK, sw: 1.5 });
    });
    T(xA, y + rA + 26, SIM[ZA - 1], { fs: 20, w: 700, a: 'middle', c: CO.cyan });
    if (ZB !== ZA) T(xB, y + rB + 26, SIM[ZB - 1], { fs: 20, w: 700, a: 'middle', c: CO.B });
    const sinVal = enA == null || enB == null;
    if (sinVal) {
        const zz = enA == null ? ZA : ZB;
        T(r.x + r.w / 2, r.y + 92, nombre(zz) + ': sin valor', { fs: 16, w: 700, a: 'middle', c: CO.ZEF, sys: true });
        T(r.x + r.w / 2, r.y + 112, 'casi no forma enlaces', { fs: 15, a: 'middle', c: '#b5d3ec', sys: true });
    } else {
        const dEN = enA - enB, xm = (xA + rA + xB - rB) / 2 - Math.sign(dEN) * Math.min(1, Math.abs(dEN) / 2.5) * Math.min(30, d * 0.3);
        forma(E(xm, y, 22, 15), { f: rgba(CO.E, 0.25), s: CO.E, sw: 1.6 });
        electron(xm - 7, y, 5.5); electron(xm + 7, y, 5.5);
        if (Math.abs(dEN) >= 0.05) {
            etiqueta(dEN > 0 ? xA : xB, y - (dEN > 0 ? rA : rB) - 18, 'δ−', CO.E, 'middle', 17);
            etiqueta(dEN > 0 ? xB : xA, y - (dEN > 0 ? rB : rA) - 18, 'δ+', CO.NUC, 'middle', 17);
        }
    }
    // escala de Pauling
    const x0 = r.x + 24, x1 = r.x + r.w - 24, yb = r.y + (m ? 318 : 338), X = (v) => x0 + (v - 0.7) / (4.0 - 0.7) * (x1 - x0);
    for (let i = 0; i < 60; i++) rect_(x0 + i * (x1 - x0) / 60, yb, (x1 - x0) / 60 + 0.5, 12, 0, { f: colorValor(i / 59) });
    rect_(x0, yb, x1 - x0, 12, 0, { s: INK, sw: 1.2 });
    T(x0, yb + 32, '0,7', { fs: 15, c: '#b5d3ec', sys: true }); T(x1, yb + 32, '4,0', { fs: 15, c: '#b5d3ec', a: 'end', sys: true }); T((x0 + x1) / 2, yb + 32, 'Pauling', { fs: 15, c: '#b5d3ec', a: 'middle', sys: true });
    [[enA, CO.cyan, 0, 'A'], [ZB !== ZA ? enB : null, CO.B, 1, 'B']].forEach(([v, col, dash]) => {
        if (v == null) return;
        forma(`M${X(v)} ${yb - 9}V${yb + 21}`, { s: col, sw: 3, dash: dash ? [4, 3] : null });
        const dx = enB != null && enA != null && Math.abs(X(enA) - X(enB)) < 40 ? (dash ? 18 : -18) : 0;
        T(X(v) + dx, yb - 14, nf(v, 2), { fs: 16, w: 700, a: 'middle', c: col });
    });
    if (!sinVal) {
        const dd = Math.abs(enA - enB), tipo = dd < 0.05 ? 'apolar: el par queda en medio' : dd < 0.4 ? 'covalente casi apolar' : dd < 1.7 ? 'covalente polar' : 'muy polar (iónico)';
        T(r.x + 18, r.y + r.h - 18, ZA === ZB ? SIM[ZA - 1] + '–' + SIM[ZA - 1] + ': ' + tipo : 'diferencia ' + nf(dd, 2) + ': ' + tipo, { fs: 15, w: 600, c: '#eef7ff', sys: true });
    }
}

// ═════════ BOTONES DE NIVEL SOBRE LA ESCALERA (Ionización) ═════════
let nivelesVisibles = [], firmaNiveles = '';
function nivelBtn(x, y, w, h, sb, activo) { if (S.modo === 'ei' && S.A && activo) nivelesVisibles.push({ x, y, w, h, sb }); }
function colocarNiveles() {
    const cont = $('niveles'); if (!cont) return;
    const lista_ = S.modo === 'ei' && S.q === 0 && !S.anim ? nivelesVisibles : [];
    const firma = JSON.stringify(lista_) + CV_W + CV_H;
    if (firma === firmaNiveles) return;
    firmaNiveles = firma;
    cont.innerHTML = '';
    colocarSobreLienzo(cont, { x: 0, y: 0, w: CV_W }, CV_W, CV_H);
    cont.style.height = '100%';
    const ext = subSale(cfgDe(S.A, 0));
    lista_.forEach(n => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'nivel-btn';
        const interior = n.sb !== ext;
        b.setAttribute('aria-label', 'Elegir un electrón ' + n.sb + ' ' + delN(S.A) + (interior ? ' (interior)' : ' (el más externo)'));
        b.setAttribute('aria-pressed', String((S.sel || ext) === n.sb));
        Object.assign(b.style, { left: (100 * n.x / CV_W) + '%', top: (100 * n.y / CV_H) + '%', width: (100 * n.w / CV_W) + '%', height: (100 * n.h / CV_H) + '%' });
        b.addEventListener('click', () => elegirNivel(n.sb));
        cont.appendChild(b);
    });
}
function elegirNivel(sb) {
    if (S.anim) return;
    const ext = subSale(cfgDe(S.A, 0));
    S.sel = sb === ext ? null : sb; S.arrancado = false; S.sello = null; S.q = 0;
    actualizarUI();
}

// ═════════ PANEL DE ESTADO ═════════
function filaZ(c) { return c; }
function estado() {
    const m = S.modo, A = S.A, b = elegidoB();
    const est = (tag, col, msg, cols, filas) => ({ tag, col, msg, cols, filas });
    const AZ = '#9ec9ff', AMB = CO.EXC, MOR = '#c7a6ff', CAM = CO.cam;
    const datos = (Z, q = 0, tipo = 'atomico') => { const e = especie(Z, q, tipo), sb = e.sale, s = slater(Z, e.c, sb); return { e, sb, S: s.S, zef: s.zef, n: e.nm }; };
    if (m === 'radio') {
        const a = datos(A);
        if (!b) return est('ELECTRÓN MÁS EXTERNO', AZ, `El electrón más externo ${delN(A)} está en el nivel ${a.n} (${a.sb}). De sus ${A} protones, los electrones de dentro tapan ${nz(a.S)}: siente una carga de ${nz(a.zef)} y la nube llega a ${nf(RADIO[A - 1])} pm.`, [SIM[A - 1]], [['protones', A], ['apantallan', nz(a.S), 'e'], ['Z ef', nz(a.zef), 'z'], ['nivel n', a.n], ['radio (pm)', nf(RADIO[A - 1]), 'c']]);
        const B = b.Z, bb = datos(B), [X, Y, dx, dy] = B > A ? [B, A, bb, a] : [A, B, a, bb];
        const filas = [['protones', A, B, '+' + (B - A)], ['apantallan', nz(a.S), nz(bb.S), dif(a.S, bb.S), 'e'], ['Z ef', nz(a.zef), nz(bb.zef), dif(a.zef, bb.zef), 'z'], ['nivel n', a.n, bb.n, bb.n === a.n ? 'igual' : (bb.n > a.n ? '+' : '−') + Math.abs(bb.n - a.n)], ['radio (pm)', nf(RADIO[A - 1]), nf(RADIO[B - 1]), pct(RADIO[A - 1], RADIO[B - 1]), 'c']];
        filas[0][3] = (B - A > 0 ? '+' : '−') + Math.abs(B - A);
        if (S.cmp === 'grupo') {
            const dInt = internos(dx.e) - internos(dy.e);
            return est('NIVEL NUEVO · MÁS GRANDE', AZ, `${ElN(X)} tiene ${X - Y} protones más, pero también ${dInt} electrones más en niveles interiores que los tapan casi del todo: su electrón externo ${Math.abs(dx.zef - dy.zef) < 0.05 ? 'siente la misma carga (' + nz(dx.zef) + ') y está un nivel más fuera.' : 'siente algo más de carga (' + nz(dx.zef) + ' frente a ' + nz(dy.zef) + '), pero está un nivel más fuera, y eso pesa más.'}`, [SIM[A - 1], SIM[B - 1]], filas);
        }
        const nuevo = ultimoLleno(X);
        if (nuevo && nDe_(nuevo) < dx.n) {
            return est('ELECTRÓN NUEVO DENTRO · CASI IGUAL', AZ, `${EnN(X)} el electrón nuevo entra en el ${nuevo}, un nivel interior que tapa casi del todo al ${dx.sb}: la carga que siente el electrón externo apenas sube (de ${nz(dy.zef)} a ${nz(dx.zef)}) y el radio cambia poco.`, [SIM[A - 1], SIM[B - 1]], filas);
        }
        return est('MISMO NIVEL · MÁS CARGA', AZ, `${ElN(X)} tiene ${X - Y === 1 ? 'un protón más' : (X - Y) + ' protones más'} y su electrón nuevo va al mismo nivel (${nuevo || dx.sb}), que apantalla poco (0,35): la carga que siente sube de ${nz(dy.zef)} a ${nz(dx.zef)} y la nube se encoge.`, [SIM[A - 1], SIM[B - 1]], filas);
    }
    if (m === 'ion') {
        const q = ionDe(A);
        if (q == null) {
            const msg = GASES_NOBLES.includes(A) ? `${ElN(A)} es un gas noble: ni gana ni pierde electrones con facilidad y no forma iones. Su tamaño se da con el radio covalente: ${nf(COV[A - 1])} pm.`
                : A === 1 ? `El hidrógeno no forma un ion simple en los cristales: el H⁺ es un protón suelto y el H⁻ solo aparece en algunos hidruros. Radio covalente: ${nf(COV[0])} pm.`
                : `${ElN(A)} no forma un ion simple habitual: comparte electrones en enlaces covalentes. Prueba con un metal o con un no metal de los extremos de la tabla.`;
            return est('SIN ION HABITUAL', AZ, msg, [SIM[A - 1]], [['protones', A], ['electrones', A], ['radio covalente (pm)', nf(COV[A - 1]), 'c']]);
        }
        const io = especie(A, q), sbI = subSale(io.c), sI = slater(A, io.c, sbI), ne = totalE(io.c), rI = nf(ION[A][1], ION[A][1] % 1 ? 1 : 0);
        const B = ionB();
        if (B && B.atomo) {
            const at = especie(A, 0, 'cov'), sA = slater(A, at.c, at.sale);
            const filas = [['protones', A, A, 'igual'], ['electrones', A, ne, (ne - A > 0 ? '+' : '−') + Math.abs(ne - A)], ['apantallan', nz(sA.S), nz(sI.S), dif(sA.S, sI.S), 'e'], ['Z ef', nz(sA.zef), nz(sI.zef), dif(sA.zef, sI.zef), 'z'], ['radio (pm)', nf(COV[A - 1]), rI, pct(COV[A - 1], ION[A][1]), 'c']];
            if (q > 0 && io.nm < at.nm) return est('CATIÓN · PIERDE UN NIVEL', AZ, `Al perder ${q === 1 ? 'su electrón' : 'sus ' + q + ' electrones'} del nivel ${at.nm}, ${elN(A)} se queda sin ese nivel: los que quedan están en el nivel ${io.nm}, más cerca del núcleo, y sienten más carga (${nz(sI.zef)} frente a ${nz(sA.zef)}). El ion es mucho más pequeño.`, [SIM[A - 1], simIon(A, q)], filas);
            if (q > 0) return est('CATIÓN · MÁS PEQUEÑO', AZ, `Con ${q === 1 ? 'un electrón' : q + ' electrones'} menos y los mismos ${A} protones, los electrones que quedan se repelen menos y cada uno siente más carga (${nz(sI.zef)} frente a ${nz(sA.zef)}): el ion es más pequeño.`, [SIM[A - 1], simIon(A, q)], filas);
            return est('ANIÓN · MÁS GRANDE', AZ, `${ElN(A)} gana ${-q === 1 ? 'un electrón' : -q + ' electrones'} en el mismo nivel (${sbI}): los mismos ${A} protones para más electrones, que se apantallan y se repelen más. Cada uno siente menos carga (${nz(sI.zef)} frente a ${nz(sA.zef)}) y la nube se hincha.`, [SIM[A - 1], simIon(A, q)], filas);
        }
        if (B) {
            const ib = especie(B.Z, B.q), sB = slater(B.Z, ib.c, subSale(ib.c));
            const [X, qX, Y, qY] = B.Z > A ? [B.Z, B.q, A, q] : [A, q, B.Z, B.q];
            const rB = ION[B.Z][1];
            return est('MISMOS ELECTRONES · MÁS PROTONES', AZ, `${simIon(A, q)} y ${simIon(B.Z, B.q)} tienen los mismos ${ne} electrones y se apantallan igual (${nz(sI.S)}). Pero ${simIon(X, qX)} tiene ${X - Y === 1 ? 'un protón más' : (X - Y) + ' protones más'}: cada electrón siente más carga y el ion es más pequeño.`,
                [simIon(A, q), simIon(B.Z, B.q)], [['protones', A, B.Z, (B.Z > A ? '+' : '−') + Math.abs(B.Z - A)], ['electrones', ne, ne, 'igual'], ['apantallan', nz(sI.S), nz(sB.S), dif(sI.S, sB.S), 'e'], ['Z ef', nz(sI.zef), nz(sB.zef), dif(sI.zef, sB.zef), 'z'], ['radio iónico (pm)', rI, nf(rB, rB % 1 ? 1 : 0), pct(ION[A][1], rB), 'c']]);
        }
        return est(q > 0 ? 'CATIÓN' : 'ANIÓN', AZ, `${simIon(A, q)} tiene ${A} protones y ${ne} electrones. Su electrón más externo (${sbI}) siente una carga de ${nz(sI.zef)}. Su radio en un cristal, rodeado de 6 vecinos, es de ${rI} pm.`, [simIon(A, q)], [['protones', A], ['electrones', ne], ['apantallan', nz(sI.S), 'e'], ['Z ef', nz(sI.zef), 'z'], ['radio iónico (pm)', rI, 'c']]);
    }
    if (m === 'ei') {
        if (S.sel) {
            const e = especie(A, 0), ext = e.sale, sE = slater(A, e.c, ext), sS = slater(A, e.c, S.sel), nv = nivelesEnergia(A);
            const EE = nv.find(x => x.sb === ext).E, ES = nv.find(x => x.sb === S.sel).E, dS = e.r[+S.sel[0]], dE = e.rExt;
            const cerca = dS < 15 ? 'casi pegado al núcleo' : 'mucho más cerca del núcleo';
            const tapan = sS.S < 0.5 ? `solo lo apantalla ${sS.S === 0.3 ? 'el otro 1s (0,30)' : nz(sS.S)}` : `solo lo apantallan ${nz(sS.S)}`;
            return est('ELECTRÓN INTERIOR', CAM, `El ${S.sel} está ${cerca} y ${tapan}. ${sS.zef / A >= 0.85 ? 'Siente casi todos los ' + A + ' protones (' + nz(sS.zef) + ')' : 'Siente mucha más carga (' + nz(sS.zef) + ' frente a ' + nz(sE.zef) + ')'}: arrancarlo cuesta ${veces(EE, ES)} veces más que el ${ext}.`,
                [ext, S.sel], [['nivel n', +ext[0], +S.sel[0], ''], ['apantallan', nz(sE.S), nz(sS.S), dif(sE.S, sS.S), 'e'], ['Z ef', nz(sE.zef), nz(sS.zef), veces(sE.zef, sS.zef) + ' veces', 'z'], ['distancia (pm)', nf(dE), '≈ ' + nf(Math.max(1, Math.round(dS))), '1/' + veces(dS, dE)], ['energía (kJ/mol)', redE(EE), redE(ES), veces(EE, ES) + ' veces', 'c']]);
        }
        if (S.q > 0) {
            const E = EIS[A] || [EI[A - 1]], q = S.q;
            if (q >= E.length) return est('SIN MÁS DATOS', AZ, `Ya se han arrancado ${q} electrones ${delN(A)}. No hay más energías medidas en la tabla del NIST que usamos. Pulsa «Volver al átomo» para empezar de nuevo.`, [SIM[A - 1]], [['arrancados', q]]);
            const c = cfgDe(A, q), sb = subSale(c), s = slater(A, c, sb), e0 = especie(A, 0), s0 = slater(A, e0.c, e0.sale);
            const filas = [['carga', '0', '+' + q, ''], ['sale del', e0.sale, sb, ''], ['apantallan', nz(s0.S), nz(s.S), dif(s0.S, s.S), 'e'], ['Z ef', nz(s0.zef), nz(s.zef), dif(s0.zef, s.zef), 'z'], ['energía (kJ/mol)', redE(E[0]), redE(E[q]), veces(E[0], E[q]) + ' veces', 'c']];
            if (esSalto(A, q)) return est('NIVEL INTERIOR · ¡SALTO!', CAM, `Ya se han arrancado ${q} y el nivel ${nDe_(ordenSalida(A, q)[q - 1])} está vacío. El siguiente sale del ${sb}, un nivel más interior: está mucho más cerca y siente ${nz(s.zef)}. Cuesta ${veces(E[q - 1], E[q])} veces más que el anterior.`, ['1.º', (q + 1) + '.º'], filas);
            return est('MISMO NIVEL · CUESTA ALGO MÁS', AZ, `Ya se han arrancado ${q}. El siguiente sale también del nivel ${nDe_(sb)} (${sb}): quedan menos electrones, se repelen menos y cada uno siente más carga. Cuesta ${veces(E[q - 1], E[q])} veces más que el anterior: sube, pero sin salto.`, ['1.º', (q + 1) + '.º'], filas);
        }
        const a = datos(A);
        if (!b) {
            const extra = XDB[A] ? 'Toca un nivel de la escalera para arrancar uno más interno.' : 'Los niveles interiores se ven hasta el kriptón.';
            return est('ELECTRÓN EXTERNO', AZ, `El ${a.sb} ${delN(A)} está a ${nf(RADIO[A - 1])} pm del núcleo y siente una carga de ${nz(a.zef)}: arrancarlo cuesta ${nf(Math.round(EI[A - 1]))} kJ/mol. ${extra}`, [SIM[A - 1]], [['protones', A], ['apantallan', nz(a.S), 'e'], ['Z ef', nz(a.zef), 'z'], ['nivel n', a.n], ['radio (pm)', nf(RADIO[A - 1])], ['EI (kJ/mol)', nf(Math.round(EI[A - 1])), 'c']]);
        }
        const B = b.Z, bb = datos(B), [X, Y, dx, dy] = B > A ? [B, A, bb, a] : [A, B, a, bb];
        const filas = [['protones', A, B, (B > A ? '+' : '−') + Math.abs(B - A)], ['apantallan', nz(a.S), nz(bb.S), dif(a.S, bb.S), 'e'], ['Z ef', nz(a.zef), nz(bb.zef), dif(a.zef, bb.zef), 'z'], ['nivel n', a.n, bb.n, bb.n === a.n ? 'igual' : (bb.n > a.n ? '+' : '−') + Math.abs(bb.n - a.n)], ['radio (pm)', nf(RADIO[A - 1]), nf(RADIO[B - 1]), pct(RADIO[A - 1], RADIO[B - 1])], ['EI (kJ/mol)', nf(Math.round(EI[A - 1])), nf(Math.round(EI[B - 1])), pct(EI[A - 1], EI[B - 1]), 'c']];
        const cols = [SIM[A - 1], SIM[B - 1]];
        if (S.cmp === 'periodo') {
            if (excepcionEI(X)) {
                const c = cfgDe(X, 0), sb = subSale(c);
                if (c[sb] === 1) return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: ${elN(X)} tiene más carga, pero su electrón sale del ${sb}, un subnivel nuevo algo más alto en energía que el ${sb[0]}s y apantallado en parte por él: cuesta menos arrancarlo. Las reglas de Slater tratan igual s y p del mismo nivel: ese es su límite.`, cols, filas);
                return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: el cuarto electrón ${sb} ${delN(X)} comparte orbital con otro y se repelen: sale con menos energía que en ${elN(Y)}, aunque la carga calculada suba. Las reglas de Slater no ven esa repulsión: es su límite.`, cols, filas);
            }
            const nuevo = ultimoLleno(X);
            if (nuevo && nDe_(nuevo) < dx.n) return est('ELECTRÓN NUEVO DENTRO · CASI IGUAL', AZ, `${EnN(X)} el electrón nuevo entra en el ${nuevo}, un nivel interior: el ${dx.sb} que se arranca siente casi la misma carga (${nz(dy.zef)} y ${nz(dx.zef)}) y la energía apenas cambia (${nf(Math.round(EI[Y - 1]))} y ${nf(Math.round(EI[X - 1]))} kJ/mol).`, cols, filas);
            return est('MISMO NIVEL · APANTALLA POCO', AZ, `${ElN(X)} tiene un protón más, y su electrón nuevo va al mismo nivel (${dx.sb}): apantalla solo 0,35. El ${dx.sb} siente más carga (${nz(dx.zef)} frente a ${nz(dy.zef)}), está más cerca y más sujeto.`, cols, filas);
        }
        if (EI[X - 1] >= EI[Y - 1]) {
            if (dx.zef > dy.zef + 0.3) return est('EXCEPCIÓN · LOS DE EN MEDIO', AMB, `Al bajar se esperaría que costase menos, pero ${elN(X)} tiene llenos los subniveles d (o f) de en medio, que apantallan poco a su electrón externo: siente bastante más carga (${nz(dx.zef)} frente a ${nz(dy.zef)}) y eso compensa que esté más lejos.`, cols, filas);
            return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Al bajar se esperaría que costase menos. ${EnN(X)} las reglas de Slater dan casi la misma carga (${nz(dx.zef)}), pero los electrones d y f de en medio apantallan peor de lo que dicen: es un límite del modelo.`, cols, filas);
        }
        const casi = Math.abs(dx.zef - dy.zef) <= 0.5;
        return est('NIVEL NUEVO · MÁS LEJOS', AZ, `El electrón ${delN(X)} está un nivel más fuera (${nf(RADIO[X - 1])} pm) y ${casi ? 'siente casi la misma carga (' + nz(dx.zef) + ')' : 'aunque siente algo más de carga (' + nz(dx.zef) + ' frente a ' + nz(dy.zef) + '), pesa más la distancia'}: está menos sujeto y cuesta menos arrancarlo.`, cols, filas);
    }
    if (m === 'ae') {
        const info = (Z) => { const o = opcionesAE(Z), cA = cfgDe(Z, -1), s = slater(Z, cA, o.llega); return { o, S: s.S, zef: s.zef, ae: AE[Z - 1], cl: claseInestable(Z) }; };
        const frase = (Z, x) => {
            if (x.ae != null) return `${EnN(Z)}, el electrón entra en el ${x.o.llega}: siente una carga de ${nz(x.zef)} y se liberan ${nf(x.ae, x.ae < 10 ? 1 : 0)} kJ/mol.`;
            if (x.cl === 'nivel') return `${EnN(Z)} tendría que ir al ${x.o.llega}, un nivel nuevo mucho más lejos: siente solo ${nz(x.zef)}. No se libera energía y el anión no es estable.`;
            if (x.cl === 'subnivel') return `${ElN(Z)} tiene lleno su último subnivel: el electrón tendría que ir al ${x.o.llega}, un subnivel nuevo más alto en energía, y no llega a quedarse.`;
            return `${ElN(Z)} tiene el ${x.o.llega} medio lleno, un electrón en cada orbital: el que llega tendría que compartir orbital y la repulsión lo impide.`;
        };
        const a = info(A);
        const filaA = (x) => [x.o.llega, nz(x.S), nz(x.zef), x.ae != null ? nf(x.ae, x.ae < 10 ? 1 : 0) : '—'];
        if (!b) {
            const tag = a.ae != null ? 'EL HUECO MÁS BAJO' : a.cl === 'nivel' ? 'NIVEL NUEVO · NO SE QUEDA' : a.cl === 'subnivel' ? 'SUBNIVEL NUEVO · NO SE QUEDA' : 'SEMILLENO · NO SE QUEDA';
            const fA = filaA(a);
            return est(tag, a.ae != null ? AZ : MOR, a.ae != null ? `El electrón que llega ${alN(A)} entra en el ${a.o.llega}, el hueco libre de menor energía: siente una carga de ${nz(a.zef)} y al «caer» se liberan ${nf(a.ae, a.ae < 10 ? 1 : 0)} kJ/mol.` : frase(A, a), [SIM[A - 1]], [['hueco libre', fA[0]], ['apantallan', fA[1], 'e'], ['Z ef', fA[2], 'z'], ['se liberan', fA[3], 'c']]);
        }
        const B = b.Z, bb = info(B), fA = filaA(a), fB = filaA(bb);
        const filas = [['hueco libre', fA[0], fB[0], fA[0] === fB[0] ? 'igual' : (+fB[0][0] > +fA[0][0] ? 'nivel nuevo' : 'otro')], ['apantallan', fA[1], fB[1], dif(a.S, bb.S), 'e'], ['Z ef', fA[2], fB[2], a.zef && bb.zef ? pct(a.zef, bb.zef) : '', 'z'], ['se liberan', fA[3], fB[3], a.ae != null && bb.ae != null ? pct(a.ae, bb.ae) : 'inestable', 'c']];
        const cols = [SIM[A - 1], SIM[B - 1]];
        const [X, Y] = B > A ? [B, A] : [A, B], ix = X === A ? a : bb, iy = X === A ? bb : a;
        if (a.ae == null || bb.ae == null) {
            const u = a.ae == null ? a : bb, Zu = a.ae == null ? A : B;
            const tag = u.cl === 'nivel' ? 'NIVEL NUEVO · NO SE QUEDA' : u.cl === 'subnivel' ? 'SUBNIVEL NUEVO · NO SE QUEDA' : 'SEMILLENO · NO SE QUEDA';
            if (a.ae == null && bb.ae == null) return est(tag, MOR, frase(Y, iy) + ` Lo mismo pasa ${enN(X)}${ix.o.llega !== iy.o.llega ? ', con el ' + ix.o.llega : ''}.`, cols, filas);
            return est(tag, MOR, frase(Y, iy) + ' ' + frase(X, ix), cols, filas);
        }
        if (S.cmp === 'periodo') {
            if (ix.ae > iy.ae) return est('MÁS CARGA · SE LIBERA MÁS', AZ, `${EnN(X)} el electrón llega al mismo nivel (${ix.o.llega}) pero siente más carga (${nz(ix.zef)} frente a ${nz(iy.zef)}): cae más hondo y se liberan ${nf(ix.ae, ix.ae < 10 ? 1 : 0)} kJ/mol.`, cols, filas);
            const c = cfgDe(X, 0), medio = c[ix.o.llega] === CAP[ix.o.llega[1]] / 2;
            const extra = medio ? 'El electrón tiene que compartir orbital en un subnivel medio lleno y se repelen.' : bloqueD(X) ? 'En los metales de transición los subniveles s y d tienen energías muy juntas y el modelo no basta.' : 'El modelo de Slater no ve la repulsión entre electrones del mismo orbital.';
            return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: ${enN(X)} el electrón siente más carga según Slater, pero se libera menos (${nf(ix.ae, ix.ae < 10 ? 1 : 0)} frente a ${nf(iy.ae, iy.ae < 10 ? 1 : 0)} kJ/mol). ${extra}`, cols, filas);
        }
        if (ix.ae < iy.ae) return est('MÁS LEJOS · SE LIBERA MENOS', AZ, `${EnN(X)} el electrón llega a un nivel más fuera (${ix.o.llega}): aunque siente ${nz(ix.zef)}, está más lejos del núcleo y se libera menos (${nf(ix.ae, ix.ae < 10 ? 1 : 0)} kJ/mol).`, cols, filas);
        if (periodo(Y) === 2) return est('EXCEPCIÓN · ÁTOMO PEQUEÑO', AMB, `Excepción: ${elN(Y)} es tan pequeño que el electrón que llega se apretuja con los otros ${porNivel(cfgDe(Y, 0))[2]} de su nivel y se repelen: se libera menos que ${enN(X)}. Las reglas de Slater no ven esa repulsión.`, cols, filas);
        return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: al bajar se esperaría que se liberase menos, pero ${enN(X)} se liberan ${nf(ix.ae, ix.ae < 10 ? 1 : 0)} kJ/mol. Los electrones d y f de en medio y la repulsión entre electrones pesan más de lo que dicen las reglas de Slater.`, cols, filas);
    }
    // electronegatividad
    const a = datos(A), enA = EN[A - 1];
    const sinV = (Z) => `${ElN(Z)} no tiene valor de Pauling: con su capa llena casi no forma enlaces.`;
    if (!b) {
        if (enA == null) return est('GAS NOBLE · SIN VALOR', AZ, sinV(A), [SIM[A - 1]], [['protones', A], ['Z ef', nz(a.zef), 'z'], ['Pauling', '—', 'c']]);
        return est('ELECTRONEGATIVIDAD', AZ, `${ElN(A)}: ${nf(enA, 2)} en la escala de Pauling. Su capa de valencia (nivel ${a.n}) siente una carga de ${nz(a.zef)} a ${nf(RADIO[A - 1])} pm del núcleo: así de fuerte atrae el par de un enlace.`, [SIM[A - 1]], [['protones', A], ['apantallan', nz(a.S), 'e'], ['Z ef', nz(a.zef), 'z'], ['nivel n', a.n], ['radio (pm)', nf(RADIO[A - 1])], ['Pauling', nf(enA, 2), 'c']]);
    }
    const B = b.Z, bb = datos(B), enB = EN[B - 1], [X, Y, dx, dy] = B > A ? [B, A, bb, a] : [A, B, a, bb];
    const fEN = (v) => v == null ? '—' : nf(v, 2);
    const filas = [['protones', A, B, (B > A ? '+' : '−') + Math.abs(B - A)], ['apantallan', nz(a.S), nz(bb.S), dif(a.S, bb.S), 'e'], ['Z ef', nz(a.zef), nz(bb.zef), dif(a.zef, bb.zef), 'z'], ['nivel n', a.n, bb.n, bb.n === a.n ? 'igual' : (bb.n > a.n ? '+' : '−') + Math.abs(bb.n - a.n)], ['radio (pm)', nf(RADIO[A - 1]), nf(RADIO[B - 1]), pct(RADIO[A - 1], RADIO[B - 1])], ['Pauling', fEN(enA), fEN(enB), enA != null && enB != null ? pct(enA, enB) : '', 'c']];
    const cols = [SIM[A - 1], SIM[B - 1]];
    if (enA == null || enB == null) return est('GAS NOBLE · SIN VALOR', AZ, sinV(enA == null ? A : B) + ' (El kriptón y el xenón sí forman algunos compuestos y tienen valor).', cols, filas);
    const eX = EN[X - 1], eY = EN[Y - 1];
    if (S.cmp === 'grupo') {
        if (eX < eY) return est('MÁS LEJOS · ATRAE MENOS', AZ, `${ElN(X)} siente ${Math.abs(dx.zef - dy.zef) <= 0.3 ? 'casi la misma carga' : dx.zef > dy.zef ? 'algo más de carga' : 'menos carga'} (${nz(dx.zef)} frente a ${nz(dy.zef)}), pero su capa de valencia está un nivel más fuera: el par del enlace queda lejos y lo atrae menos.`, cols, filas);
        if (dx.zef > dy.zef + 0.3) return est('EXCEPCIÓN · LOS DE EN MEDIO', AMB, `Excepción: ${elN(X)} está más abajo, pero entre medias se llenan subniveles d (o f): su capa de valencia siente bastante más carga (${nz(dx.zef)} frente a ${nz(dy.zef)}) y atrae ${eX > eY ? 'algo más' : 'lo mismo'}.`, cols, filas);
        return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: ${elN(X)} está más abajo y aun así atrae ${eX > eY ? 'más' : 'lo mismo'}. Los electrones d y f de en medio apantallan peor de lo que dicen las reglas de Slater.`, cols, filas);
    }
    if (bloqueD(X) && bloqueD(Y)) return est('METAL DE TRANSICIÓN · CASI IGUAL', AZ, `${EnN(X)} el electrón nuevo entra en un subnivel d interior, que tapa casi del todo a la capa de valencia: la carga que siente apenas cambia y la electronegatividad tampoco (${fEN(eY)} y ${fEN(eX)}).`, cols, filas);
    if (eX > eY) return est('MÁS CARGA · ATRAE MÁS', AZ, `${ElN(X)} tiene ${X - Y === 1 ? 'un protón más' : (X - Y) + ' protones más'} en el mismo nivel: su capa de valencia siente más carga (${nz(dx.zef)} frente a ${nz(dy.zef)}) y está más cerca. Atrae más el par del enlace.`, cols, filas);
    return est('EXCEPCIÓN · LÍMITE DEL MODELO', AMB, `Excepción: ${elN(X)} siente más carga según Slater, pero su electronegatividad no sube (${fEN(eY)} y ${fEN(eX)}). Las reglas de Slater no bastan para explicarlo.`, cols, filas);
}
function dibujarPanel(est) {
    const r = LAY.pan, k = K(), m = LAY.movil;
    tarjetaE(r, THEME.panel);
    const x = r.x + (m ? 16 : 24), fsTag = m ? 14 : 17;
    const tw = ancho(est.tag, fsTag) * 1.06 + 34;
    grupo({ x: x + tw / 2, y: r.y + 37, s: salto(S.tagT0) }, () => {
        rect_(-tw / 2 + 3, -18 + 3, tw, 36, 18, { f: INK });
        rect_(-tw / 2, -18, tw, 36, 18, { f: est.col, s: INK, sw: 2.5 });
        T(0, 6, est.tag, { fs: fsTag, w: 700, a: 'middle', c: INK });
    });
    const fs = m ? 14.5 : 18.5, lead = m ? 20 : 26;
    fuenteJuego(); textSize(fs); textStyle(NORMAL);
    const lineas = partirLineas(est.msg, r.w - (m ? 32 : 48));
    let y = r.y + (m ? 84 : 92);
    lineas.forEach((l, i) => T(x, y + i * lead, l, { fs, w: 500, c: k.txt }));
    y += lineas.length * lead - 4;
    forma(`M${x} ${y}H${r.x + r.w - (m ? 16 : 24)}`, { s: k.sep, sw: 1.4 });
    y += m ? 24 : 30;
    const dos = est.cols.length === 2;
    const c1 = x, c2 = x + (m ? (dos ? 150 : 210) : (dos ? 200 : 250)), c3 = x + (m ? 214 : 268), c4 = r.x + r.w - (m ? 40 : 46);
    T(c2, y, est.cols[0], { fs: 16, w: 700, a: 'middle', c: k.A });
    if (dos) { T(c3, y, est.cols[1], { fs: 16, w: 700, a: 'middle', c: k.B }); T(c4, y, 'cambio', { fs: 15, w: 600, a: 'middle', c: k.mut, sys: true }); }
    y += 8;
    const fsF = m ? 13 : 16, alto = m ? 24 : 29;
    est.filas.forEach((f, i) => {
        const yy = y + (m ? 20 : 24) + i * alto, marca = dos ? f[4] : f[2];
        const colF = marca === 'z' ? (OSC() ? CO.ZEF : '#b4472f') : marca === 'c' ? k.cam : marca === 'e' ? k.fila : null;
        if (colF) rect_(x - 8, yy - (m ? 16 : 19), r.w - (m ? 16 : 32), alto - 2, 8, { f: rgba(marca === 'z' ? CO.ZEF : marca === 'c' ? CO.cam : '#6cb8ff', 0.13) });
        if (f[0] === 'Z ef') Tsub(c1, yy, [['Z'], ['ef', true], [m ? '' : ' (carga que siente)']], { fs: fsF, w: 600, c: OSC() ? CO.ZEF : '#b4472f', sys: true });
        else T(c1, yy, f[0], { fs: fsF, w: 600, c: k.mut, sys: true });
        T(c2, yy, String(f[1]), { fs: m ? 14 : 17, w: 700, a: 'middle', c: k.txt });
        if (dos) {
            T(c3, yy, String(f[2]), { fs: m ? 14 : 17, w: 700, a: 'middle', c: k.txt });
            T(c4, yy, String(f[3] || ''), { fs: m ? 13 : 16, w: 700, a: 'middle', c: colF || k.txt });
        }
    });
}

// ═════════ TABLA PERIÓDICA ═════════
function propModo() {
    switch (S.modo) {
        case 'radio': return { v: RADIO, tit: 'Radio atómico en la tabla', ley: ['pequeño', 'grande'], lo: 30, hi: 300, ud: 'pm' };
        case 'ion': return { v: RION, tit: 'Radio del ion más habitual', ley: ['pequeño', 'grande'], lo: 40, hi: 225, ud: 'pm', sinCruz: true };
        case 'ei': return { v: EI, tit: 'Energía de ionización en la tabla', ley: ['menos', 'más'], lo: 370, hi: 2400, log: true, ud: 'kJ/mol' };
        case 'ae': return { v: AE, tit: 'Afinidad electrónica en la tabla', ley: ['0', 'más'], lo: 0, hi: 350, ud: 'kJ/mol' };
        default: return { v: EN, tit: 'Electronegatividad en la tabla', ley: ['0,7', '4,0'], lo: 0.7, hi: 4.0, ud: '' };
    }
}
function geomTabla() {
    const r = LAY.tab, m = LAY.movil;
    if (!m) return { x0: r.x + 16, y0: r.y + 44, cw: 30.3, ch: 23.4, g: 1.5 };
    return { x0: r.x + 10, y0: r.y + 64, cw: 17.6, ch: 24, g: 1.2 };
}
function celdaXY(Z) {
    const p = pos(Z); if (!p || p[0] > 7) return null;
    const G = geomTabla();
    return [G.x0 + (p[1] - 1) * (G.cw + G.g), G.y0 + (p[0] - 1) * (G.ch + G.g)];
}
function valorTxt(Z) {
    const P = propModo(), v = P.v[Z - 1];
    if (v == null) return S.modo === 'ae' ? 'anión no estable' : S.modo === 'ion' ? 'sin ion habitual' : 'sin valor';
    if (S.modo === 'ion') return simIon(Z, ION[Z][0]) + ' ' + nf(v, v % 1 ? 1 : 0) + ' pm';
    return (S.modo === 'en' ? nf(v, 2) : nf(v, v < 10 && v % 1 ? 1 : 0)) + (P.ud ? ' ' + P.ud : '');
}
function dibujarTabla() {
    const r = LAY.tab, k = K(), m = LAY.movil, G = geomTabla(), P = propModo(), b = elegidoB();
    const Bz = S.modo === 'ion' ? (ionB() && !ionB().atomo ? ionB().Z : null) : b ? b.Z : null;
    tarjetaE(r);
    T(r.x + 20, r.y + 28, P.tit, { fs: m ? 15 : 17, w: 700, c: k.txt });
    leyendaColor(r.x + r.w - (m ? 186 : 226), r.y + (m ? 40 : 16), m ? 70 : 140, 12, P.ley[0], P.ley[1], k.mut);
    const t = (v) => v == null ? null : Math.max(0, Math.min(1, P.log ? Math.log(v / P.lo) / Math.log(P.hi / P.lo) : (v - P.lo) / (P.hi - P.lo)));
    for (let Z = 1; Z <= 88; Z++) {
        const xy = celdaXY(Z); if (!xy) continue;
        const [x, y] = xy, sel = elegible(Z), v = Z <= ZMAX ? P.v[Z - 1] : null, tv = t(v);
        const fill = !sel ? THEME.celdaVacia : v == null ? THEME.celdaVacia : colorValor(tv), oscuro = tv != null && tv > 0.55;
        rect_(x, y, G.cw, G.ch, m ? 3.5 : 5, { f: fill, s: INK, sw: 1.2, op: sel ? 1 : 0.5 });
        if (sel && v == null && !P.sinCruz) forma(`M${x + 5} ${y + G.ch - 5}L${x + G.cw - 5} ${y + 5}`, { s: '#5f86a8', sw: 1.2 });
        T(x + G.cw / 2, y + G.ch / 2 + (m ? 4 : 5.5), SIM[Z - 1], { fs: m ? 9.5 : 15, w: 600, a: 'middle', c: v == null || !sel ? THEME.celdaTxt : oscuro ? '#17324a' : '#e6f2fb', fija: m, op: sel ? 1 : 0.6 });
        if (Z === S.A) rect_(x - 3, y - 3, G.cw + 6, G.ch + 6, 7, { s: k.A, sw: 3 });
        if (Z === Bz) rect_(x - 3, y - 3, G.cw + 6, G.ch + 6, 7, { s: k.B, sw: 2.4, dash: [4, 3] });
        if (Z === S.hoverZ && Z !== S.A) rect_(x - 2, y - 2, G.cw + 4, G.ch + 4, 6, { s: k.txt, sw: 1.6, op: 0.7 });
    }
    // lantánidos y actínidos plegados
    [[6, 'La–Lu'], [7, 'Ac–Lr']].forEach(([rr, tx]) => {
        const x = G.x0 + 2 * (G.cw + G.g), y = G.y0 + (rr - 1) * (G.ch + G.g);
        rect_(x, y, G.cw, G.ch, 5, { f: THEME.celdaVacia, s: THEME.celdaBorde, sw: 1.2, dash: [3, 2] });
        if (!m) T(x + G.cw / 2, y + G.ch / 2 + 4, tx, { fs: 9.5, w: 600, a: 'middle', c: THEME.celdaTxt, fija: true });
    });
    // lectura del elemento señalado
    const zh = S.hoverZ && elegible(S.hoverZ) ? S.hoverZ : S.A;
    const lec = SIM[zh - 1] + ' · ' + nombre(zh) + ': ' + valorTxt(zh);
    if (!m) T(r.x + 96, r.y + 74, lec, { fs: 15, w: 600, c: k.txt, sys: true });
    else T(r.x + 54, r.y + 84, lec, { fs: 12.5, w: 600, c: k.txt, sys: true });
}

// ═════════ GRÁFICA EN PAPEL ═════════
function serieGrafica() {
    switch (S.modo) {
        case 'radio': return { v: RADIO, tit: 'Radio atómico (calculado, Clementi)', ud: 'pm', y1: 300, dy: 100, rot: 'alc' };
        case 'ion': return { v: RION, tit: 'Del átomo a su ion', ud: 'pm', y1: 250, dy: 50, ion: true };
        case 'ei': return { v: EI, tit: 'Primera energía de ionización', ud: 'kJ/mol', y1: 2500, dy: 500, exc: true, rot: 'nob' };
        case 'ae': return { v: AE, tit: 'Afinidad electrónica (energía que se libera)', ud: 'kJ/mol', y1: 400, dy: 100, cruz: '× = el anión no es estable', rot: 'hal' };
        default: return { v: EN, tit: 'Electronegatividad (Pauling)', ud: '', y1: 4, dy: 1, cruz: '× = sin valor', rot: 'hal' };
    }
}
let GEO_G = null;
function dibujarGrafica() {
    const r = LAY.gra, m = LAY.movil, G = serieGrafica(), b = elegidoB();
    const Bz = S.modo === 'ion' ? (ionB() && !ionB().atomo ? ionB().Z : null) : b ? b.Z : null;
    const zmax = S.grande || S.A > 36 || (Bz && Bz > 36) ? ZMAX : 36;
    papel(r.x, r.y, r.w, r.h);
    const ink = THEME.paperInk;
    T(r.x + 16, r.y + 25, G.tit, { fs: m ? 14 : 16, w: 700, c: ink });
    const L = r.x + (m ? 46 : 62), Rr = r.x + r.w - 20, Tp = r.y + (m ? 74 : 56), Bt = r.y + r.h - 30;
    // eje x comprimido: los lantánidos (57–71) se saltan
    const zs = []; for (let z = 1; z <= zmax; z++) if (elegible(z)) zs.push(z);
    const idx = {}; zs.forEach((z, i) => idx[z] = i);
    const X = (z) => L + idx[z] / (zs.length - 1) * (Rr - L), Y = (v) => Bt - v / G.y1 * (Bt - Tp);
    GEO_G = { X, Y, zs, L, Rr, Tp, Bt, r };
    const pers = [[1, 2], [3, 10], [11, 18], [19, 36], [37, 54], [55, 86]].filter(([a]) => a <= zmax);
    pers.forEach(([a, bb], i) => {
        const b2 = Math.min(bb, zmax);
        rect_(X(a) - 4, Tp - 4, X(b2) - X(a) + 8, Bt - Tp + 4, 0, { f: i % 2 ? (OSC() || temaActual() !== 'contraste' ? 'rgba(36,50,63,.07)' : '#222') : 'rgba(0,0,0,0)' });
        if (i && X(b2) - X(a) > 84 && !m) T((X(a) + X(b2)) / 2, Tp + 12, 'periodo ' + (i + 1), { fs: 15, w: 600, a: 'middle', c: ink, sys: true, op: 0.6 });
    });
    for (let v = 0; v <= G.y1 + 1e-9; v += G.dy) { forma(`M${L} ${Y(v)}H${Rr}`, { s: THEME.paperGrid, sw: 1 }); T(L - 6, Y(v) + 5, nf(v), { fs: m ? 12 : 15, a: 'end', c: ink, sys: true }); }
    if (G.ud) T(L - 6, Tp - 12, G.ud, { fs: m ? 12 : 15, w: 600, a: 'end', c: ink, sys: true });
    const ticks = zmax === 36 ? [1, 10, 18, 36] : [1, 18, 36, 54, 86];
    T((X(ticks[ticks.length - 2]) + X(ticks[ticks.length - 1])) / 2, Bt + 21, zmax === 36 ? 'Z (número atómico)' : 'Z', { fs: m ? 12 : 15, w: 600, a: 'middle', c: ink, sys: true });
    ticks.forEach(z => T(X(z), Bt + 21, String(z), { fs: m ? 12 : 15, a: 'middle', c: ink, sys: true }));
    const azul = temaActual() === 'contraste' ? '#00ffff' : '#2f6fb8', rp = m ? 2.6 : (zmax > 36 ? 3 : 3.6);
    if (G.ion) {
        // del átomo (radio covalente, discontinuo) a su ion más habitual (flecha)
        let d = ''; zs.forEach((z, i) => d += (i ? 'L' : 'M') + X(z).toFixed(1) + ' ' + Y(COV[z - 1]).toFixed(1));
        forma(d, { s: '#6a8aa6', sw: 2, dash: [5, 4] });
        zs.forEach(z => {
            if (!ION[z]) return;
            const [q, rr] = ION[z], col = q > 0 ? '#d0574a' : azul, y1 = Y(COV[z - 1]), y2 = Y(rr), dn = y2 > y1;
            if (Math.abs(y2 - y1) > 8) { forma(`M${X(z)} ${y1}L${X(z)} ${y2 + (dn ? -6 : 6)}`, { s: col, sw: 2 }); forma(P([X(z), y2], [X(z) - 4, y2 + (dn ? -8 : 8)], [X(z) + 4, y2 + (dn ? -8 : 8)]), { f: col }); }
            circ_(X(z), y2, rp, { f: col, s: INK, sw: 1 });
        });
        [3, 9, 11, 17, 19, 35, 37, 53, 55].forEach(z => {
            if (z > zmax || (m && z > 36 && zmax > 36)) return;
            const [q, rr] = ION[z], dn = rr < COV[z - 1];
            T(X(z), Y(rr) + (dn ? 20 : -10), simIon(z, q), { fs: m ? 12 : 15, w: 700, a: 'middle', c: ink, sys: true, borde: THEME.paper, bw: 4 });
        });
        const lx = Rr - (m ? 300 : 470), ly = r.y + (m ? 50 : 21);
        forma(`M${lx} ${ly}h22`, { s: '#6a8aa6', sw: 2, dash: [5, 4] }); T(lx + 28, ly + 5, 'átomo', { fs: m ? 12 : 15, w: 600, c: ink, sys: true });
        circ_(lx + (m ? 84 : 96), ly, 5, { f: '#d0574a' }); T(lx + (m ? 92 : 106), ly + 5, 'catión: encoge', { fs: m ? 12 : 15, w: 600, c: '#a5281b', sys: true });
        circ_(lx + (m ? 200 : 238), ly, 5, { f: azul }); T(lx + (m ? 208 : 248), ly + 5, 'anión: crece', { fs: m ? 12 : 15, w: 600, c: temaActual() === 'contraste' ? '#00ffff' : '#1f4f8a', sys: true });
    } else {
        let d = '', pen = false;
        zs.forEach((z, i) => { const v = G.v[z - 1]; if (v == null || (i && zs[i - 1] !== z - 1 && z !== 72)) { pen = false; } if (v == null) return; d += (pen ? 'L' : 'M') + X(z).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
        forma(d, { s: INK, sw: 6, so: 0.18, lj: 'round' });
        forma(d, { s: azul, sw: m ? 2.2 : 2.8, lj: 'round' });
        zs.forEach(z => {
            const v = G.v[z - 1];
            if (v == null) { const y0 = Y(0); forma(`M${X(z) - 4} ${y0 - 4}l8 8m0 -8l-8 8`, { s: '#6a8aa6', sw: 2 }); return; }
            const exc = G.exc && excepcionEI(z);
            circ_(X(z), Y(v), exc ? rp + 1.6 : rp, { f: exc ? CO.EXC : azul, s: INK, sw: exc ? 1.6 : 1 });
        });
        if (G.exc) { const lx = Rr - (m ? 210 : 300), ly = r.y + (m ? 50 : 21); circ_(lx, ly, 5.2, { f: CO.EXC, s: INK, sw: 1.6 }); T(lx + 10, ly + 5, 'excepción: baja en vez de subir', { fs: m ? 12 : 15, w: 600, c: ink, sys: true }); }
        if (G.cruz) T(Rr - 34, r.y + (m ? 55 : 30), G.cruz, { fs: m ? 12 : 15, w: 600, a: 'end', c: ink, sys: true });
        // rótulos de algunos elementos
        const rots = { alc: [[3, -12], [11, -12], [19, -12], [37, -12], [55, -12], [2, 20], [10, 20], [18, 20], [36, 20]], nob: [[2, -12], [10, -12], [18, -12], [36, -12], [54, -12], [86, -12], [3, 22], [11, 22], [19, 22], [37, 22], [55, 22]], hal: [[9, -12], [17, -12], [35, -12], [53, -12], [1, -12]] }[G.rot] || [];
        rots.forEach(([z, dy]) => { if (z > zmax || G.v[z - 1] == null || m && z > 36 && zmax > 36 && ![55, 86].includes(z)) return; T(X(z), Y(G.v[z - 1]) + dy, SIM[z - 1], { fs: m ? 12 : 15, w: 700, a: 'middle', c: ink, sys: true, borde: THEME.paper, bw: 4 }); });
    }
    // A y B
    [[S.A, 0], [Bz, 1]].forEach(([z, dash]) => {
        if (!z || idx[z] == null) return;
        const v = G.ion ? (ION[z] ? ION[z][1] : COV[z - 1]) : G.v[z - 1];
        const col = dash ? '#3b9fd8' : (temaActual() === 'contraste' ? '#00ffff' : '#0090c0');
        forma(`M${X(z)} ${Tp}V${Bt}`, { s: col, sw: 2, so: 0.8, dash: dash ? [5, 4] : null });
        circ_(X(z), Y(v == null ? 0 : v), 9, { s: col, sw: 3, dash: dash ? [4, 3] : null });
    });
    // lectura al pasar por encima
    if (S.hoverG && idx[S.hoverG] != null) {
        const z = S.hoverG, v = G.ion ? (ION[z] ? ION[z][1] : null) : G.v[z - 1];
        const txt = SIM[z - 1] + ' (' + z + '): ' + (G.ion ? (ION[z] ? simIon(z, ION[z][0]) + ' ' + nf(ION[z][1], ION[z][1] % 1 ? 1 : 0) + ' pm · átomo ' + nf(COV[z - 1]) + ' pm' : 'sin ion habitual') : valorTxt(z));
        const x = X(z), y = v == null ? Y(0) : Y(v), w = ancho(txt, 14, 600, true) + 18, xx = Math.min(Math.max(x - w / 2, r.x + 8), r.x + r.w - w - 8), yy = Math.max(r.y + 34, y - 44);
        forma(`M${x} ${Tp}V${Bt}`, { s: ink, sw: 1, so: 0.35 });
        rect_(xx, yy, w, 28, 8, { f: CO.headBg, s: CO.headEdge, sw: 1.5 });
        T(xx + w / 2, yy + 19, txt, { fs: 14, w: 600, a: 'middle', c: '#eef7ff', sys: true });
    }
    botonAmpliar(r.x + r.w - 40, r.y + 8, S.grande);
}

// ═════════ SELLO DEL MOMENTO CLAVE ═════════
function dibujarSello() {
    const s = S.sello; if (!s) return;
    const r = LAY.tab, m = LAY.movil;
    if (S.grande && !m) return;
    selloPapel(r.x + (m ? 50 : 122), r.y + (m ? 64 : 52), s.t, s.sub, s.t0, m);
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
const TXT_CMP = { periodo: '→ periodo', grupo: '↓ grupo', ninguno: 'ninguno', atomo: 'su átomo', iso: 'isoelectrónico' };
function actualizarUI() {
    const b = document.body.classList;
    MODOS.forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    const opciones = S.modo === 'ion' ? ['atomo', 'iso', 'ninguno'] : ['periodo', 'grupo', 'ninguno'];
    const cmpAct = S.modo === 'ion' ? S.cmpIon : (S.modo === 'ei' && (S.sel || S.q > 0) ? null : S.cmp);
    document.querySelectorAll('[data-cmp-i]').forEach((x, i) => {
        const v = opciones[i];
        x.dataset.cmp = v; x.textContent = TXT_CMP[v];
        x.setAttribute('aria-checked', String(v === cmpAct));
        let dis = false;
        if (S.modo === 'ion') { const q = ionDe(S.A); dis = (v !== 'ninguno' && q == null) || (v === 'iso' && !serieDe(S.A)); }
        x.disabled = dis;
        x.title = dis ? (q => q == null ? 'Este elemento no forma un ion habitual' : 'Su ion no forma parte de ninguna serie de la tarjeta')(ionDe(S.A)) : '';
    });
    // botón de acción
    const ba = $('btn-accion'), rec = S.anim && S.anim.tipo === 'recorrer';
    let txt = '';
    if (rec) txt = '■ Parar';
    else if (S.modo === 'radio' || S.modo === 'en') txt = S.cmp === 'grupo' ? '▶ Recorrer el grupo' : '▶ Recorrer el periodo';
    else if (S.modo === 'ion') txt = '▶ Recorrer la serie';
    else if (S.modo === 'ei') {
        if (S.sel) txt = S.arrancado ? '↺ Devolverlo' : '▶ Arrancar el electrón';
        else if (S.q === 0) txt = '▶ Arrancar el electrón';
        else txt = S.q >= (EIS[S.A] || []).length ? '↺ Volver al átomo' : '▶ Seguir arrancando';
    } else txt = S.anadido ? '↺ Quitarlo' : '▶ Añadir un electrón';
    ba.querySelector('.txt-accion').textContent = txt;
    ba.disabled = (S.modo === 'ion' && !serieDe(S.A)) || (!!S.anim && !rec);
    ba.classList.toggle('activo', !!rec);
    actualizarRejilla();
    if (S.modo === 'en' && S.A === 9) RETOS_ESCENA.hecho('flúor');
    if (S.modo === 'ei' && S.cmp === 'periodo' && !S.sel && !S.q) { const b2 = elegidoB(); if (b2 && excepcionEI(Math.max(S.A, b2.Z))) RETOS_ESCENA.hecho('excepcion'); }
    $('btn-ampliar').setAttribute('aria-pressed', String(S.grande));
    $('btn-ampliar').setAttribute('aria-label', S.grande ? 'Reducir la gráfica' : 'Ampliar la gráfica');
    despertar();
}
let fraseHecha = '';
function escribirFrase() {
    let a, b;
    const m = S.modo;
    if (m === 'radio') { a = '<strong>Radio atómico</strong>: distancia del núcleo a la zona de los electrones más externos'; b = 'valor calculado (Clementi), el mismo de Configuración electrónica'; }
    else if (m === 'ion') { a = '<strong>Radio iónico</strong>: tamaño del ion en un cristal (Shannon, coordinación 6)'; b = '«su átomo» compara con el neutro (radio covalente, la misma clase de medida)'; }
    else if (m === 'ei') {
        if (S.sel) { a = `Electrón elegido: <strong>${S.sel} ${delN(S.A)}</strong>, ${S.sel === '1s' ? 'el más cercano al núcleo' : 'un electrón interior'}`; b = 'la tabla y la gráfica siguen mostrando la primera EI (el electrón más externo)'; }
        else if (S.q > 0) { a = `<strong>Energías de ionización sucesivas</strong> ${delN(S.A)}: arrancados ${S.q}`; b = 'cada electrón cuesta más; el salto grande llega al empezar un nivel interior'; }
        else { a = '<strong>Energía de ionización</strong>: la necesaria para arrancar un electrón a un átomo gaseoso'; b = 'toca un elemento de la tabla o un nivel de la escalera · teclado: ← → ↑ ↓'; }
    }
    else if (m === 'ae') { a = '<strong>Afinidad electrónica</strong>: energía liberada cuando un átomo gaseoso capta un electrón'; b = 'va al hueco libre de menor energía; si no se libera energía, el anión no es estable'; }
    else { a = '<strong>Electronegatividad</strong>: lo que un átomo atrae el par de electrones de un enlace'; b = 'escala de Pauling, sin unidades · el helio, el neón, el argón y el radón no tienen valor'; }
    const h = `${a}<br><em>${b}</em>`;
    if (h !== fraseHecha) { $('frase').innerHTML = h; fraseHecha = h; }
}
function cambiarModo(mo) {
    if (mo === S.modo) return;
    if (S.anim) S.anim = null;
    S.modo = mo; S.sel = null; S.q = 0; S.anadido = false; S.arrancado = false; S.sello = null;
    if (mo === 'ion' && ionDe(S.A) == null) S.A = 11;
    actualizarUI();
}
function cambiarCmp(v) {
    if (S.anim && S.anim.tipo === 'recorrer') S.anim = null;
    if (S.anim) return;
    if (S.modo === 'ion') S.cmpIon = v; else S.cmp = v;
    S.sel = null; S.q = 0; S.anadido = false; S.arrancado = false; S.sello = null;
    actualizarUI();
}
function elegirElemento(Z) {
    if (!elegible(Z)) return;
    if (S.anim) S.anim = null;
    S.A = Z; S.sel = null; S.q = 0; S.anadido = false; S.arrancado = false; S.sello = null;
    if (S.modo === 'ion' && S.cmpIon === 'iso' && !serieDe(Z)) S.cmpIon = ionDe(Z) != null ? 'atomo' : 'iso';
    actualizarUI();
    anunciar({ tag: 'el' + Z + Date.now(), txt: nombre(Z) + ', ' + valorTxt(Z) });
}
function moverA(d) {
    if (d === 'der' || d === 'izq') { let z = S.A + (d === 'der' ? 1 : -1); while (z >= 1 && z <= ZMAX && !elegible(z)) z += d === 'der' ? 1 : -1; if (z >= 1 && z <= ZMAX) elegirElemento(z); return; }
    const [r, c] = pos(S.A);
    for (let rr = r + (d === 'aba' ? 1 : -1); rr >= 1 && rr <= 7; rr += d === 'aba' ? 1 : -1) { const z = zEnPos(rr, c); if (z) { elegirElemento(z); return; } }
}
function colocarMandos() { colocarRejilla(); colocarAmpliar(); firmaNiveles = ''; }
function colocarAmpliar() {
    const b = $('btn-ampliar'); if (!b || !LAY) return;
    const r = LAY.gra;
    colocarSobreLienzo(b, { x: r.x + r.w - 42, y: r.y + 6, w: 32 }, CV_W, CV_H);
    b.style.height = (100 * 32 / CV_H) + '%';
}
function ampliarGrafica(si) {
    S.grande = si;
    $('rejilla').hidden = si;
    rehacerComposicion();
    colocarMandos();
    actualizarUI();
}

// ═════════ TABLA COMO REJILLA DE BOTONES (teclado, ratón y toque) ═════════
function crearRejilla() {
    const cont = $('rejilla');
    for (let Z = 1; Z <= ZMAX; Z++) {
        if (!elegible(Z)) continue;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'celda'; b.dataset.z = Z; b.tabIndex = -1;
        b.addEventListener('click', () => elegirElemento(Z));
        b.addEventListener('mouseenter', () => { S.hoverZ = Z; despertar(); });
        b.addEventListener('mouseleave', () => { if (S.hoverZ === Z) { S.hoverZ = null; despertar(); } });
        b.addEventListener('focus', () => { S.hoverZ = Z; despertar(); });
        b.addEventListener('blur', () => { if (S.hoverZ === Z) { S.hoverZ = null; despertar(); } });
        cont.appendChild(b);
    }
    cont.addEventListener('keydown', (e) => {
        const Z = +e.target.dataset.z; if (!Z) return;
        const [r, c] = pos(Z), d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        let rr = r, cc = c;
        for (let k = 0; k < 18; k++) {
            rr += d[0]; cc += d[1];
            if (rr < 1 || rr > 7 || cc < 1 || cc > 18) break;
            const z2 = zEnPos(rr, cc);
            if (z2) { enfocarCelda(z2); break; }
        }
    });
}
function enfocarCelda(Z) { const cont = $('rejilla'); cont.querySelectorAll('.celda').forEach(b => { b.tabIndex = +b.dataset.z === Z ? 0 : -1; }); const b = cont.querySelector(`[data-z="${Z}"]`); if (b) b.focus(); }
function colocarRejilla() {
    const cont = $('rejilla'); if (!cont || !LAY) return;
    const r = LAY.tab, G = geomTabla();
    colocarSobreLienzo(cont, { x: r.x, y: r.y, w: r.w }, CV_W, CV_H);
    cont.style.height = (100 * r.h / CV_H) + '%';
    cont.querySelectorAll('.celda').forEach(b => {
        const xy = celdaXY(+b.dataset.z);
        b.hidden = !xy; if (!xy) return;
        Object.assign(b.style, { left: (100 * (xy[0] - r.x) / r.w) + '%', top: (100 * (xy[1] - r.y) / r.h) + '%', width: (100 * G.cw / r.w) + '%', height: (100 * G.ch / r.h) + '%' });
    });
    actualizarRejilla();
}
function actualizarRejilla() {
    const cont = $('rejilla'); if (!cont) return;
    let alguno = false;
    cont.querySelectorAll('.celda').forEach(b => {
        const z = +b.dataset.z;
        b.setAttribute('aria-current', String(z === S.A));
        b.setAttribute('aria-label', nombre(z) + ', Z = ' + z + ': ' + valorTxt(z));
        if (b === document.activeElement) alguno = true;
    });
    if (!alguno) cont.querySelectorAll('.celda').forEach(b => { b.tabIndex = +b.dataset.z === S.A ? 0 : -1; });
}

// ═════════ PUNTERO SOBRE LA GRÁFICA ═════════
function puntoLienzo(ev) {
    const cv = document.querySelector('#canvas-container canvas'); if (!cv) return null;
    const r = cv.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * CV_W, (ev.clientY - r.top) / r.height * CV_H];
}
function zEnGrafica(p) {
    if (!GEO_G || !p) return null;
    const g = GEO_G, r = g.r;
    if (p[0] < r.x || p[0] > r.x + r.w || p[1] < r.y + 30 || p[1] > r.y + r.h) return null;
    let best = null, d = 1e9; g.zs.forEach(z => { const dd = Math.abs(g.X(z) - p[0]); if (dd < d) { d = dd; best = z; } });
    return d < 14 ? best : null;
}

function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-cmp-i]').forEach(b => b.addEventListener('click', () => cambiarCmp(b.dataset.cmp)));
    $('btn-accion').addEventListener('click', accion);
    $('btn-ampliar').addEventListener('click', () => ampliarGrafica(!S.grande));
    const cc = $('canvas-container');
    cc.addEventListener('pointermove', (e) => { const z = zEnGrafica(puntoLienzo(e)); if (z !== S.hoverG) { S.hoverG = z; despertar(); } });
    cc.addEventListener('pointerleave', () => { if (S.hoverG) { S.hoverG = null; despertar(); } });
    cc.addEventListener('click', (e) => { const z = zEnGrafica(puntoLienzo(e)); if (z) elegirElemento(z); });
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarEnlaceClase({ ruta: 'propiedades-periodicas', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', ['← →: elemento anterior o siguiente', '↑ ↓: subir o bajar en el grupo', 'Intro: el botón de acción (recorrer, arrancar, añadir)', 'En la tabla: flechas para moverse e Intro para elegir', 'En Ionización: Tab hasta los niveles de la escalera para elegir un electrón interior']);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.grande) { ampliarGrafica(false); return; }
        if (e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"], #rejilla, button')) return;
        const d = { ArrowRight: 'der', ArrowLeft: 'izq', ArrowDown: 'aba', ArrowUp: 'arr' }[e.key];
        if (d) { e.preventDefault(); moverA(d); }
        else if (e.key === 'Enter') { e.preventDefault(); accion(); }
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent && !x.disabled), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-propiedades-tema', b.dataset.theme); } catch (e) { /* nada */ } despertar(); }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
// ?modo=radio|ion|ionizacion|afinidad|electronegatividad&z=11 (o elemento=na)&comparar=periodo|grupo|ninguno|atomo|iso&electron=1s
const MODO_URL = { radio: 'radio', ion: 'ionico', ei: 'ionizacion', ae: 'afinidad', en: 'electronegatividad' };
function parametrosClase(p) {
    p.set('modo', MODO_URL[S.modo]);
    p.set('z', String(S.A));
    p.set('comparar', S.modo === 'ion' ? S.cmpIon : S.cmp);
    if (S.modo === 'ei' && S.sel) p.set('electron', S.sel);
}
function notaClase(partes) {
    const mods = { radio: 'Radio atómico', ion: 'Radio iónico', ei: 'Ionización', ae: 'Afinidad', en: 'Electronegatividad' };
    partes.push(mods[S.modo] + ' con ' + elN(S.A) + (S.modo === 'ei' && S.sel ? ' (electrón ' + S.sel + ')' : ''));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const zDe = (v) => { const n = parseInt(v, 10); if (n >= 1 && n <= ZMAX) return n; const i = SIM.findIndex(s => s.toLowerCase() === v); if (i >= 0 && i < ZMAX) return i + 1; const j = NOMBRE.indexOf(v); return j >= 0 && j < ZMAX ? j + 1 : null; };
    let z = null, cmp = null, el = null;
    aplicarParametrosUrl({
        tema: (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo: (v) => { const k = { radio: 'radio', atomico: 'radio', ionico: 'ion', ion: 'ion', ionizacion: 'ei', 'ionización': 'ei', ei: 'ei', afinidad: 'ae', ae: 'ae', electronegatividad: 'en', en: 'en' }[v]; if (k) cambiarModo(k); },
        z: (v) => { const n = zDe(v); if (n) z = n; },
        elemento: (v) => { const n = zDe(v); if (n) z = n; },
        comparar: (v) => { if (['periodo', 'grupo', 'ninguno', 'atomo', 'iso'].includes(v)) cmp = v; },
        electron: (v) => { el = v; },
        retos: (v) => { if (si(v)) abrirRetos(); },
    });
    if (z && elegible(z)) elegirElemento(z);
    if (cmp) { if (S.modo === 'ion' ? ['atomo', 'iso', 'ninguno'].includes(cmp) : ['periodo', 'grupo', 'ninguno'].includes(cmp)) cambiarCmp(cmp); }
    if (el && S.modo === 'ei' && nivelesEnergia(S.A).some(x => x.sb === el)) elegirNivel(el);
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}
