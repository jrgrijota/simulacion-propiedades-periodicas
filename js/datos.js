// ═══════════════════════════════════════════════════════════════════
//  DATOS DE «PROPIEDADES PERIÓDICAS»
//  Elementos, configuraciones (las mismas de Configuración electrónica:
//  orden de Moeller y excepciones del NIST) y las propiedades medidas.
//
//  Fuentes (se citan también en la ayuda de la escena):
//  · Radio atómico calculado: Clementi, Raimondi y Reinhardt (1967), el
//    mismo de Configuración electrónica.
//  · Radio covalente: Cordero et al., Dalton Trans. (2008).
//  · Radio iónico: Shannon, Acta Cryst. A32 (1976), coordinación 6
//    (N³⁻, coordinación 4).
//  · Energías de ionización: NIST Atomic Spectra Database.
//  · Electrones interiores: X-Ray Data Booklet (LBNL), tabla 1-1
//    (en eV; medidas en el sólido para los metales).
//  · Afinidad electrónica: tabla de valores medidos recopilada en
//    Wikipedia «Electron affinity (data page)» (NIST/JPCRD).
//  · Electronegatividad de Pauling: valores de Allred (1961) y
//    posteriores; los gases nobles más ligeros no tienen valor.
// ═══════════════════════════════════════════════════════════════════

const SIM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NOMBRE = ('hidrógeno helio litio berilio boro carbono nitrógeno oxígeno flúor neón sodio magnesio aluminio silicio fósforo azufre cloro argón ' +
    'potasio calcio escandio titanio vanadio cromo manganeso hierro cobalto níquel cobre cinc galio germanio arsénico selenio bromo kriptón ' +
    'rubidio estroncio itrio circonio niobio molibdeno tecnecio rutenio rodio paladio plata cadmio indio estaño antimonio telurio yodo xenón ' +
    'cesio bario lantano cerio praseodimio neodimio prometio samario europio gadolinio terbio disprosio holmio erbio tulio iterbio lutecio ' +
    'hafnio tantalio wolframio renio osmio iridio platino oro mercurio talio plomo bismuto polonio astato radón ' +
    'francio radio actinio torio protactinio uranio neptunio plutonio americio curio berkelio californio einstenio fermio mendelevio nobelio laurencio ' +
    'rutherfordio dubnio seaborgio bohrio hasio meitnerio darmstatio roentgenio copernicio nihonio flerovio moscovio livermorio teneso oganesón').split(' ');

// Orden de llenado (regla de Madelung, la del diagrama de Moeller)
const ORDEN = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 }, NORB = { s: 1, p: 3, d: 5, f: 7 };
const capDe = (sb) => CAP[sb[1]];
const nDe = (sb) => +sb[0];
const L_DE = { s: 0, p: 1, d: 2, f: 3 };
const GASES_NOBLES = [2, 10, 18, 36, 54, 86, 118];

// Configuraciones reales que no siguen el orden de Moeller (NIST). Solo se
// escriben los subniveles que cambian respecto a Moeller.
const EXCEPCIONES = {
    24: { '4s': 1, '3d': 5 },            // Cr  [Ar] 3d⁵ 4s¹
    29: { '4s': 1, '3d': 10 },           // Cu  [Ar] 3d¹⁰ 4s¹
    41: { '5s': 1, '4d': 4 },            // Nb  [Kr] 4d⁴ 5s¹
    42: { '5s': 1, '4d': 5 },            // Mo  [Kr] 4d⁵ 5s¹
    44: { '5s': 1, '4d': 7 },            // Ru  [Kr] 4d⁷ 5s¹
    45: { '5s': 1, '4d': 8 },            // Rh  [Kr] 4d⁸ 5s¹
    46: { '5s': 0, '4d': 10 },           // Pd  [Kr] 4d¹⁰
    47: { '5s': 1, '4d': 10 },           // Ag  [Kr] 4d¹⁰ 5s¹
    57: { '4f': 0, '5d': 1 },            // La  [Xe] 5d¹ 6s²
    58: { '4f': 1, '5d': 1 },            // Ce  [Xe] 4f¹ 5d¹ 6s²
    64: { '4f': 7, '5d': 1 },            // Gd  [Xe] 4f⁷ 5d¹ 6s²
    78: { '6s': 1, '5d': 9 },            // Pt  [Xe] 4f¹⁴ 5d⁹ 6s¹
    79: { '6s': 1, '5d': 10 },           // Au  [Xe] 4f¹⁴ 5d¹⁰ 6s¹
    89: { '5f': 0, '6d': 1 },            // Ac  [Rn] 6d¹ 7s²
    90: { '5f': 0, '6d': 2 },            // Th  [Rn] 6d² 7s²
    91: { '5f': 2, '6d': 1 },            // Pa  [Rn] 5f² 6d¹ 7s²
    92: { '5f': 3, '6d': 1 },            // U   [Rn] 5f³ 6d¹ 7s²
    93: { '5f': 4, '6d': 1 },            // Np  [Rn] 5f⁴ 6d¹ 7s²
    96: { '5f': 7, '6d': 1 },            // Cm  [Rn] 5f⁷ 6d¹ 7s²
    103: { '6d': 0, '7p': 1 },           // Lr  [Rn] 5f¹⁴ 7s² 7p¹
};
const PREVISTA_DESDE = 104;

