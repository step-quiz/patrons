/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: tests/textos.test.js
 * ROL: Escriu tots els missatges de js/ui/textos.js, amb cada patró i amb els
 *      nombres que surten de debò, i comprova que:
 *   1. No hi ha cap forat (undefined, NaN…), cap apòstrof mal posat ni cap text
 *      de més de 40 paraules.
 *   2. Les igualtats són certes («4 · 2 = 8»), i també el que es diu de cada
 *      figura («la figura 2 té 7 escuradents»).
 *   3. Cap missatge d'error diu el resultat que es demana.
 * ÚS: node tests/textos.test.js [--escriu]   (--escriu els mostra tots)
 * ============================================================================
 */
'use strict';
const { suite, ok, finish } = require('./harness');
const C = require('../js/motor/cataleg.js');
const F = require('../js/motor/formula.js');
const K = require('../js/motor/comprova.js');
const T = require('../js/ui/textos.js');

const val = (e, n) => F.text(F.avalua(F.llegeix(e).rpn, n));
const pinta = (P, m) => Object.fromEntries(P.figura(5).map(p => [p.id, m.parts.findIndex(x => x[1].includes(p.a))]));
const posa = (text, ...e) => text.replace(/\{(\d)\}/g, (_, i) => e[i]);

/** Tots els missatges d'un patró: [clau, text, el resultat que no pot dir (o null)] */
function missatges(P) {
    const L = [],
        q = n => K.quants(P, n),
        diu = (clau, text, secret) => L.push([clau, text, secret === undefined ? null : secret]);
    // 1
    diu('pas1.enunciat', T.pas1.enunciat(P));
    diu('pas1.buida', T.pas1.buida(P));
    for (const e of ['falten', 'sobren', 'forma']) for (const m of ['mira', 'marca']) diu(`pas1.${e}+${m}`, T.pas1[e](P) + ' ' + T.pas1[m](P));
    diu('pas1.fet', T.pas1.fet(P, P.posada ? q(4) - q(3) : q(4)));
    // 2: cada nombre que es reconeix, i un que no
    const N = P.llunya,
        d = q(4) - q(3),
        E = K.erradesLlunyana(P);
    diu('pas2.titol', T.pas2.titol(P, N));
    for (const x of [...Object.keys(E).map(Number), 7]) {
        const t = K.llunyana(P, x).tipus;
        const text = {
            fix: () => T.pas2.fix(P, x, d, N, q(1)),
            compartit: () => T.pas2.compartit(P, x, q(1), N, q(2)),
            proporcional5: () => T.pas2.proporcional5(P, x, N / 5),
            proporcional4: () => T.pas2.proporcional4(P, x),
            pas: () => T.pas2.pas(N),
            mateixpas: () => T.pas2.mateixpas(P, q(3) - q(2), d),
            quadrat: () => T.pas2.quadrat(P, x, N, q(2)),
            altre: () => T.pas2.altre(P, q(3)),
        }[t]();
        diu(`pas2.${t} (${x})`, text, q(N));
    }
    diu('pas2.fet', T.pas2.fet(P, N, q(N)));
    // 3
    diu('pas3.falten', T.pas3.falten(P, 1));
    diu('pas3.falten', T.pas3.falten(P, 3));
    // 4: la fórmula de cada part, i dues que fallen: una a la figura 5, l'altra abans
    diu('pas4.titol', T.pas4.titol(P));
    if (P.dues) {
        for (const [a, b] of [['n²', 'n²/2'], ['n(n + 1)', 'n²/2'], ['6n', '3n'], ['n(n + 1)', '3n']]) {
            const r = K.dues(P, { 0: a, 1: b });
            diu(`dues.${r.tipus}[${r.color}]`, posa(r.tipus === 'cinc' ? T.dues.cinc[r.color](r.te, r.valor) : T.dues.contra[r.color](r.n, r.te, r.valor), [a, b][r.color]));
        }
        T.dues.ajuda.forEach((f, i) => diu(`dues.ajuda[${i}]`, f(K.deDues[i](P)(5))));
        diu('dues.una', T.dues.una(q(5)), K.deDues[0](P)(5));
        diu('dues.altre', T.dues.altre, K.deDues[0](P)(5));
        diu('dues.fet', T.dues.fet(K.deDues[0](P)(5)));
        diu('dues.enunciat5', T.dues.enunciat5('ell'));
    }
    for (const m of P.dues ? [] : P.maneres) {
        const p = pinta(P, m),
            A = K.analitza(P, p),
            un = A.colors.length === 1;
        for (const c of A.colors)
            for (const mal of [`${A.quants[c] + 1}`, `${A.quants[c]}`, `n + ${A.quants[c] - 5}`, `1/(n − 5)`, `${A.quants[c]}/(n − 1) · 4`]) {
                const r = K.formules(P, p, Object.fromEntries(m.parts.map((x, i) => [i, i === c ? mal : x[0]])));
                if (r.ok) continue;
                const nom = T.colors[r.color];
                const text =
                    r.tipus === 'cinc'
                        ? un ? T.pas4.cincUn(P, r.te, r.valor) : T.pas4.cinc(P, nom, r.te, r.valor)
                        : un ? T.pas4.contraUn(P, r.n, r.te, r.valor) : T.pas4.contra(P, nom, r.n, r.te, r.valor);
                diu(`pas4.${r.tipus}`, posa(text, F.neta(mal)));
            }
        A.colors.forEach(c => diu('pas4.ajudaTitol', T.pas4.ajudaTitol(P, T.colors[c], A.quants[c])));
        diu('pas4.fet', posa(T.pas4.fet(P), m.expr));
        // 5
        m.parts.forEach((x, i) => {
            if (/n/.test(x[0])) diu('pas5.quant', posa(T.pas5.quant(P, T.colors[i]), x[0]));
            for (const k of [0, 1, 2]) if (k !== Number(val(x[0], 5))) diu('pas5.quants', T.pas5.quants(P, T.colors[i], Number(val(x[0], 5)), k));
        });
        diu('pas5.fet', posa(T.pas5.fet, P.total, m.expr));
    }
    diu('pas4.ajudaUn', T.pas4.ajudaUn(P, q(5)));
    diu('pas5.enunciat', T.pas5.enunciat('ella'));
    // 6
    diu('pas6.si', T.pas6.si(P, P.si[0]));
    diu('pas6.no', T.pas6.no(P, P.no));
    for (const n of [1, 3, P.si[1] - 1, P.si[1] + 1]) diu('pas6.val', T.pas6.val(P, n, q(n), P.si[0]), `figura ${P.si[1]} `);
    diu('pas6.fetSi', T.pas6.fetSi(P, P.si[1], P.si[0]));
    if (P.perque) diu('pas6.multiple', posa(T.pas6.multiple(P.no, P.perque.a, P.perque.k), P.total));
    else {
        let n = 1;
        while (q(n + 1) < P.no) n++;
        diu('pas6.entremig', T.pas6.entremig(P, n, q(n), q(n + 1)));
    }
    return L;
}

