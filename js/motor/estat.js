/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/motor/estat.js
 * ROL: Per on va l'alumne a cada patró, i quin pas ve després. El que es llegeix
 *      del navegador es valida sencer: una dada estranya es descarta, no peta.
 *   Els sis passos van en ordre. L'excepció és el 2 (la figura llunyana): es pot
 *   deixar per a després (ajorna), i torna quan el 4 (la fórmula) ja està fet.
 * ARQUITECTURA: Pur, sense DOM ni localStorage (ho fa js/ui/app.js).
 *   { versio: 1, patrons: { [id]: { fets: [6 booleans], ajorna, pintura, formules } } }
 * DEPENDÈNCIES: js/motor/cataleg.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./cataleg.js'));
    else arrel.Estat = fabrica(arrel.Cataleg);
})(typeof self !== 'undefined' ? self : this, function (Cataleg) {
    'use strict';
    const PASSOS = 6;
    const nouPatro = () => ({ fets: Array(PASSOS).fill(false), ajorna: false, pintura: {}, formules: {} });

    function valida(o) {
        const E = { versio: 1, patrons: {} };
        if (!o || o.versio !== 1 || typeof o.patrons !== 'object' || !o.patrons) return E;
        Cataleg.LLISTA.forEach(P => {
            const x = o.patrons[P.id];
            if (!x || typeof x !== 'object') return;
            const p = nouPatro();
            if (Array.isArray(x.fets)) p.fets = p.fets.map((_, i) => x.fets[i] === true);
            p.ajorna = x.ajorna === true;
            const ids = new Set(P.figura(5).map(q => q.id));
            Object.entries(x.pintura || {}).forEach(([k, c]) => {
                if (ids.has(k) && [0, 1, 2, 3].includes(c)) p.pintura[k] = c;
            });
            Object.entries(x.formules || {}).forEach(([c, t]) => {
                if (['0', '1', '2', '3'].includes(c) && typeof t === 'string' && t.length <= 40) p.formules[c] = t;
            });
            // el pas 4 no pot estar fet sense una pintura sencera (o, a l'escala, sense les dues fórmules)
            if (P.dues ? !p.formules[0] || !p.formules[1] : Object.keys(p.pintura).length < ids.size) p.fets[3] = p.fets[4] = p.fets[5] = false;
            E.patrons[P.id] = p;
        });
        return E;
    }
    /** L'estat d'un patró; el crea si no hi era. */
    const per = (E, id) => E.patrons[id] || (E.patrons[id] = nouPatro());

    /** Es pot obrir el pas k (de 1 a 6)? */
    function obert(p, k) {
        for (let i = 1; i < k; i++) if (!p.fets[i - 1] && !(i === 2 && p.ajorna && k <= 4)) return false;
        return true;
    }
    /** El primer pas que falta (o null si està tot fet). */
    function seguent(p) {
        for (let k = 1; k <= PASSOS; k++) if (!p.fets[k - 1] && !(k === 2 && p.ajorna && !p.fets[3])) return k;
        return null;
    }
    /** Si canvia la pintura, el que s'havia escrit per als colors vells ja no val. */
    function repinta(p, pintura) {
        p.pintura = pintura;
        p.formules = {};
        p.fets[3] = p.fets[4] = p.fets[5] = false;
    }

    return { PASSOS, nou: () => ({ versio: 1, patrons: {} }), valida, per, obert, seguent, repinta };
});
