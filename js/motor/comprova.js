/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/motor/comprova.js
 * ROL: Què està bé i què no, a cada pas. Torna codis i dades; les frases són a
 *      js/ui/textos.js. Mai no torna la solució.
 *   pas 1  construccio(P, afegides)          és la figura 4?
 *   pas 2  llunyana(P, valor)                és el nombre de la figura llunyana?
 *                                            Si no, d'on surt l'error
 *   pas 3  analitza(P, pintura)              una pintura de la figura 5 és
 *                                            ESTRUCTURAL si cada àtom és d'un sol
 *                                            color (mirada tal com és o reflectida):
 *                                            llavors es pot repetir a qualsevol figura
 *   pas 4  formules(P, pintura, textos)      cada color i el total, amb el
 *                                            contraexemple més petit
 *          dues(P, textos)                 el mateix, per a l'escala: dues i una de sola
 *   pas 5  altra(P, manera, pintura)         la pintura correspon a la fórmula?
 *   pas 6  inversa(P, quina, resposta)
 * ARQUITECTURA: Pur, sense DOM. Colors: enters de 0 a 3. Una pintura és
 *      { id de la peça de la figura 5: color }.
 * DEPENDÈNCIES: js/motor/formula.js, js/motor/cataleg.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports)
        module.exports = fabrica(require('./formula.js'), require('./cataleg.js'));
    else arrel.Comprova = fabrica(arrel.Formula, arrel.Cataleg);
})(typeof self !== 'undefined' ? self : this, function (Formula, Cataleg) {
    'use strict';
    const FINS_A = 60; // figures amb què es compara una fórmula
    const quants = (P, n) => P.figura(n).length;

    // ── Pas 1 ───────────────────────────────────────────────────────────────
    const normal = (peces, mirall) => {
        const q = peces.map(p =>
            p.t === 'p'
                ? { t: 'p', x1: mirall * p.x1, y1: p.y1, x2: mirall * p.x2, y2: p.y2 }
                : { t: p.t, x: mirall * p.x, y: p.y }
        );
        const c = Cataleg.caixa(q);
        return q
            .map(p =>
                Cataleg.clau(
                    p.t === 'p'
                        ? { t: 'p', x1: p.x1 - c.x0, y1: p.y1 - c.y0, x2: p.x2 - c.x0, y2: p.y2 - c.y0 }
                        : { t: p.t, x: p.x - c.x0, y: p.y - c.y0 }
                )
            )
            .sort()
            .join('|');
    };
    /** Es pot fer créixer cap a qualsevol costat: es compara llevat de translació i de reflexió. */
    function construccio(P, afegides) {
        const base = P.posada ? P.figura(3) : [];
        const totes = base.concat(afegides),
            bona = P.figura(4);
        if (!afegides.length) return { ok: false, tipus: 'buida' };
        // amb el fons posat, el lloc compta: les peces van al voltant del que hi ha dibuixat
        const igual = P.posada
            ? [1, -1].some(m => normal(totes, m) === normal(bona, 1))
            : totes.map(Cataleg.clau).sort().join('|') === bona.map(Cataleg.clau).sort().join('|');
        if (igual) return { ok: true, afegides: afegides.length };
        const d = totes.length - bona.length;
        return { ok: false, tipus: d < 0 ? 'falten' : d > 0 ? 'sobren' : 'forma' };
    }

    // ── Pas 2 ───────────────────────────────────────────────────────────────
    /** Els errors que es reconeixen a la figura llunyana: { valor: [tipus, …] } */
    function erradesLlunyana(P) {
        const N = P.llunya,
            v = n => quants(P, n),
            bo = v(N),
            d = v(4) - v(3),
            E = {};
        const posa = (x, tipus) => {
            if (x !== bo && Number.isInteger(x)) (E[x] = E[x] || []).push(tipus);
        };
        if (P.grup < 3) {
            posa(d * N, 'fix'); // oblida la part fixa
            posa(v(1) * N, 'compartit'); // compta dues vegades el que es comparteix
            posa((v(5) * N) / 5, 'proporcional5');
            posa((v(4) * N) / 4, 'proporcional4');
            posa(bo - d, 'pas');
            posa(bo + d, 'pas');
        } else {
            posa(v(4) + (N - 4) * d, 'mateixpas'); // suma sempre l'últim increment
            posa((v(5) * N) / 5, 'proporcional5');
            posa(N * N, 'quadrat');
        }
        return E;
    }
    function llunyana(P, valor) {
        if (!Number.isInteger(valor)) return { ok: false, tipus: 'buida' };
        if (valor === quants(P, P.llunya)) return { ok: true };
        const t = erradesLlunyana(P)[valor];
        // si el mateix nombre pot venir de dos errors, no se n'acusa cap
        return { ok: false, tipus: t && t.length === 1 ? t[0] : 'altre' };
    }

    // ── Pas 3 ───────────────────────────────────────────────────────────────
    const SIMETRIES = [
        (x, y) => [x, y],
        (x, y) => [-x, y],
        (x, y) => [x, -y],
        (x, y) => [-x, -y],
        (x, y) => [y, x],
        (x, y) => [-y, x],
        (x, y) => [y, -x],
        (x, y) => [-y, -x],
    ];
    /** La simetria s porta la figura n a ella mateixa? { id: id de la imatge } o null */
    function permutacio(P, n, s) {
        const F = P.figura(n),
            c = Cataleg.caixa(F),
            mx = (c.x0 + c.x1) / 2,
            my = (c.y0 + c.y1) / 2,
            f = SIMETRIES[s];
        const T = (x, y) => {
            const [a, b] = f(x - mx, y - my);
            return [a, b];
        };
        const C = (x, y) => [x - mx, y - my];
        const per = {};
        const k = (p, g) => {
            if (p.t !== 'p') {
                const [x, y] = g(p.x, p.y);
                return Cataleg.clau({ t: p.t, x, y });
            }
            const [x1, y1] = g(p.x1, p.y1),
                [x2, y2] = g(p.x2, p.y2);
            return Cataleg.clau({ t: 'p', x1, y1, x2, y2 });
        };
        F.forEach(p => (per[k(p, C)] = p.id));
        const out = {};
        for (const p of F) {
            const q = per[k(p, T)];
            if (q === undefined) return null;
            out[p.id] = q;
        }
        return out;
    }

    /**
     * @returns {{ colors: number[], quants: {[c]: n}, falten, estructural, atoms?, s? }}
     *          atoms: { àtom: color }; s: la simetria amb què s'ha llegit
     */
    function analitza(P, pintura) {
        const F = P.figura(5),
            q = {};
        let falten = 0;
        F.forEach(p => {
            const c = pintura[p.id];
            if (c === undefined) falten++;
            else q[c] = (q[c] || 0) + 1;
        });
        const out = {
            colors: Object.keys(q)
                .map(Number)
                .sort((a, b) => a - b),
            quants: q,
            falten,
            estructural: false,
        };
        if (falten) return out;
        const atom = {};
        F.forEach(p => (atom[p.id] = p.a));
        for (let s = 0; s < SIMETRIES.length; s++) {
            const per = permutacio(P, 5, s);
            if (!per) continue;
            const atoms = {};
            const bo = F.every(p => {
                const a = atom[per[p.id]],
                    c = pintura[p.id];
                if (atoms[a] === undefined) atoms[a] = c;
                return atoms[a] === c;
            });
            if (bo) return Object.assign(out, { estructural: true, atoms, s });
        }
        return out;
    }

    /** Quantes peces d'un color ha de tenir la figura n, si la pintura és estructural. */
    const delColor = (P, A, c, n) => P.figura(n).filter(p => A.atoms[p.a] === c).length;

    /** El color de cada peça de la figura n, amb la pintura de l'alumne: { id: color } */
    function repeteix(P, A, n) {
        const per = permutacio(P, n, A.s) || permutacio(P, n, 0),
            atom = {},
            out = {};
        P.figura(n).forEach(p => (atom[p.id] = p.a));
        P.figura(n).forEach(p => (out[p.id] = A.atoms[atom[per[p.id]]]));
        return out;
    }

    // ── Pas 4 ───────────────────────────────────────────────────────────────
    /** La primera figura on l'expressió no dona f(n), o null. */
    function contraexemple(rpn, f) {
        for (let n = 1; n <= FINS_A; n++) {
            const v = Formula.avalua(rpn, n),
                te = f(n);
            if (!Formula.es(v, te)) return { n, valor: Formula.text(v), te };
        }
        return null;
    }
    /**
     * @param {{ [color]: string }} textos  una expressió per a cada color de la pintura
     * @returns {{ ok: true, total }} o el primer error:
     *   { tipus: 'sintaxi', color, error, car } · { tipus: 'cinc', color, valor, te }
     *   { tipus: 'contra', color, n, valor, te }  color null: falla el total (pintura no estructural)
     */
    function formules(P, pintura, textos) {
        const A = analitza(P, pintura),
            L = {};
        for (const c of A.colors) {
            const f = Formula.llegeix(textos[c]);
            if (!f.ok) return { ok: false, tipus: 'sintaxi', color: c, error: f.error, car: f.car };
            L[c] = f.rpn;
        }
        for (const c of A.colors) {
            const v = Formula.avalua(L[c], 5);
            if (!Formula.es(v, A.quants[c]))
                return { ok: false, tipus: 'cinc', color: c, valor: Formula.text(v), te: A.quants[c] };
        }
        if (A.estructural)
            for (const c of A.colors) {
                const x = contraexemple(L[c], n => delColor(P, A, c, n));
                if (x) return Object.assign({ ok: false, tipus: 'contra', color: c }, x);
            }
        const tot = Formula.llegeix(total(A.colors.map(c => textos[c])));
        // el total pot ser massa llarg per al lector: llavors es comprova sumant
        const suma = n =>
            A.colors.reduce(
                (s, c) => {
                    const v = Formula.avalua(L[c], n);
                    return s && v ? Formula.frac(s.n * v.d + v.n * s.d, s.d * v.d) : null;
                },
                { n: 0, d: 1 }
            );
        for (let n = 1; n <= FINS_A; n++) {
            const v = tot.ok ? Formula.avalua(tot.rpn, n) : suma(n);
            if (!Formula.es(v, quants(P, n)))
                return { ok: false, tipus: 'contra', color: null, n, valor: Formula.text(v), te: quants(P, n) };
        }
        return { ok: true, total: total(A.colors.map(c => textos[c])) };
    }
    /**
     * L'escala: textos[0], quantes en tenen dues; textos[1], quantes en té una de sola.
     * Torna el mateix que formules(), amb la fila en comptes del color.
     */
    const deDues = [P => n => P.rect.figura(n).length, P => n => quants(P, n)];
    function dues(P, textos) {
        const L = [];
        for (const c of [0, 1]) {
            const f = Formula.llegeix(textos[c]);
            if (!f.ok) return { ok: false, tipus: 'sintaxi', color: c, error: f.error, car: f.car };
            L.push(f.rpn);
        }
        for (const c of [0, 1]) {
            const v = Formula.avalua(L[c], 5),
                te = deDues[c](P)(5);
            if (!Formula.es(v, te)) return { ok: false, tipus: 'cinc', color: c, valor: Formula.text(v), te };
        }
        for (const c of [0, 1]) {
            const x = contraexemple(L[c], deDues[c](P));
            if (x) return Object.assign({ ok: false, tipus: 'contra', color: c }, x);
        }
        return { ok: true, total: Formula.neta(textos[1]) };
    }
    /** «n + 1» i «2n» → «(n + 1) + 2n»; quatre vegades «n + 1» → «4(n + 1)» */
    function total(exprs) {
        const E = exprs.map(Formula.neta);
        if (E.length === 1) return E[0];
        if (E.every(e => e === E[0]))
            return /^\d+$/.test(E[0])
                ? E.length + ' · ' + E[0]
                : E.length + (Formula.esSuma(E[0]) || !/^[n(]/.test(E[0]) ? '(' + E[0] + ')' : E[0]);
        return E.map(e => (Formula.esSuma(e) ? '(' + e + ')' : e)).join(' + ');
    }

    // ── Pas 5 ───────────────────────────────────────────────────────────────
    /** Una manera del catàleg que no sigui la de l'alumne (si n'hi ha, de més d'una part). */
    function altraManera(P, pintura) {
        const seva = analitza(P, pintura);
        const signatura = f => f.slice().sort().join('|');
        const compte = seva.estructural
            ? signatura(seva.colors.map(c => [2, 3, 7].map(n => delColor(P, seva, c, n)).join()))
            : '';
        const val = (e, n) => Formula.avalua(Formula.llegeix(e).rpn, n).n;
        const L = P.maneres.filter(m => m.parts.length > 1);
        return L.find(m => signatura(m.parts.map(x => [2, 3, 7].map(n => val(x[0], n)).join())) !== compte) || L[0] || null;
    }
    /** El color i ha de comptar el mateix que la part i, a totes les figures. */
    function altra(P, manera, pintura) {
        const A = analitza(P, pintura);
        if (A.falten) return { ok: false, tipus: 'falten', quants: A.falten };
        const R = manera.parts.map(x => Formula.llegeix(x[0]).rpn);
        for (let i = 0; i < R.length; i++) {
            const vol = Formula.avalua(R[i], 5).n,
                te = A.quants[i] || 0;
            if (vol !== te) return { ok: false, tipus: 'quants', color: i, te, vol };
        }
        if (!A.estructural || R.some((r, i) => contraexemple(r, n => delColor(P, A, i, n)))) return { ok: false, tipus: 'repetir' };
        return { ok: true };
    }

    // ── Pas 6 ───────────────────────────────────────────────────────────────
    /** quina: 'si' o 'no'. resposta: un enter o 'cap'. */
    function inversa(P, quina, resposta) {
        if (resposta === 'cap') return quina === 'no' ? { ok: true } : { ok: false, tipus: 'nhiha' };
        if (!Number.isInteger(resposta) || resposta < 1) return { ok: false, tipus: 'buida' };
        const vol = quina === 'si' ? P.si[0] : P.no;
        const v = resposta <= 400 ? quants(P, resposta) : Formula.avalua(Formula.llegeix(P.total).rpn, resposta).n;
        if (v === vol) return { ok: true };
        return { ok: false, tipus: 'val', valor: v, vol };
    }

    return {
        quants,
        construccio,
        erradesLlunyana,
        llunyana,
        analitza,
        delColor,
        repeteix,
        formules,
        deDues,
        dues,
        total,
        altraManera,
        altra,
        inversa,
    };
});