// Configuración por el orden de Moeller con ne electrones: { '1s': 2, … }
function moeller(ne) {
    const c = {}; let q = ne;
    for (const sb of ORDEN) { if (q <= 0) break; const n = Math.min(q, capDe(sb)); c[sb] = n; q -= n; }
    return c;
}
// Subnivel en el que entra el electrón número ne según Moeller
function subDeMoeller(ne) {
    let q = ne;
    for (const sb of ORDEN) { q -= capDe(sb); if (q <= 0) return sb; }
    return '7p';
}
// Configuración real del átomo neutro
function configNeutra(Z) {
    const c = moeller(Z), ex = EXCEPCIONES[Z];
    if (ex) Object.entries(ex).forEach(([sb, n]) => { if (n) c[sb] = n; else delete c[sb]; });
    return c;
}
// Configuración de un ion de carga q (q > 0: cationes, q < 0: aniones)
// Cationes: salen primero los electrones de mayor n (y, a igual n, de mayor l):
// por eso los metales de transición pierden antes los 4s que los 3d.
// deMoeller: parte de la configuración que da el diagrama de Moeller (la de clase), no de la real
function configIon(Z, q, deMoeller) {
    const c = deMoeller ? moeller(Z) : configNeutra(Z);
    if (q > 0) {
        for (let k = 0; k < q; k++) {
            const sb = Object.keys(c).filter(s => c[s] > 0).sort((a, b) => nDe(b) - nDe(a) || L_DE[b[1]] - L_DE[a[1]])[0];
            if (!sb) break;
            c[sb]--; if (!c[sb]) delete c[sb];
        }
    } else if (q < 0) {
        for (let k = 0; k < -q; k++) {
            const sb = ORDEN.find(s => (c[s] || 0) < capDe(s));
            c[sb] = (c[sb] || 0) + 1;
        }
    }
    return c;
}
const totalE = (c) => Object.values(c).reduce((a, b) => a + b, 0);
// Lista ordenada [[sb, n], …] en el orden de llenado
const listaCfg = (c) => ORDEN.filter(sb => c[sb] > 0).map(sb => [sb, c[sb]]);
const igualCfg = (a, b) => ORDEN.every(sb => (a[sb] || 0) === (b[sb] || 0));

// Posición en la tabla: [fila, columna]; filas 8 y 9 = lantánidos y actínidos
function pos(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    const P = [[3, 10, 2], [11, 18, 3], [19, 36, 4], [37, 54, 5]];
    for (const [a, b, p] of P) if (Z >= a && Z <= b) { const i = Z - a; if (p <= 3) return [p, i < 2 ? i + 1 : i + 11]; return [p, i + 1]; }
    for (const [a, p] of [[55, 6], [87, 7]]) {
        if (Z < a || Z > a + 31) continue;
        const i = Z - a;
        if (i < 2) return [p, i + 1];
        if (i < 17) return [p + 2, i - 2 + 3];
        return [p, i - 14 + 1];
    }
    return [1, 1];
}
const periodo = (Z) => { const r = pos(Z)[0]; return r <= 7 ? r : r - 2; };
const grupoDe = (Z) => { const [r, c] = pos(Z); return r <= 7 ? c : null; };

