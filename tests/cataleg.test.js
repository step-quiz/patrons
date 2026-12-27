/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: tests/cataleg.test.js
 * ROL: Cada patró diu la veritat: per a les figures de l'1 a la 60, el nombre de
 *      peces és el de la fórmula, i cada manera de pintar-la cobreix tota la
 *      figura i compta el que diu, part per part. També les preguntes del pas 6
 *      i els llocs del pas 1.
 * ÚS: node tests/cataleg.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const C = require('../js/motor/cataleg.js');
const F = require('../js/motor/formula.js');
const val = (e, n) => {
    const r = F.llegeix(e);
    if (!r.ok) throw new Error(`no es llegeix «${e}»: ${r.error}`);
    const v = F.avalua(r.rpn, n);
    return v.n / v.d;
};

suite('Catàleg');
eq('hi ha nou patrons', C.LLISTA.length, 9);
eq('tres a cada grup', C.GRUPS.map(g => C.LLISTA.filter(P => P.grup === g).length).join(), '3,3,3');
eq('ids diferents', new Set(C.LLISTA.map(P => P.id)).size, 9);

for (const P of C.LLISTA) {
    suite(P.nom);
    let peces = true,
        repetides = true,
        maneres = true;
    for (let n = 1; n <= 60; n++) {
        const f = P.figura(n);
        peces = peces && f.length === val(P.total, n);
        repetides = repetides && new Set(f.map(p => p.id)).size === f.length && new Set(f.map(C.clau)).size === f.length;
        for (const m of P.maneres) {
            const vist = new Set();
            let suma = 0;
            for (const [e, atoms] of m.parts) {
                const c = f.filter(p => atoms.includes(p.a)).length;
                maneres = maneres && c === val(e, n) && atoms.every(a => !vist.has(a));
                atoms.forEach(a => vist.add(a));
                suma += c;
            }
            maneres = maneres && suma === f.length && val(m.expr, n) === f.length;
        }
    }
    ok(`figures 1 a 60: tantes peces com diu ${P.total}`, peces);
    ok('cap peça repetida ni una sobre l’altra', repetides);
    ok(`${P.maneres.length} maneres: cada part compta el que diu`, maneres);
    if (P.posada) {
        const dins = [1, 2, 3, 4, 5].every(n => {
            const g = new Set(P.figura(n + 1).map(C.clau));
            return P.figura(n).every(p => g.has(C.clau(p)));
        });
        ok('cada figura és dins de la següent (es pot fer créixer)', dins);
    } else ok('té un fons per començar', !!P.fons && P.fons(4).length > 0);
    const L = C.llocs(P).map(C.clau);
    ok('els llocs del pas 1 no es repeteixen i hi cap la figura 4', new Set(L).size === L.length && P.figura(4).every(p => L.includes(C.clau(p))));
    ok('hi ha llocs que no toquen (no es dona la resposta)', L.length > P.figura(4).length);
    eq(`pas 6: la figura ${P.si[1]} en té ${P.si[0]}`, val(P.total, P.si[1]), P.si[0]);
    ok('pas 6: no és la figura del pas 2', P.si[1] !== P.llunya);
    ok(`pas 6: cap figura en té ${P.no}`, !Array.from({ length: 400 }, (_, i) => val(P.total, i + 1)).includes(P.no));
    const w = P.perque;
    if (w) ok('pas 6: el perquè és cert', w.k % w.a !== 0 && val(P.total, 7) - w.a * 7 === P.no - w.k);
    else ok('pas 6: cau entre dues figures seguides', P.grup === 3 && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].some(n => val(P.total, n) < P.no && P.no < val(P.total, n + 1)));
}

suite("L'escala");
{
    const E = C.per('escala');
    ok(
        'dues escales iguals omplen un rectangle de n per n + 1',
        [1, 2, 5, 9].every(n => new Set(E.figura(n).concat(E.copia(n)).map(C.clau)).size === n * (n + 1))
    );
    ok(
        'i és el rectangle que es pinta al pas 5',
        [1, 2, 5, 9].every(n => E.figura(n).concat(E.copia(n)).map(C.clau).sort().join('|') === E.rect.figura(n).map(C.clau).sort().join('|'))
    );
    const [m] = E.rect.maneres;
    ok(
        'cada part del rectangle compta el que diu, i la fórmula és la meitat',
        [1, 2, 3, 7, 40].every(n => m.parts.every(([e, atoms]) => E.rect.figura(n).filter(p => atoms.includes(p.a)).length === val(e, n)) && val(m.expr, n) === E.figura(n).length)
    );
}
finish('CATÀLEG');
