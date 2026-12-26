/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js), en segona persona, i sense dir mai la solució.
 *      ESBORRANY: l'usuari els ha de revisar frase per frase (docs/STATE.md).
 * ARQUITECTURA: Dades pures. **negreta** i *variable* els escriu Comu.frase.
 *      G(P) dona les paraules que canvien amb el gènere: escuradents (m), rajoles,
 *      fitxes i cadires (f).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const m = P => (P && P.genere) !== 'f';
    const U = (P, k) => (P && P.peca ? P.peca[k === 1 ? 0 : 1] : 'peces');
    const Quants = P => (m(P) ? 'Quants' : 'Quantes');
    const quants = P => (m(P) ? 'quants' : 'quantes');

    return {
        titol: 'Patrons',
        torna: '‹ Patrons',
        colors: ['blau', 'taronja', 'verd', 'lila'],
        esborra: 'Esborra',
        comprova: 'Comprova',
        continua: 'Continua',
        reintenta: 'Torna-ho a provar',
        denou: 'Torna a començar',
        segur: "S'esborrarà tot el que has fet en aquest patró.",
        si: 'Esborra-ho',
        no: 'No, deixa-ho',
        figura: n => `Figura ${n}`,
        inici: {
            titol: 'Tria un patró',
            lema: "Mira com creix i troba'n la fórmula.",
            grups: { 1: 'Escuradents i cadires', 2: 'Rajoles i fitxes', 3: 'Cada vegada creixen més' },
            aviat: 'Aviat',
            fet: 'fet',
        },
        passos: ['Fes la figura 4', 'La figura llunyana', 'Pinta-la', 'La fórmula', 'Una altra manera', "A l'inrevés"],

        pas1: {
            titol: 'Fes la figura 4',
            enunciat: P =>
                P && P.id === 'taules'
                    ? 'Les taules ja hi són. Toca on van les cadires per tenir la figura 4.'
                    : P && P.id === 'piscina'
                      ? "L'aigua ja hi és. Toca on van les rajoles per tenir la figura 4."
                      : `La figura 3 ja hi és. Toca on falten ${U(P)} per tenir la figura 4.`,
            buida: P => `Encara no hi has posat cap ${U(P, 1)}.`,
            falten: "Encara no és la figura 4: n'hi falten.",
            sobren: "Encara no és la figura 4: n'hi sobren.",
            forma: "Encara no: la quantitat és bona, però la forma no. Mira com creixen les altres figures.",
            marca: "T'he marcat el que hi ha de nou a la figura 3.",
            fet: (P, k) =>
                P && P.posada ? `Fet! Hi has afegit ${k} ${U(P, k)}.` : `Fet! La figura 4 té ${k} ${U(P, k)}.`,
        },

        pas2: {
            titol: (P, n) => `${Quants(P)} en té la figura ${n}?`,
            enunciat: "No la dibuixis. Mira com creixen i pensa-ho.",
            ambFormula: f => `Ara ja tens la fórmula: ${f}.`,
            mostra: n => `Ensenya'm la figura ${n}`,
            ajorna: 'Ho deixo per a després',
            buida: 'Escriu un nombre.',
            fix: (v, d, n) => `${v} és ${d} · ${n}. Prova-ho amb la figura 1: ${d} · 1 fa ${d}. I si ho comptes?`,
            compartit: (v, a, n) => `${v} és ${a} · ${n}. Prova-ho amb la figura 2: ${a} · 2 fa ${2 * a}. I si ho comptes?`,
            proporcional5: (v, k) =>
                k === 2
                    ? `${v} és el doble de la figura 5. I la figura 4, és el doble de la figura 2?`
                    : `${v} és ${k} vegades la figura 5. I la figura 4, és el doble de la figura 2?`,
            proporcional4: (v, k) => `${v} és ${k} vegades la figura 4. I la figura 4, és el doble de la figura 2?`,
            pas: (n, k) => `Gairebé. De la figura 4 a la ${n} hi ha ${k} passos: potser te n'has saltat un, o l'has comptat dues vegades.`,
            mateixpas: 'Hi has afegit sempre els mateixos. Compta quants se n’afegeixen de la figura 2 a la 3, i de la 3 a la 4.',
            quadrat: (v, n) => `${v} és ${n} · ${n}. Prova-ho amb la figura 2: 2 · 2 fa 4. I si ho comptes?`,
            altre: v => `No són ${v}. Prova la teva idea amb la figura 3: et dona el que hi ha?`,
            fet: (P, v) => `Sí: ${v} ${U(P)}.`,
        },

        pas3: {
            titol: 'Pinta la figura 5 com la veus',
            enunciat: "Cada part, d'un color. No hi ha cap manera dolenta.",
            falten: k => (k === 1 ? 'Encara en queda 1 sense pintar.' : `Encara en queden ${k} sense pintar.`),
            tota: "Tota d'un color",
            jaesta: 'Ja està',
            paleta: 'Color per pintar',
        },

        pas4: {
            titol: 'I a la figura *n*?',
            enunciat: P => `Escriu ${quants(P)} ${U(P)} hi haurà de cada color.`,
            enunciatUn: P => `Escriu ${quants(P)} ${U(P)} hi haurà.`,
            tota: 'Tota la figura:',
            camp: c => `Color ${c}, a la figura n`,
            sintaxi: {
                buida: 'Et falta escriure una expressió.',
                caracter: c => `No entenc «${c}».`,
                variable: c => `Fes servir la lletra *n*, i no «${c}».`,
                operand: "L'expressió no està acabada: hi falta un nombre o una *n*.",
                parentesi: 'Hi ha un parèntesi sense tancar o sense obrir.',
                llarga: "L'expressió és massa llarga. N'hi ha una de més curta.",
            },
            cinc: (c, te, e, v) => `A la figura 5 n'hi ha ${te} de color ${c}, i ${e} dona ${v}.`,
            cincUn: (te, e, v) => `La figura 5 en té ${te}, i ${e} dona ${v}.`,
            contra: (n, e, v, c, te) => `A la figura 5 va bé. Mira la **figura ${n}**: ${e} dona ${v}, i de color ${c} n'hi ha ${te}.`,
            contraUn: (n, v, te) => `A la figura 5 va bé. Mira la **figura ${n}**: la teva fórmula dona ${v}, i en té ${te}.`,
            peu: n => `La figura ${n}, amb els teus colors`,
            fet: (P, f) => `Fet! La figura *n* té ${f} ${U(P)}.`,
            ajuda: "Ajuda'm",
            ajudaTitol: c => `Mira només el color ${c}. A la figura 5 n'hi ha %. Quants n'hi haurà a la 6? I a la 10?`,
            ajudaUn: "La figura 5 en té %. Quants en té la 6? I la 10?",
            ajudaMal: n => `A la figura ${n} no quadra. Mira què s'hi afegeix a cada figura.`,
            ajudaBe: 'Molt bé. Pensa què has fet per saber la 10, i fes-ho igual amb la *n*.',
        },

        // L'escala: els passos 3, 4 i 5 són diferents dels altres patrons
        dues: {
            pas: 'Dues escales',
            titol: 'Dues escales iguals',
            enunciat: "Una escala sola costa de comptar. Aquí en tens dues d'iguals, de la figura 5.",
            junta: "Gira'n una i ajunta-les",
            separades: "Dues escales iguals, l'una al costat de l'altra",
            juntes: 'Les dues escales fan un rectangle de 5 columnes i 6 files',
            pregunta: 'Quantes rajoles hi ha entre totes dues?',
            una: "Aquestes són les d'una escala sola. I entre totes dues?",
            altre: v => `No són ${v}. Ara fan un rectangle: quantes columnes té? I quantes files?`,
            fet: v => `Sí: ${v} entre totes dues.`,
            enunciat4: 'Escriu quantes rajoles hi ha entre totes dues, i quantes en una de sola.',
            files: ['Totes dues', 'Una sola'],
            cinc: [
                (te, e, v) => `Les dues escales de la figura 5 en tenen ${te}, i ${e} dona ${v}.`,
                (te, e, v) => `Una escala de la figura 5 en té ${te}, i ${e} dona ${v}.`,
            ],
            contra: [
                (n, te, e, v) => `A la figura 5 va bé. Mira la **figura ${n}**: entre totes dues en tenen ${te}, i ${e} dona ${v}.`,
                (n, te, e, v) => `A la figura 5 va bé. Mira la **figura ${n}**: una escala en té ${te}, i ${e} dona ${v}.`,
            ],
            ajuda: ['Entre totes dues, a la figura 5 en tenen %. Quantes en tenen a la 6? I a la 10?', 'Una escala de la figura 5 en té %. Quantes en té la 6? I la 10?'],
            enunciat5: pron => `Aquesta és la seva fórmula. Pinta el rectangle de les dues escales com el veu ${pron}.`,
        },

        pas5: {
            noms: [
                ["L'Aminata", 'ella'],
                ['En Pol', 'ell'],
                ['La Júlia', 'ella'],
                ["L'Omar", 'ell'],
                ['La Wen', 'ella'],
                ['En Biel', 'ell'],
                ['La Fatou', 'ella'],
                ['En Samuel', 'ell'],
            ],
            titol: nom => `${nom} ho veu diferent`,
            enunciat: pron => `Aquesta és la seva fórmula. Pinta la figura 5 com la veu ${pron}.`,
            quant: e => `A la figura 5, la *n* val 5. Quant fa ${e}?`,
            quants: (c, vol, te) => `De color ${c} n'hi ha d'haver ${vol}, i n'has pintat ${te}.`,
            repetir: 'Els nombres quadren, però aquesta pintura no es pot repetir a la figura 6. Busca parts que creixin igual a cada figura.',
            fet: (a, b) => `Fet! ${a} i ${b} compten la mateixa figura. Per això donen sempre el mateix nombre.`,
            fetIgual: a => `Fet! ${a} també compta aquesta figura.`,
        },

        pas6: {
            titol: "A l'inrevés",
            formula: 'La teva fórmula:',
            si: (P, k) => `Quina figura té ${k} ${U(P)}?`,
            no: (P, k) => `I quina en té ${k}, ${m(P) ? 'justos' : 'justes'}?`,
            la: 'La figura',
            cap: "No n'hi ha cap",
            buida: 'Escriu el número de la figura.',
            val: (r, v, vol) => `La figura ${r} en té ${v}, i en volem ${vol}.`,
            fetSi: (r, v) => `Sí: la figura ${r} en té ${v}.`,
            multiple: (a, k) => `Exacte. ${a}*n* hauria de ser ${k}, i ${k} no és múltiple de ${a}.`,
            entremig: (s, v, a, b) => `Exacte. ${s} hauria de fer ${v}. Però ${a} es queda curt i ${b} ja es passa.`,
            final: 'Has acabat aquest patró. Totes aquestes fórmules diuen el mateix:',
            acaba: 'Torna als patrons',
        },
    };
});