// Último elemento que se puede elegir (radón). Los lantánidos y actínidos
// quedan plegados en la tabla, como en el boceto.
const ZMAX = 86;
const elegible = (Z) => Z >= 1 && Z <= ZMAX && !(Z >= 57 && Z <= 71);

// ── Radio atómico calculado (pm), Clementi et al. (1967) ──
const RADIO = [53,31,167,112,87,67,56,48,42,38,190,145,118,111,98,88,79,71,243,194,184,176,171,166,161,156,152,149,145,142,136,125,114,103,94,88,
 265,219,212,206,198,190,183,178,173,169,165,161,156,145,133,123,115,108,298,253,226,210,247,206,205,238,231,233,225,228,226,226,222,222,217,
 208,200,193,188,185,180,177,174,171,156,154,143,135,127,120];

// ── Radio covalente (pm), Cordero et al. (2008). Mn, Fe y Co: bajo espín ──
const COV = [31,28,128,96,84,76,71,66,57,58,166,141,121,111,107,105,102,106,203,176,170,160,153,139,139,132,126,124,132,122,122,120,119,120,120,116,
 220,195,190,175,164,154,147,146,142,139,145,144,142,139,139,138,139,140,244,215,207,204,203,201,199,198,198,196,194,192,192,189,190,187,187,
 175,170,162,151,144,141,136,136,132,145,146,148,140,150,150];

// ── Ion más habitual y su radio iónico (pm), Shannon (1976), coordinación 6 ──
// [carga, radio]. Sin entrada: no forma un ion simple habitual (enlace covalente o gas noble).
const ION = {
  3: [1, 76], 4: [2, 45], 7: [-3, 146], 8: [-2, 140], 9: [-1, 133],
  11: [1, 102], 12: [2, 72], 13: [3, 53.5], 16: [-2, 184], 17: [-1, 181],
  19: [1, 138], 20: [2, 100], 21: [3, 74.5], 22: [4, 60.5], 23: [3, 64], 24: [3, 61.5], 25: [2, 83], 26: [2, 78], 27: [2, 74.5], 28: [2, 69], 29: [2, 73], 30: [2, 74],
  31: [3, 62], 34: [-2, 198], 35: [-1, 196],
  37: [1, 152], 38: [2, 118], 39: [3, 90], 40: [4, 72], 46: [2, 86], 47: [1, 115], 48: [2, 95], 49: [3, 80], 50: [4, 69], 52: [-2, 221], 53: [-1, 220],
  55: [1, 167], 56: [2, 135], 72: [4, 71], 78: [2, 80], 79: [3, 85], 80: [2, 102], 81: [1, 150], 82: [2, 119], 83: [3, 103],
};
// Iones con los que se forma la serie isoelectrónica de la tarjeta central (carga, radio)
const SERIES_ISO = [
  [[3, 1, 76], [4, 2, 45]],                                                 // 2 e⁻, como el helio
  [[7, -3, 146], [8, -2, 140], [9, -1, 133], [11, 1, 102], [12, 2, 72], [13, 3, 53.5]],   // 10 e⁻, como el neón
  [[16, -2, 184], [17, -1, 181], [19, 1, 138], [20, 2, 100], [21, 3, 74.5]],              // 18 e⁻, como el argón
  [[34, -2, 198], [35, -1, 196], [37, 1, 152], [38, 2, 118], [39, 3, 90]],                 // 36 e⁻, como el kriptón
  [[52, -2, 221], [53, -1, 220], [55, 1, 167], [56, 2, 135]],                             // 54 e⁻, como el xenón
];
const RION = Array.from({ length: ZMAX }, (_, i) => ION[i + 1] ? ION[i + 1][1] : null);

