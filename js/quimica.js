// ═══════════════════════════════════════════════════════════════════
//  QUÍMICA DE «PROPIEDADES PERIÓDICAS»
//  Reglas de Slater (apantallamiento y carga efectiva), radios de los
//  niveles para el dibujo, electrón que sale y hueco al que llega, vecinos
//  en la tabla. Las energías NO se calculan con el modelo: son siempre las
//  medidas (js/datos.js). El modelo solo explica por qué cambian.
// ═══════════════════════════════════════════════════════════════════

const A0 = 52.9;                                   // radio de Bohr (pm)
const N_EF = { 1: 1, 2: 2, 3: 3, 4: 3.7, 5: 4.0, 6: 4.2, 7: 4.4 };   // número cuántico efectivo de Slater
const L_ORD = { s: 0, p: 1, d: 2, f: 3 };
const nDe_ = (sb) => +sb[0];

// Configuración de una especie: Z protones y Z − q electrones (q > 0 catión)
const cfgDe = (Z, q = 0) => configIon(Z, q);
const lista = (c) => ORDEN.filter(sb => c[sb] > 0).map(sb => [sb, c[sb]]);
const nMax = (c) => Math.max(...Object.keys(c).filter(s => c[s] > 0).map(nDe_));
function porNivel(c) { const r = {}; Object.keys(c).forEach(sb => { if (c[sb] > 0) r[nDe_(sb)] = (r[nDe_(sb)] || 0) + c[sb]; }); return r; }
const cfgTxt = (c) => lista(c).map(([sb, k]) => sb + supN(k)).join(' ');
// Configuración abreviada con el gas noble anterior: [Ne] 3s¹
function cfgCorta(c) {
    const ne = totalE(c);
    const gn = [86, 54, 36, 18, 10, 2].find(g => g < ne && lista(c).slice(0, lista(moeller(g)).length).every(([sb, k], i) => { const m = lista(moeller(g))[i]; return m && m[0] === sb && m[1] === k; }));
    if (!gn) return cfgTxt(c);
    const base = moeller(gn), resto = {};
    Object.keys(c).forEach(sb => { const d = c[sb] - (base[sb] || 0); if (d > 0) resto[sb] = d; });
    const orden = Object.keys(resto).sort((a, b) => nDe_(a) - nDe_(b) || L_ORD[a[1]] - L_ORD[b[1]]);
    return '[' + SIM[gn - 1] + '] ' + orden.map(sb => sb + supN(resto[sb])).join(' ');
}

// ── Reglas de Slater ──
// Grupos: (1s) (2s 2p) (3s 3p) (3d) (4s 4p) (4d) (4f) (5s 5p) …
const GRP = (sb) => (sb[1] === 's' || sb[1] === 'p') ? sb[0] + 'sp' : sb[0] + sb[1];
const ORDEN_GRUPO = ['1sp', '2sp', '3sp', '3d', '4sp', '4d', '4f', '5sp', '5d', '5f', '6sp', '6d', '7sp'];
// Apantallamiento que nota un electrón del subnivel sb (la configuración ya lo incluye).
// Devuelve las aportaciones agrupadas para dibujar «la cuenta de la carga».
function slater(Z, c, sb) {
    const g = GRP(sb), n = nDe_(sb), sp = 'sp'.includes(sb[1]), ig = ORDEN_GRUPO.indexOf(g);
    const partes = [];
    lista(c).forEach(([s2, k]) => {
        let cnt = k; if (s2 === sb) cnt--; if (cnt <= 0) return;
        const g2 = GRP(s2), n2 = nDe_(s2), i2 = ORDEN_GRUPO.indexOf(g2);
        let f, tipo = 'interior';
        if (g2 === g) { f = g === '1sp' ? 0.30 : 0.35; tipo = 'mismo'; }
        else if (i2 > ig) return;                       // los de fuera no apantallan
        else if (sp) f = n2 === n - 1 ? 0.85 : n2 < n - 1 ? 1.00 : 0.35;
        else f = 1.00;
        partes.push({ n: n2, k: f, cnt, tipo, sb: s2 });
    });
    partes.sort((a, b) => a.n - b.n || (a.tipo === 'mismo') - (b.tipo === 'mismo'));
    const S = partes.reduce((a, p) => a + p.k * p.cnt, 0);
    return { partes, S: Math.round(S * 100) / 100, zef: Math.round((Z - S) * 100) / 100 };
}
const zefDe = (Z, c, sb) => slater(Z, c, sb);

// Subnivel del que sale el primer electrón: mayor n y, a igual n, mayor l
function subSale(c) { return Object.keys(c).filter(s => c[s] > 0).sort((a, b) => nDe_(b) - nDe_(a) || L_ORD[b[1]] - L_ORD[a[1]])[0]; }
// Subnivel al que llega un electrón nuevo: el hueco libre de menor energía
function subLlega(c) { return ORDEN.find(s => (c[s] || 0) < CAP[s[1]]); }
// Radio «de Bohr» de un nivel con la carga que siente: r ≈ n*² · a₀ / Z_ef
function radioNivel(Z, c, n) {
    const subs = lista(c).filter(([sb]) => nDe_(sb) === n);
    if (!subs.length) return null;
    const sb = subs.sort((a, b) => L_ORD[b[0][1]] - L_ORD[a[0][1]])[0][0];
    const z = zefDe(Z, c, sb).zef;
    return N_EF[n] * N_EF[n] * A0 / Math.max(0.5, z);
}

