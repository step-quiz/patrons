/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: tests/comprova.test.js
 * ROL: El lector de fórmules, el veredicte de cada pas i el progrés desat.
 * ÚS: node tests/comprova.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const C = require('../js/motor/cataleg.js');
const F = require('../js/motor/formula.js');
const K = require('../js/motor/comprova.js');
const Q = require('../js/motor/estat.js');
const T = require('../js/ui/textos.js');
const val = (e, n) => F.text(F.avalua(F.llegeix(e).rpn, n));
const err = e => F.llegeix(e).error;
/** La pintura de la figura 5 d'una manera del catàleg. */
const pinta = (P, m) => Object.fromEntries(P.figura(5).map(p => [p.id, m.parts.findIndex(x => x[1].includes(p.a))]));
const fila = C.per('fila');

suite('Lector de fórmules');
eq('3n+1', val('3n+1', 20), '61');
eq('4 + 3(n − 1)', val('4 + 3(n − 1)', 20), '61');
eq('−n² = −(n²)', val('-n²', 3), '−9');
eq('(n+1)²−1 i n^2+2n', val('(n+1)²-1', 9) + ' ' + val('n^2+2n', 9), '99 99');
eq('n(n+1)/2', val('n(n+1)/2', 10), '55');
eq('0,5n', val('0,5n', 3), '1,5');
eq('3xN (la x és «per»)', val('3xN', 4), '12');
eq('errors', ['', '3+', '(n', 'n)', '3m', '3$', '123456', 'n²²²'].map(err).join(), 'buida,operand,parentesi,parentesi,variable,caracter,llarga,llarga');
ok('cada error té el seu text', ['buida', 'operand', 'parentesi', 'variable', 'caracter', 'llarga'].every(k => T.pas4.sintaxi[k]));
eq('neta', F.neta('4+3*(n-1)'), '4 + 3 · (n − 1)');
eq('divisió per 0', F.avalua(F.llegeix('1/(n-1)').rpn, 1), null);

suite('Pas 1');
{
    const llocs = C.llocs(fila),
        de = claus => llocs.filter(l => claus.includes(C.clau(l)));
    const dreta = ['3,0;4,0', '3,1;4,1', '4,0;4,1'],
        esquerra = ['-1,0;0,0', '-1,1;0,1', '-1,0;-1,1'];
    ok('el quadrat nou, a la dreta', K.construccio(fila, de(dreta)).ok);
    ok('o a l’esquerra', K.construccio(fila, de(esquerra)).ok);
    eq('falten', K.construccio(fila, de(dreta.slice(1))).tipus, 'falten');
    eq('sobren', K.construccio(fila, de([...dreta, '4,1;4,2'])).tipus, 'sobren');
    eq('la quantitat és bona, la forma no', K.construccio(fila, de(['3,0;4,0', '3,1;4,1', '3,1;3,2'])).tipus, 'forma');
    eq('res', K.construccio(fila, []).tipus, 'buida');
}

suite('Pas 2');
{
    const t = v => K.llunyana(fila, v).tipus || 'be';
    eq('61 · 80 · 60 · 58 · 65 · 50', [61, 80, 60, 58, 65, 50].map(t).join(), 'be,compartit,fix,pas,proporcional4,altre');
    eq('64 pot venir de dos errors: no se n’acusa cap', t(64), 'altre');
    ok(
        'cap patró pren la bona per un error, i cada tipus té text',
        C.LLISTA.every(P => {
            const E = K.erradesLlunyana(P);
            return !(P.figura(P.llunya).length in E) && Object.values(E).flat().every(k => T.pas2[k]);
        })
    );
}

