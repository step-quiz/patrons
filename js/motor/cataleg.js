/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/motor/cataleg.js
 * ROL: Els nou patrons. Cada patró sap dibuixar la figura n: torna les seves
 *      peces, i cada peça diu a quin ÀTOM pertany (la part més petita de la
 *      figura que té sentit). Tot el que el web sap d'un patró surt d'aquí.
 * ARQUITECTURA: Pur, sense DOM. Coordenades: x a la dreta, y amunt, 1 = una
 *   casella. Peces: { t, id, a (àtom), … }
 *     t 'p' escuradent { x1, y1, x2, y2 } · 'r' rajola, 'f' fitxa, 'c' cadira { x, y }
 *   Camps d'un patró:
 *     id, nom, grup (1 a 3), peca [singular, plural], genere 'm' | 'f'
 *     total     l'expressió del nombre de peces
 *     figura(n) les peces de la figura n
 *     fons(n)   el que hi ha dibuixat i no es compta (taules, aigua)
 *     posada    true si al pas 1 la figura 3 ja hi és; false si només hi ha el fons
 *     graella   on es poden posar peces al pas 1 (vegeu llocs())
 *     maneres   les que es poden pintar: { expr, parts: [[expressió, àtoms], …] }
 *     llunya    la figura del pas 2 (20, o 10 si cada vegada creix més)
 *     si, no    pas 6: si = [peces, figura]; no = un nombre de peces impossible
 *     perque    per què no: { a, k }: a·n hauria de ser k, que no és múltiple de a;
 *               { s, v, m, p, q, r }: s hauria de fer v, però m·p és massa petit i
 *               q·r, que és el següent, massa gran
 *     obert     false = encara en proves (?tots=1 el mostra)
 *     dues      true = no es pinta per parts (l'escala): al pas 3 se n'ajunten dues
 *               d'iguals, i al 4 s'escriu primer quantes en tenen entre totes dues.
 *               copia(n) és la segona, girada; rect, el rectangle que fan totes dues,
 *               com un patró més (el pinta el pas 5)
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Cataleg = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const H = Math.sqrt(3) / 2; // alçada d'un triangle equilàter de costat 1

    const rang = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
    const pal = (id, a, x1, y1, x2, y2) => ({ t: 'p', id, a, x1, y1, x2, y2 });
    const cas = (t, id, a, x, y) => ({ t, id, a, x, y });

    const LLISTA = [
        // ── Grup 1 · Escuradents i cadires ────────────────────────────────────
        {
            id: 'fila',
            nom: 'Fila de quadrats',
            grup: 1,
            obert: true,
            peca: ['escuradent', 'escuradents'],
            genere: 'm',
            total: '3n + 1',
            posada: true,
            graella: { tipus: 'quadrats', x: [-1, 6], y: [-1, 2] },
            // v0 és el primer vertical; el primer quadrat té àtoms propis (v1, b1, t1) perquè hi ha qui el veu sencer
            figura(n) {
                const o = [pal('v0', 'v0', 0, 0, 0, 1)];
                rang(1, n).forEach(i => {
                    const k = i === 1 ? '1' : 'r';
                    o.push(
                        pal('b' + i, 'b' + k, i - 1, 0, i, 0),
                        pal('t' + i, 't' + k, i - 1, 1, i, 1),
                        pal('v' + i, 'v' + k, i, 0, i, 1)
                    );
                });
                return o;
            },
            maneres: [
                { expr: '1 + 3n', parts: [['1', ['v0']], ['3n', ['v1', 'b1', 't1', 'vr', 'br', 'tr']]] },
                { expr: '4 + 3(n − 1)', parts: [['4', ['v0', 'v1', 'b1', 't1']], ['3(n − 1)', ['vr', 'br', 'tr']]] },
                { expr: '(n + 1) + 2n', parts: [['n + 1', ['v0', 'v1', 'vr']], ['2n', ['b1', 't1', 'br', 'tr']]] },
            ],
            llunya: 20,
            si: [76, 25],
            no: 90,
            perque: { a: 3, k: 89 },
        },
        {
            id: 'triangles',
            nom: 'Cadena de triangles',
            grup: 1,
            obert: false,
            peca: ['escuradent', 'escuradents'],
            genere: 'm',
            total: '2n + 1',
            posada: true,
            graella: { tipus: 'triangles', x: [-1, 3], y: [0, 2] },
            figura(n) {
                const V = k => [k / 2, k % 2 ? H : 0];
                const o = [];
                rang(0, n).forEach(k => o.push(pal('s' + k, k < 2 ? 's' + k : 'sr', ...V(k), ...V(k + 1))));
                rang(1, n).forEach(i => o.push(pal('h' + i, i === 1 ? 'h1' : 'hr', ...V(i - 1), ...V(i + 1))));
                return o;
            },
            maneres: [
                { expr: '1 + 2n', parts: [['1', ['s0']], ['2n', ['s1', 'h1', 'sr', 'hr']]] },
                { expr: '3 + 2(n − 1)', parts: [['3', ['s0', 's1', 'h1']], ['2(n − 1)', ['sr', 'hr']]] },
                { expr: '(n + 1) + n', parts: [['n + 1', ['s0', 's1', 'sr']], ['n', ['h1', 'hr']]] },
            ],
            llunya: 20,
            si: [57, 28],
            no: 40,
            perque: { a: 2, k: 39 },
        },
        {
            id: 'taules',
            nom: 'Taules i cadires',
            grup: 1,
            obert: false,
            peca: ['cadira', 'cadires'],
            genere: 'f',
            total: '2n + 2',
            posada: false,
            graella: { tipus: 'taules' },
            fons: n => rang(1, n).map(i => ({ t: 'taula', x: i - 0.5, y: 0.5 })),
            figura(n) {
                const o = [cas('c', 'l', 'l', -0.36, 0.5), cas('c', 'r', 'r', n + 0.36, 0.5)];
                rang(1, n).forEach(i =>
                    o.push(cas('c', 'u' + i, 'u', i - 0.5, 1.36), cas('c', 'd' + i, 'd', i - 0.5, -0.36))
                );
                return o;
            },
            maneres: [
                { expr: '2n + 2', parts: [['2n', ['u', 'd']], ['2', ['l', 'r']]] },
                { expr: '2(n + 1)', parts: [['n + 1', ['l', 'u']], ['n + 1', ['r', 'd']]] },
            ],
            llunya: 20,
            si: [50, 24],
            no: 35,
            perque: { a: 2, k: 33 },
        },
        // ── Grup 2 · Rajoles i fitxes ─────────────────────────────────────────
        {
            id: 'creu',
            nom: 'La creu',
            grup: 2,
            obert: false,
            peca: ['rajola', 'rajoles'],
            genere: 'f',
            total: '4n + 1',
            posada: true,
            graella: { tipus: 'caselles', x: [-5, 5], y: [-5, 5] },
            figura(n) {
                const o = [cas('r', 'c', 'c', 0, 0)];
                rang(1, n).forEach(i =>
                    o.push(
                        cas('r', 'e' + i, 'e', i, 0),
                        cas('r', 'o' + i, 'o', -i, 0),
                        cas('r', 'n' + i, 'n', 0, i),
                        cas('r', 's' + i, 's', 0, -i)
                    )
                );
                return o;
            },
            maneres: [
                { expr: '1 + 4n', parts: [['1', ['c']], ['4n', ['e', 'o', 'n', 's']]] },
                { expr: '(2n + 1) + 2n', parts: [['2n + 1', ['c', 'e', 'o']], ['2n', ['n', 's']]] },
            ],
            llunya: 20,
            si: [101, 25],
            no: 150,
            perque: { a: 4, k: 149 },
        },
        {
            id: 'files',
            nom: 'Dues files',
            grup: 2,
            obert: false,
            peca: ['fitxa', 'fitxes'],
            genere: 'f',
            total: '2n − 1',
            posada: true,
            graella: { tipus: 'caselles', x: [0, 6], y: [-1, 2] },
            figura(n) {
                const o = rang(1, n).map(i => cas('f', 'b' + i, i === n ? 'bu' : 'b', i, 0));
                rang(1, n - 1).forEach(i => o.push(cas('f', 't' + i, 't', i, 1)));
                return o;
            },
            maneres: [
                { expr: 'n + (n − 1)', parts: [['n', ['b', 'bu']], ['n − 1', ['t']]] },
                { expr: '1 + 2(n − 1)', parts: [['1', ['bu']], ['2(n − 1)', ['b', 't']]] },
            ],
            llunya: 20,
            si: [75, 38],
            no: 64,
            perque: { a: 2, k: 65 },
        },
        {
            id: 'piscina',
            nom: 'La piscina',
            grup: 2,
            obert: false,
            peca: ['rajola', 'rajoles'],
            genere: 'f',
            total: '4n + 4',
            posada: false,
            graella: { tipus: 'caselles', x: [-1, 6], y: [-1, 6] },
            fons: n => [{ t: 'aigua', x: 1, y: 1, w: n, h: n }],
            figura(n) {
                const m = n + 1;
                const o = [
                    cas('r', 'c1', 'c1', 0, m),
                    cas('r', 'c2', 'c2', m, m),
                    cas('r', 'c3', 'c3', m, 0),
                    cas('r', 'c4', 'c4', 0, 0),
                ];
                rang(1, n).forEach(i =>
                    o.push(
                        cas('r', 't' + i, 't', i, m),
                        cas('r', 'd' + i, 'd', m, i),
                        cas('r', 'b' + i, 'b', i, 0),
                        cas('r', 'e' + i, 'e', 0, i)
                    )
                );
                return o;
            },
            maneres: [
                { expr: '4 + 4n', parts: [['4', ['c1', 'c2', 'c3', 'c4']], ['4n', ['t', 'd', 'b', 'e']]] },
                {
                    expr: '4(n + 1)',
                    parts: [['n + 1', ['c1', 't']], ['n + 1', ['c2', 'd']], ['n + 1', ['c3', 'b']], ['n + 1', ['c4', 'e']]],
                },
                {
                    expr: '2(n + 2) + 2n',
                    parts: [['2(n + 2)', ['c1', 't', 'c2', 'c3', 'b', 'c4']], ['2n', ['d', 'e']]],
                },
            ],
            llunya: 20,
            si: [100, 24],
            no: 90,
            perque: { a: 4, k: 86 },
        },
        // ── Grup 3 · Cada vegada creixen més ──────────────────────────────────
        {
            id: 'rectangle',
            nom: 'El rectangle',
            grup: 3,
            obert: false,
            peca: ['rajola', 'rajoles'],
            genere: 'f',
            total: 'n(n + 1)',
            posada: true,
            graella: { tipus: 'caselles', x: [0, 6], y: [0, 5] },
            figura(n) {
                const o = [];
                rang(1, n).forEach(f =>
                    rang(1, n + 1).forEach(c => o.push(cas('r', f + '.' + c, c === n + 1 ? 'u' : c === 1 ? 'p' : 'm', c, f)))
                );
                return o;
            },
            maneres: [
                { expr: 'n² + n', parts: [['n²', ['p', 'm']], ['n', ['u']]] },
                { expr: 'n(n + 1)', parts: [['n(n + 1)', ['p', 'm', 'u']]] },
            ],
            llunya: 10,
            si: [156, 12],
            no: 100,
            perque: { m: 9, p: 10, q: 10, r: 11, s: 'n(n + 1)', v: 100 },
        },
        {
            id: 'mossegat',
            nom: 'El quadrat mossegat',
            grup: 3,
            obert: false,
            peca: ['rajola', 'rajoles'],
            genere: 'f',
            total: '(n + 1)² − 1',
            posada: true,
            graella: { tipus: 'caselles', x: [-1, 5], y: [-1, 5] },
            figura(n) {
                const o = [];
                rang(0, n).forEach(y =>
                    rang(0, n).forEach(x => {
                        if (x === n && y === n) return;
                        o.push(cas('r', x + '.' + y, x === n ? 'd' : y === n ? 't' : 'q', x, y));
                    })
                );
                return o;
            },
            maneres: [
                { expr: 'n² + 2n', parts: [['n²', ['q']], ['2n', ['d', 't']]] },
                { expr: 'n(n + 1) + n', parts: [['n(n + 1)', ['q', 'd']], ['n', ['t']]] },
                { expr: '(n + 1)² − 1', parts: [['(n + 1)² − 1', ['q', 'd', 't']]] },
            ],
            llunya: 10,
            si: [168, 12],
            no: 100,
            perque: { m: 10, p: 10, q: 11, r: 11, s: '(n + 1)²', v: 101 },
        },
        {
            id: 'escala',
            nom: "L'escala",
            grup: 3,
            obert: false,
            dues: true,
            peca: ['rajola', 'rajoles'],
            genere: 'f',
            total: 'n(n + 1)/2',
            posada: true,
            graella: { tipus: 'caselles', x: [0, 5], y: [0, 5] },
            figura(n) {
                const o = [];
                rang(1, n).forEach(c => rang(1, c).forEach(f => o.push(cas('r', c + '.' + f, 'e', c, f))));
                return o;
            },
            // la segona escala, girada mitja volta: totes dues omplen un rectangle de n per n + 1
            copia(n) {
                const o = [];
                rang(1, n).forEach(c => rang(1, c).forEach(f => o.push(cas('r', 'k' + c + '.' + f, 'k', n + 1 - c, n + 2 - f))));
                return o;
            },
            maneres: [{ expr: 'n(n + 1)/2', parts: [['n(n + 1)/2', ['e']]] }],
            rect: {
                peca: ['rajola', 'rajoles'],
                figura(n) {
                    const o = [];
                    rang(1, n + 1).forEach(f => rang(1, n).forEach(c => o.push(cas('r', c + '.' + f, f === n + 1 ? 'u' : f === 1 ? 'p' : 'm', c, f))));
                    return o;
                },
                maneres: [{ expr: '(n² + n)/2', parts: [['n²', ['p', 'm']], ['n', ['u']]] }],
            },
            llunya: 10,
            si: [78, 12],
            no: 80,
            perque: { m: 12, p: 13, q: 13, r: 14, s: 'n(n + 1)', v: 160 },
        },
    ];

    const r3 = v => Math.round(v * 1000) / 1000 + 0; // + 0: que −0 sigui 0
    /** Una clau que només depèn del lloc: dues peces iguals tenen la mateixa. */
    function clau(p) {
        if (p.t !== 'p') return r3(p.x) + ',' + r3(p.y);
        const a = [r3(p.x1), r3(p.y1)],
            b = [r3(p.x2), r3(p.y2)];
        const [u, v] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a];
        return u.join() + ';' + v.join();
    }

    /** Tots els llocs on es pot posar una peça al pas 1, també els que no toquen. */
    function llocs(P) {
        const g = P.graella,
            o = [];
        const afegeix = p => o.push(Object.assign(p, { id: 'l' + o.length }));
        if (g.tipus === 'quadrats') {
            rang(g.y[0], g.y[1]).forEach(y => rang(g.x[0], g.x[1] - 1).forEach(x => afegeix(pal('', '', x, y, x + 1, y))));
            rang(g.y[0], g.y[1] - 1).forEach(y => rang(g.x[0], g.x[1]).forEach(x => afegeix(pal('', '', x, y, x, y + 1))));
        } else if (g.tipus === 'triangles') {
            const X = (x, f) => x + (Math.abs(f) % 2) / 2;
            rang(g.y[0], g.y[1]).forEach(f =>
                rang(g.x[0], g.x[1]).forEach(x => {
                    if (x < g.x[1]) afegeix(pal('', '', X(x, f), f * H, X(x, f) + 1, f * H));
                    if (f < g.y[1]) {
                        afegeix(pal('', '', X(x, f), f * H, X(x, f) + 0.5, (f + 1) * H));
                        if (X(x, f) - 0.5 >= g.x[0]) afegeix(pal('', '', X(x, f), f * H, X(x, f) - 0.5, (f + 1) * H));
                    }
                })
            );
        } else if (g.tipus === 'taules') {
            rang(0, 5).forEach(i => {
                afegeix(cas('c', '', '', i - 0.5, 1.36));
                afegeix(cas('c', '', '', i - 0.5, -0.36));
            });
            afegeix(cas('c', '', '', -0.36, 0.5));
            afegeix(cas('c', '', '', 4.36, 0.5));
        } else {
            const aigua = new Set();
            (P.fons ? P.fons(4) : []).forEach(b =>
                rang(b.x, b.x + b.w - 1).forEach(x => rang(b.y, b.y + b.h - 1).forEach(y => aigua.add(x + ',' + y)))
            );
            const t = P.figura(1)[0].t;
            rang(g.y[0], g.y[1]).forEach(y =>
                rang(g.x[0], g.x[1]).forEach(x => {
                    if (!aigua.has(x + ',' + y)) afegeix(cas(t, '', '', x, y));
                })
            );
        }
        return o;
    }

    /** Les peces que s'afegeixen de la figura n − 1 a la n. */
    function noves(P, n) {
        const abans = new Set(P.figura(n - 1).map(p => p.id));
        return P.figura(n).filter(p => !abans.has(p.id));
    }

    /** El rectangle que ocupa una llista de peces: { x0, y0, x1, y1 } */
    function caixa(peces) {
        const c = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
        peces.forEach(p => {
            const m = p.t === 'p' ? 0 : p.t === 'c' ? 0.26 : 0.5;
            const xs = p.t === 'p' ? [p.x1, p.x2] : [p.x - m, p.x + m];
            const ys = p.t === 'p' ? [p.y1, p.y2] : [p.y - m, p.y + m];
            c.x0 = Math.min(c.x0, ...xs);
            c.x1 = Math.max(c.x1, ...xs);
            c.y0 = Math.min(c.y0, ...ys);
            c.y1 = Math.max(c.y1, ...ys);
        });
        return c;
    }

    return {
        LLISTA,
        H,
        GRUPS: [1, 2, 3],
        per: id => LLISTA.find(P => P.id === id) || null,
        clau,
        llocs,
        noves,
        caixa,
    };
});