const net = t => t.replace(/\*/g, '');
const paraules = t => net(t).split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
for (const P of C.LLISTA) {
    const L = missatges(P);
    if (process.argv.includes('--escriu')) console.log(`\n${P.nom}\n` + L.map(([k, t]) => `  ${k}\t${net(t)}`).join('\n'));
    suite(P.nom);
    const no = (etiqueta, f) => {
        const mal = L.filter(f);
        ok(etiqueta, !mal.length, mal.map(x => `${x[0]}: ${x[1]}`).join('\n        '));
    };
    no(`${L.length} missatges sense cap forat`, ([, t]) => /undefined|NaN|null|\[object|\{\d|—| {2}| [.,]|peces/.test(t));
    no('acabats amb un punt o un interrogant', ([, t]) => !/^[A-ZÀ-Ú]/.test(t) || !/[.?]$/.test(t));
    no("apòstrofs: «d'escuradents», «de rajoles»; i el signe és '", ([, t]) => /\bde [aeiou]scura|\bd'[^aeiouàèéíòóúh]|’/i.test(t));
    no('singulars i plurals', ([, t]) => /(?<![+−·/] )\b1 (escuradents|rajol|fitx|cadir)|\b([02-9]|\d{2,}) (rajola|fitxa|cadira)\b|\bun (rajola|fitxa|cadira)|\buna escuradents|escuradent\b/.test(t));
    no('com a molt 40 paraules', ([, t]) => paraules(t) > 40);
    no('les igualtats són certes', ([, t]) =>
        [...net(t).matchAll(/(\d+) ([·−]) (\d+) = (\d+)/g)].some(([, a, s, b, c]) => (s === '·' ? a * b : a - b) !== Number(c)) ||
        [...net(t).matchAll(/El nombre (\d+) és (\d+) · (\d+)/g)].some(([, a, b, c]) => b * c !== Number(a))
    );
    const vegades = { 'el doble del': 2, 'quatre vegades el': 4, 'cinc vegades el': 5 };
    no('«el nombre 65 és cinc vegades el nombre d’escuradents de la figura 4» és cert', ([, t]) =>
        [...t.matchAll(/El nombre (\d+) és (.+?) nombre d\S+(?: \S+)? de la figura (\d)/g)].some(([, a, k, n]) => vegades[k] * K.quants(P, Number(n)) !== Number(a))
    );
    ok('la figura 4 no té el doble de peces que la figura 2', K.quants(P, 4) !== 2 * K.quants(P, 2));
    const frases = t => net(t).split(/(?<=[.?!]) /);
    no('el que es diu de cada figura és cert', ([, t]) =>
        frases(t)
            .filter(f => !/color|escales de|escala de/.test(f))
            .some(f => [...f.matchAll(/figura (\d+) (?:té|ja en té) (\d+|una?\b)/g)].some(([, n, k]) => K.quants(P, Number(n)) !== (/^un/.test(k) ? 1 : Number(k))))
    );
    no("cap missatge d'error diu el resultat", ([, t, secret]) => secret !== null && new RegExp(`(^|\\D)${secret}(\\D|$)`).test(t));
}
suite('Sense patró');
ok('els noms dels passos, un per a cada pas', T.passos.length === 6 && T.passos.every(Boolean));
ok('un color per a cada part', T.colors.length === 4);
finish('TEXTOS');