// ── Primera energía de ionización (kJ/mol), NIST ──
const EI = [1312.0,2372.3,520.2,899.5,800.6,1086.5,1402.3,1313.9,1681.0,2080.7,495.8,737.7,577.5,786.5,1011.8,999.6,1251.2,1520.6,418.8,589.8,
 633.1,658.8,650.9,652.9,717.3,762.5,760.4,737.1,745.5,906.4,578.8,762.2,947.0,941.0,1139.9,1350.8,403.0,549.5,600,640.1,
 652.1,684.3,702,710.2,719.7,804.4,731.0,867.8,558.3,708.6,834,869.3,1008.4,1170.4,375.7,502.9,538.1,534.4,527,533.1,
 540,544.5,547.1,593.4,565.8,573.0,581.0,589.3,596.7,603.4,523.5,658.5,761,770,760,840,880,870,890.1,1007.1,
 589.4,715.6,703,812.1,899.0,1037];

// ── Energías de ionización sucesivas (kJ/mol), NIST, hasta el kriptón ──
const EIS = {
 1:[1312.0], 2:[2372.3,5250.5], 3:[520.2,7298.1,11815.0], 4:[899.5,1757.1,14848.7,21006.6], 5:[800.6,2427.1,3659.7,25025.8,32826.7],
 6:[1086.5,2352.6,4620.5,6222.7,37831,47277.0], 7:[1402.3,2856,4578.1,7475.0,9444.9,53266.6,64360], 8:[1313.9,3388.3,5300.5,7469.2,10989.5,13326.5,71330,84078.0],
 9:[1681.0,3374.2,6050.4,8407.7,11022.7,15164.1,17868,92038.1,106434.3], 10:[2080.7,3952.3,6122,9371,12177,15238.9,19999.0,23069.5,115379.5,131432],
 11:[495.8,4562,6910.3,9543,13354,16613,20117,25496,28932,141362], 12:[737.7,1450.7,7732.7,10542.5,13630,18020,21711,25661,31653,35458],
 13:[577.5,1816.7,2744.8,11577,14842,18379,23326,27465,31853,38473], 14:[786.5,1577.1,3231.6,4355.5,16091,19805,23780,29287,33878,38726],
 15:[1011.8,1907,2914.1,4963.6,6273.9,21267,25431,29872,35905,40950], 16:[999.6,2252,3357,4556,7004.3,8495.8,27107,31719,36621,43177],
 17:[1251.2,2298,3822,5158.6,6542,9362,11018,33604,38600,43961], 18:[1520.6,2665.8,3931,5771,7238,8781,11995,13842,40760,46186],
 19:[418.8,3052,4420,5877,7975,9590,11343,14944,16963.7,48610], 20:[589.8,1145.4,4912.4,6491,8153,10496,12270,14206,18191,20385],
 21:[633.1,1235.0,2388.6,7090.6,8843,10679,13310,15250,17370,21726], 22:[658.8,1309.8,2652.5,4174.6,9581,11533,13590,16440,18530,20833],
 23:[650.9,1414,2830,4507,6298.7,12363,14530,16730,19860,22240], 24:[652.9,1590.6,2987,4743,6702,8744.9,15455,17820,20190,23580],
 25:[717.3,1509.0,3248,4940,6990,9220,11500,18770,21400,23960], 26:[762.5,1561.9,2957,5290,7240,9560,12060,14580,22540,25290],
 27:[760.4,1648,3232,4950,7670,9840,12440,15230,17959,26570], 28:[737.1,1753.0,3395,5300,7339,10400,12800,15600,18600,21670],
 29:[745.5,1957.9,3555,5536,7700,9900,13400,16000,19200,22400], 30:[906.4,1733.3,3833,5731,7970,10400,12900,16800,19600,23000],
 31:[578.8,1979.3,2963,6180], 32:[762.2,1537.5,3302.1,4411,9020], 33:[947.0,1798,2735,4837,6043,12310], 34:[941.0,2045,2973.7,4144,6590,7880,14990],
 35:[1139.9,2103,3470,4560,5760,8550,9940,18600], 36:[1350.8,2350.4,3565,5070,6240,7570,10710,12138,22274,25880],
};