suite('Pas 3');
{
    const [a, b, c] = fila.maneres.map(m => pinta(fila, m));
    ok('les tres maneres del catàleg són estructurals', [a, b, c].every(p => K.analitza(fila, p).estructural));
    // l'escuradents sol, a l'altra punta
    const mirall = Object.fromEntries(fila.figura(5).map(p => [p.id, p.id === 'v5' ? 0 : 1]));
    const A = K.analitza(fila, mirall);
    ok('i també reflectides', A.estructural && A.s === 1);
    eq('es repeteix a la figura 2', JSON.stringify(Object.entries(K.repeteix(fila, A, 2)).filter(x => x[1] === 0)), '[["v2",0]]');
    const rara = Object.assign({}, a, { b3: 0 });
    ok('una pintura qualsevol no ho és', !K.analitza(fila, rara).estructural);
    const mitja = Object.assign({}, a);
    delete mitja.b3;
    eq('compta el que falta per pintar', K.analitza(fila, mitja).falten, 1);
    ok(
        'totes les maneres de tots els patrons ho són, i compten bé a la figura 9',
        C.LLISTA.every(P =>
            P.maneres.every(m => {
                const B = K.analitza(P, pinta(P, m));
                return B.estructural && m.parts.every((x, i) => K.delColor(P, B, i, 9) === Number(val(x[0], 9)));
            })
        )
    );
    const creu = C.per('creu');
    const dreta = Object.fromEntries(creu.figura(5).map(p => [p.id, ['c', 'n', 's'].includes(p.a) ? 0 : 1]));
    ok('la creu, amb la barra dreta en lloc de la plana', K.altra(creu, creu.maneres[1], dreta).ok);
}

suite('Pas 4');
{
    const p = pinta(fila, fila.maneres[0]);
    eq('1 i 3n', K.formules(fila, p, { 0: '1', 1: '3n' }).total, '1 + 3n');
    ok('qualsevol equivalent', K.formules(fila, p, { 0: 'n-n+1', 1: 'n+n+n' }).ok);
    let r = K.formules(fila, p, { 0: '1', 1: 'n+10' });
    eq('n + 10: falla a la figura 1', [r.tipus, r.color, r.n, r.valor, r.te].join(), 'contra,1,1,11,3');
    r = K.formules(fila, p, { 0: '1', 1: '2n' });
    eq('2n: ja falla a la 5', [r.tipus, r.color, r.valor, r.te].join(), 'cinc,1,10,15');
    eq('sintaxi', K.formules(fila, p, { 0: '1', 1: '3m' }).error, 'variable');
    // una pintura no estructural: només es mira la figura 5 color per color, i el total
    const rara = Object.assign({}, p, { b3: 0 });
    eq('no estructural, total bo', K.formules(fila, rara, { 0: '2', 1: '3n-1' }).ok, true);
    r = K.formules(fila, rara, { 0: '2', 1: '14' });
    eq('no estructural, total dolent', [r.tipus, r.color, r.n].join(), 'contra,,1');
    eq('totals', [['n + 1', '2n'], ['n+1', 'n+1', 'n+1', 'n+1'], ['3', '3'], ['4', '4n'], ['2n', '2n']].map(K.total).join(' | '), '(n + 1) + 2n | 4(n + 1) | 2 · 3 | 4 + 4n | 2(2n)');
    ok(
        'el total compost dona sempre el nombre de peces',
        C.LLISTA.every(P =>
            P.maneres.every(m => {
                const x = K.formules(P, pinta(P, m), Object.fromEntries(m.parts.map((q, i) => [i, q[0]])));
                return x.ok && [1, 5, 12].every(n => Number(val(x.total, n)) === P.figura(n).length);
            })
        )
    );
}

suite('Pas 5');
{
    const [a, b] = fila.maneres;
    eq('qui ho veu com 1 + 3n rep una altra manera', K.altraManera(fila, pinta(fila, a)).expr, '4 + 3(n − 1)');
    eq('qui ho veu com 4 + 3(n − 1), la primera', K.altraManera(fila, pinta(fila, b)).expr, '1 + 3n');
    ok('la pintura bona', K.altra(fila, b, pinta(fila, b)).ok);
    eq('una de diferent: diu quants', JSON.stringify(K.altra(fila, b, pinta(fila, a))), '{"ok":false,"tipus":"quants","color":0,"te":1,"vol":4}');
    const f = Object.fromEntries(fila.figura(5).map((p, i) => [p.id, i < 3 || i === 9 ? 0 : 1]));
    eq('els nombres quadren però no es repeteix', K.altra(fila, b, f).tipus, 'repetir');
    ok('sempre n’hi ha una altra', C.LLISTA.filter(P => !P.dues).every(P => P.maneres.every(m => K.altraManera(P, pinta(P, m)))));
}