// ── Especie que se dibuja ──
// tipo del radio exterior: 'atomico' (Clementi), 'cov' (covalente) o 'ion' (Shannon)
function especie(Z, q = 0, tipo = 'atomico') {
    const c = cfgDe(Z, q), nm = nMax(c), r = {};
    for (let n = 1; n <= nm; n++) r[n] = radioNivel(Z, c, n);
    let rExt = tipo === 'cov' ? COV[Z - 1] : RADIO[Z - 1];
    let estimado = false;
    if (q !== 0 && tipo !== 'escalado' && ION[Z] && ION[Z][0] === q) rExt = ION[Z][1];
    else if (q !== 0) {   // sin dato medido (iones sucesivos): se escala el radio del átomo con el de Slater
        const c0 = cfgDe(Z, 0), r0 = radioNivel(Z, c0, nMax(c0)), r1 = radioNivel(Z, c, nm);
        if (r0 && r1) { rExt = rExt * r1 / r0; estimado = true; }
    }
    r[nm] = rExt;
    for (let n = nm - 1; n >= 1; n--) if (r[n] != null && r[n] > r[n + 1] * 0.78) r[n] = r[n + 1] * 0.78;   // el dibujo nunca invierte el orden
    return { Z, q, c, nm, r, rExt, estimado, sale: subSale(c) };
}
// Interior que se dibuja como una esfera: electrones por debajo del último nivel
const internos = (e) => totalE(e.c) - (porNivel(e.c)[e.nm] || 0);

// ── Vecinos en la tabla ──
function zEnPos(r, col) { for (let z = 1; z <= ZMAX; z++) { if (!elegible(z)) continue; const p = pos(z); if (p[0] === r && p[1] === col) return z; } return 0; }
// Siguiente en el periodo (o el anterior si es el último)
function vecinoPeriodo(Z) {
    const per = periodo(Z);
    let z = Z + 1; while (z <= ZMAX && !elegible(z)) z++;
    if (z <= ZMAX && periodo(z) === per) return { Z: z, dir: 1 };
    z = Z - 1; while (z >= 1 && !elegible(z)) z--;
    return z >= 1 && periodo(z) === per ? { Z: z, dir: -1 } : null;
}
// Siguiente en el grupo (debajo) o el de encima si no hay
function vecinoGrupo(Z) {
    const [r, col] = pos(Z);
    for (let rr = r + 1; rr <= 7; rr++) { const z = zEnPos(rr, col); if (z) return { Z: z, dir: 1 }; }
    for (let rr = r - 1; rr >= 1; rr--) { const z = zEnPos(rr, col); if (z) return { Z: z, dir: -1 }; }
    return null;
}
// Elementos del periodo o del grupo de Z, en orden (para «Recorrer»)
function filaDe(Z) { const p = periodo(Z), r = []; for (let z = 1; z <= ZMAX; z++) if (elegible(z) && periodo(z) === p) r.push(z); return r; }
function columnaDe(Z) { const col = pos(Z)[1], r = []; for (let rr = 1; rr <= 7; rr++) { const z = zEnPos(rr, col); if (z) r.push(z); } return r; }
// Serie isoelectrónica del ion habitual de Z: { serie, i }
function serieDe(Z) {
    for (const s of SERIES_ISO) { const i = s.findIndex(([z]) => z === Z); if (i >= 0) return { serie: s, i }; }
    return null;
}

// ── Energías de los subniveles de un átomo neutro (kJ/mol), para la escalera ──
// El más externo: la primera energía de ionización (NIST, átomo gaseoso).
// Los interiores: X-Ray Data Booklet (solo hasta el kriptón).
function nivelesEnergia(Z) {
    const c = cfgDe(Z, 0), sale = subSale(c), out = [];
    lista(c).forEach(([sb, k]) => {
        let E = null, fuente = 'rx';
        if (sb === sale) { E = EI[Z - 1]; fuente = 'nist'; }
        else if (XDB[Z]) { const i = XDB_SUB.indexOf(sb), v = XDB[Z][i]; if (v != null) E = v * EV_KJ; }
        if (E != null) out.push({ sb, k, E, fuente });
    });
    return out.sort((a, b) => a.E - b.E);
}
// Orden en que salen los electrones al ionizar paso a paso: [sb del 1.º, del 2.º, …]
function ordenSalida(Z, n) {
    const r = []; for (let q = 0; q < n; q++) r.push(subSale(cfgDe(Z, q)));
    return r;
}
// ¿El electrón q+1 sale de un nivel más interno que el q? (salto grande)
function esSalto(Z, q) {
    if (q < 1) return false;
    const o = ordenSalida(Z, q + 1);
    return nDe_(o[q]) < nDe_(o[q - 1]);
}
// Excepciones de la primera energía de ionización en un periodo (bloque p: p¹ y p⁴)
function excepcionEI(Z) {
    if (Z < 2 || !elegible(Z - 1) || periodo(Z - 1) !== periodo(Z)) return false;
    if (EI[Z - 1] >= EI[Z - 2]) return false;
    const c = cfgDe(Z, 0), sb = subSale(c);
    return sb[1] === 'p' && (c[sb] === 1 || c[sb] === 4);
}
// Clase de anión inestable: 'nivel' (gas noble), 'subnivel' (s² lleno o d¹⁰ s²), 'semilleno' (p³, d⁵ s²)
function claseInestable(Z) {
    if (AE[Z - 1] != null) return null;
    const c = cfgDe(Z, 0), llega = subLlega(c);
    if (GASES_NOBLES.includes(Z)) return 'nivel';
    if (c[llega] && c[llega] > 0) return 'semilleno';
    return 'subnivel';
}