// ── Energía de enlace de los electrones interiores (eV), X-Ray Data Booklet, tabla 1-1 ──
// Para cada elemento, hasta el kriptón: 1s, 2s, 2p, 3s, 3p, 3d, 4s, 4p (2p = 2p₃/₂; 3p = 3p₃/₂; 3d = 3d₅/₂). null = sin medida.
const XDB_SUB = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];
const XDB = {
 3:[54.7], 4:[111.5], 5:[188], 6:[284.2], 7:[409.9,37.3], 8:[543.1,41.6], 9:[696.7], 10:[870.2,48.5,21.6],
 11:[1070.8,63.5,30.81], 12:[1303.0,88.7,49.50], 13:[1559.6,117.8,72.55], 14:[1839,149.7,99.42], 15:[2145.5,189,135], 16:[2472,230.9,162.5], 17:[2822.4,270,200],
 18:[3205.9,326.3,248.4,29.3,15.7], 19:[3608.4,378.6,294.6,34.8,18.3], 20:[4038.5,438.4,346.2,44.3,25.4], 21:[4492,498.0,398.7,51.1,28.3],
 22:[4966,560.9,453.8,58.7,32.6], 23:[5465,626.7,512.1,66.3,37.2], 24:[5989,696.0,574.1,74.1,42.2], 25:[6539,769.1,638.7,82.3,47.2],
 26:[7112,844.6,706.8,91.3,52.7], 27:[7709,925.1,778.1,101.0,59.9], 28:[8333,1008.6,852.7,110.8,66.2], 29:[8979,1096.7,932.7,122.5,75.1],
 30:[9659,1196.2,1021.8,139.8,88.6,10.1], 31:[10367,1299.0,1116.4,159.5,100.0,18.7], 32:[11103,1414.6,1217.0,180.1,120.8,29.2],
 33:[11867,1527.0,1323.6,204.7,141.2,41.7], 34:[12658,1652.0,1433.9,229.6,160.7,54.6], 35:[13474,1782,1550,257,182,69],
 36:[14326,1921,1678.4,292.8,214.4,93.8,27.5,14.1],
};
const EV_KJ = 96.485;   // 1 eV por átomo = 96,485 kJ/mol

// ── Afinidad electrónica (kJ/mol que SE LIBERAN al captar un electrón) ──
// null: el anión no es estable (no se libera energía: el electrón no se queda).
const AE = [72.8,null,59.6,null,27.0,121.8,null,141.0,328.2,null,52.9,null,41.8,134.1,72.0,200.4,348.6,null,48.4,2.37,
 17.3,7.3,50.9,65.2,null,14.8,63.9,111.7,119.2,null,29.1,118.9,77.6,195.0,324.5,null,46.9,5.0,30.0,41.8,
 88.5,72.1,53,101.0,110.3,54.2,125.9,null,37.0,107.3,101.1,190.2,295.2,null,45.5,14.0,53.8,
 57.9,10.5,9.4,12.5,15.6,11.2,20.5,12.7,1.5,32.6,30.1,99,null,23.0,
 17.2,31.7,78.8,5.8,104.0,150.9,205.0,222.7,null,30.9,34.4,90.9,136,233.1,null];
// Elementos con afinidad que no se ha medido (calculada o estimada): se avisa en la ayuda
const AE_CALCULADA = [43, 84];

// ── Electronegatividad de Pauling (sin unidades). null: sin valor ──
const EN = [2.20,null,0.98,1.57,2.04,2.55,3.04,3.44,3.98,null,0.93,1.31,1.61,1.90,2.19,2.58,3.16,null,0.82,1.00,
 1.36,1.54,1.63,1.66,1.55,1.83,1.88,1.91,1.90,1.65,1.81,2.01,2.18,2.55,2.96,3.00,0.82,0.95,1.22,1.33,
 1.6,2.16,1.9,2.2,2.28,2.20,1.93,1.69,1.78,1.96,2.05,2.1,2.66,2.6,0.79,0.89,1.10,
 1.12,1.13,1.14,1.13,1.17,1.2,1.20,1.1,1.22,1.23,1.24,1.25,1.1,1.27,
 1.3,1.5,2.36,1.9,2.2,2.20,2.28,2.54,2.00,1.62,2.33,2.02,2.0,2.2,null];

// Comprobación de longitudes al cargar (solo avisa en la consola de quien desarrolla)
[['RADIO', RADIO], ['COV', COV], ['EI', EI], ['AE', AE], ['EN', EN]].forEach(([n, a]) => { if (a.length !== ZMAX) console.warn(n, a.length); });