suite("L'escala: dues d'iguals");
{
    const E = C.per('escala'),
        d = (a, b) => {
            const r = K.dues(E, { 0: a, 1: b });
            return r.ok ? r.total : [r.tipus, r.color, r.n, r.valor, r.te].filter(x => x !== undefined).join();
        };
    eq('la bona', d('n(n+1)', 'n(n+1)/2'), 'n(n + 1)/2');
    eq('qualsevol d’equivalent', d('n²+n', '(n²+n)/2'), '(n² + n)/2');
    eq('en falta una', d('', 'n'), 'sintaxi,0');
    eq('un quadrat: 25', d('n²', 'n²/2'), 'cinc,0,25,30');
    eq('la meitat d’un quadrat', d('n(n+1)', 'n²/2'), 'cinc,1,12,5,15');
    eq('6n només va bé a la figura 5', d('6n', '3n'), 'contra,0,1,6,2');
    eq('3n també', d('n(n+1)', '3n'), 'contra,1,1,3,1');
    const p = f => Object.fromEntries(E.rect.figura(5).map(q => [q.id, f(q) ? 1 : 0])),
        m = E.rect.maneres[0];
    ok('pas 5: la fila de dalt', K.altra(E.rect, m, p(q => q.y === 6)).ok);
    ok('pas 5: o la de baix', K.altra(E.rect, m, p(q => q.y === 1)).ok);
    eq('pas 5: una columna en té una de més', K.altra(E.rect, m, p(q => q.x === 1)).tipus, 'quants');
    eq('pas 5: cinc d’escampades', K.altra(E.rect, m, p(q => q.x === q.y)).tipus, 'repetir');
}

suite('Pas 6');
eq('25 és bona; 24, no', [K.inversa(fila, 'si', 25).ok, K.inversa(fila, 'si', 24).valor].join(), 'true,73');
eq('90: cap', [K.inversa(fila, 'no', 'cap').ok, K.inversa(fila, 'no', 30).valor].join(), 'true,91');
eq('una figura molt gran no penja res', K.inversa(fila, 'si', 99999).valor, 299998);

suite('Progrés');
{
    const E = Q.nou(),
        p = Q.per(E, 'fila');
    eq('es comença pel pas 1', Q.seguent(p), 1);
    p.fets[0] = true;
    p.ajorna = true;
    eq('es pot deixar el 2 per a després', [Q.seguent(p), Q.obert(p, 4), Q.obert(p, 5)].join(), '3,false,false');
    Q.repinta(p, pinta(fila, fila.maneres[0]));
    p.fets[2] = p.fets[3] = true;
    p.formules = { 0: '1', 1: '3n' };
    eq('i torna després del 4', Q.seguent(p), 2);
    eq('es desa i es llegeix igual', JSON.stringify(Q.valida(JSON.parse(JSON.stringify(E)))), JSON.stringify(E));
    eq('dades estranyes', JSON.stringify([null, 3, { versio: 2 }, { versio: 1, patrons: { nohies: 1, fila: { fets: 'x', pintura: { v0: 9, zz: 1 } } } }].map(x => Object.keys(Q.valida(x).patrons).length)), '[0,0,0,1]');
    const tot = [1, 1, 1, 1, 1, 1].map(Boolean);
    ok("l'escala no es pinta: hi ha d'haver les dues fórmules", Q.valida({ versio: 1, patrons: { escala: { fets: tot, formules: { 0: 'n(n+1)', 1: 'n(n+1)/2' } } } }).patrons.escala.fets[5] && !Q.valida({ versio: 1, patrons: { escala: { fets: tot, formules: { 0: 'n(n+1)' } } } }).patrons.escala.fets[3]);
    ok('sense pintura no hi pot haver fórmula feta', !Q.valida({ versio: 1, patrons: { fila: { fets: [1, 1, 1, 1, 1, 1].map(Boolean) } } }).patrons.fila.fets[3]);
}
finish('COMPROVA');
