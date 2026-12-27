/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js), en segona persona, i sense dir mai la solució.
 *      Abans de tocar-ne cap: skill estil-textos-mates, i revisió frase per frase.
 * ARQUITECTURA: Dades pures. **negreta** i *variable* els escriu Comu.frase, i
 *      {0} i {1} són expressions, que hi posa app.js. P és el patró: en surten el
 *      nom de les peces i el gènere (escuradents, m; rajoles, fitxes i cadires, f).
 *      tests/textos.test.js els escriu tots, amb tots els patrons.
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
    /** «d'escuradents», «de rajoles» */
    const dU = P => (/^[aeiou]/.test(U(P)) ? "d'" : 'de ') + U(P);
    /** «3 escuradents», «un escuradents», «una rajola» */
    const peces = (P, k) => `${k === 1 ? (m(P) ? 'un' : 'una') : k} ${U(P, k)}`;
    /** «té 3 escuradents», «té una rajola», «no té cap fitxa» */
    const te = (P, k) => (k === 0 ? `no té cap ${U(P, 1)}` : `té ${peces(P, k)}`);
    // Formula.text escriu «—» quan s'ha de dividir entre 0
    /** «dona 10 quan n val 5» */
    const dona = (v, n) =>
        v === '—' ? `no es pot calcular quan *n* val ${n}, perquè s'ha de dividir entre 0` : `dona ${v} quan *n* val ${n}`;
    /** Una expressió (o la fórmula) que va bé a la figura 5 i falla a la figura n, on hi ha el que diu hiHa. */
    const contra = (que, n, hiHa, v) =>
        `Encara no. ${que} serveix per a la figura 5, però no per a la **figura ${n}**. ` +
        (v === '—' ? `Quan *n* val ${n}, s'ha de dividir entre 0, i això no es pot fer.` : `${hiHa}. En canvi, ${/fórmula/.test(que) ? 'la fórmula' : "l'expressió"} ${dona(v, n)}.`);
    /** Un càlcul que no funciona amb una figura petita: s'hi fa igual, i es compara amb el que hi ha. */
    const falla = (P, v, calcul, k, petit, quantes) =>
        `Encara no. El nombre ${v} és ${calcul}. Amb la figura ${k}, el mateix càlcul dona ${petit}. En canvi, la figura ${k} ${te(P, quantes)}.`;
    /** Qui multiplica una figura petita: 65 és cinc vegades la figura 4. A cap patró la figura 4 no és el doble de la 2. */
    const vegades = (P, v, quantes, fig) =>
        `Encara no. El nombre ${v} és ${quantes} nombre ${dU(P)} de la figura ${fig}. Aquest càlcul no serveix sempre. Per exemple, la figura 4 no té el doble ${dU(P)} que la figura 2.`;

    return {
        titol: 'Patrons',
        torna: '‹ Patrons',
        colors: ['blau', 'taronja', 'verd', 'lila'],
        esborra: 'Esborra',
        comprova: 'Comprova',
        continua: 'Continua',
        denou: 'Torna a començar',
        segur: 'Vols esborrar tot el que has fet en aquest patró?',
        si: 'Sí, esborra-ho',
        no: 'No, deixa-ho',
        figura: n => `Figura ${n}`,
        inici: {
            titol: 'Tria un patró',
            lema: 'Observa com creixen les figures i troba una fórmula que digui quantes peces té cada figura.',
            grups: { 1: 'Escuradents i cadires', 2: 'Rajoles i fitxes', 3: "Cada vegada s'hi afegeixen més rajoles" },
            aviat: 'Aviat',
            fet: 'fet',
        },
        passos: ['Fes la figura 4', 'La figura llunyana', 'Pinta-la', 'La fórmula', 'Una altra manera', "A l'inrevés"],

        pas1: {
            titol: 'Fes la figura 4',
            enunciat: P =>
                P && P.id === 'taules'
                    ? "Les quatre taules de la figura 4 ja estan dibuixades. Toca els llocs on hi ha d'haver una cadira."
                    : P && P.id === 'piscina'
                      ? "L'aigua de la figura 4 ja està dibuixada. Toca els llocs on hi ha d'haver una rajola."
                      : `La figura 3 ja està dibuixada. Toca els llocs on falten ${U(P)} per formar la figura 4.`,
            buida: P => `Encara no hi has posat cap ${U(P, 1)}.`,
            falten: P => `Encara no és la figura 4, perquè hi falten ${U(P)}.`,
            sobren: P => `Encara no és la figura 4, perquè hi sobren ${U(P)}.`,
            forma: P => `Encara no és la figura 4. El nombre ${dU(P)} és correcte, però n'hi ha ${m(P) ? 'algun' : 'alguna'} fora de lloc.`,
            // després de falten, sobren i forma: el primer cop, on ha de mirar; a partir del segon, ja marcades
            mira: P => `Fixa't en ${m(P) ? 'els' : 'les'} ${U(P)} que s'afegeixen de la figura 2 a la figura 3.`,
            marca: P => `A dalt hi tens ${m(P) ? 'marcats els' : 'marcades les'} ${U(P)} que s'afegeixen de la figura 2 a la figura 3.`,
            fet: (P, k) =>
                P && P.posada ? `Fet! De la figura 3 a la figura 4 s'afegeixen ${peces(P, k)}.` : `Fet! La figura 4 ${te(P, k)}.`,
        },

        pas2: {
            titol: (P, n) => `${Quants(P)} ${U(P)} té la figura ${n}?`,
            enunciat: "No cal que la dibuixis. Fixa't en com creixen les figures i busca una manera de calcular-ho.",
            ambFormula: f => `Ara ja tens una fórmula per calcular-ho: ${f}.`,
            mostra: n => `Ensenya'm la figura ${n}`,
            ajorna: 'Deixa-ho per a després',
            buida: 'Escriu un nombre.',
            fix: (P, v, d, n, una) => falla(P, v, `${d} · ${n}`, 1, `${d} · 1 = ${d}`, una),
            compartit: (P, v, una, n, dues) => falla(P, v, `${una} · ${n}`, 2, `${una} · 2 = ${2 * una}`, dues),
            quadrat: (P, v, n, dues) => falla(P, v, `${n} · ${n}`, 2, '2 · 2 = 4', dues),
            proporcional5: (P, v, k) => vegades(P, v, k === 2 ? 'el doble del' : 'quatre vegades el', 5),
            proporcional4: (P, v) => vegades(P, v, 'cinc vegades el', 4),
            pas: n => `Encara no, però només t'has equivocat d'un pas. De la figura 4 a la figura ${n} hi ha ${n - 4} passos, perquè ${n} − 4 = ${n - 4}.`,
            mateixpas: (P, a, b) =>
                `Encara no. No s'afegeix sempre el mateix nombre ${dU(P)}. De la figura 2 a la figura 3 se n'afegeixen ${a}. En canvi, de la figura 3 a la figura 4 se n'afegeixen ${b}.`,
            altre: (P, tres) => `Encara no. Prova el teu càlcul amb la figura 3: ha de donar ${tres}, perquè la figura 3 ${te(P, tres)}.`,
            fet: (P, n, v) => `Fet! La figura ${n} té ${v} ${U(P)}.`,
        },

        pas3: {
            titol: 'Pinta la figura 5 com la veus',
            enunciat: "Divideix la figura en parts i pinta cada part d'un color. Totes les maneres són vàlides. Després, els colors t'ajudaran a escriure la fórmula.",
            falten: (P, k) => `Encara ${k === 1 ? 'queda' : 'queden'} ${peces(P, k)} sense pintar.`,
            tota: "Pinta-la tota d'un color",
            jaesta: 'Ja està',
            paleta: 'Color per pintar',
        },

        pas4: {
            titol: P => `${Quants(P)} ${U(P)} té la figura *n*?`,
            enunciat: 'Escriu una expressió per a cada color. Ha de servir per a totes les figures, no només per a la figura 5.',
            enunciatUn: 'Escriu una expressió que serveixi per a totes les figures, no només per a la figura 5.',
            tota: 'Tota la figura:',
            camp: c => `Color ${c}, a la figura n`,
            sintaxi: {
                buida: 'Et falta escriure una expressió.',
                caracter: c => `No entenc el signe «${c}». Escriu, per exemple, 5*n* + 2.`,
                variable: c => `Fes servir la lletra *n* en comptes de la lletra «${c}».`,
                operand: "L'expressió no està completa, perquè hi falta un nombre o la lletra *n*.",
                parentesi: 'Hi ha un parèntesi sense obrir o sense tancar.',
                llarga: "Aquesta expressió és massa complicada. Busca'n una de més senzilla.",
            },
            cinc: (P, c, k, v) => `Encara no. La figura 5 ${te(P, k)} de color ${c}. En canvi, l'expressió {0} ${dona(v, 5)}.`,
            cincUn: (P, k, v) => `Encara no. La figura 5 ${te(P, k)}. En canvi, l'expressió {0} ${dona(v, 5)}.`,
            contra: (P, c, n, k, v) => contra("L'expressió {0}", n, `La figura ${n} ${te(P, k)} de color ${c}`, v),
            contraUn: (P, n, k, v) => contra('La teva fórmula', n, `La figura ${n} ${te(P, k)}`, v),
            peu: n => `La figura ${n}, amb els teus colors`,
            fet: P => `Fet! La figura *n* té {0} ${U(P)}.`,
            ajuda: "Ajuda'm",
            ajudaTitol: (P, c, k) => `Fixa't només en el color ${c}. La figura 5 ${te(P, k)} d'aquest color. ${Quants(P)} en té la figura 6? I ${quants(P)} en té la figura 10?`,
            ajudaUn: (P, k) => `La figura 5 ${te(P, k)}. ${Quants(P)} en té la figura 6? I ${quants(P)} en té la figura 10?`,
            ajudaMal: n => `Encara no. Revisa el nombre de la figura ${n}. Fixa't en què canvia d'una figura a la següent.`,
            ajudaBe: 'Fet! Recorda quin càlcul has fet per a la figura 10. Ara escriu el mateix càlcul amb la lletra *n* en comptes del nombre 10.',
        },

        // L'escala: els passos 3, 4 i 5 són diferents dels altres patrons
        dues: {
            pas: 'Dues escales',
            titol: 'Dues escales iguals',
            enunciat: "Sembla estrany, però és més ràpid comptar les rajoles de dues escales iguals que les d'una sola. Aquí tens dues vegades la figura 5.",
            junta: 'Gira una escala i ajunta-les',
            separades: "Dues escales iguals, l'una al costat de l'altra",
            juntes: 'Les dues escales formen un rectangle de 5 columnes i 6 files',
            pregunta: 'Quantes rajoles tenen les dues escales juntes?',
            una: v => `Encara no. El nombre ${v} correspon a una sola escala, i aquí n'hi ha dues.`,
            altre: 'Encara no. Les dues escales juntes formen un rectangle. Compta quantes files té i quantes rajoles hi ha a cada fila.',
            fet: v => `Fet! Les dues escales juntes tenen ${v} rajoles, perquè formen un rectangle de 5 × 6.`,
            enunciat4: 'Escriu una expressió per a les dues escales juntes i una altra per a una sola escala. Han de servir per a totes les figures.',
            files: ['Dues escales', 'Una escala'],
            cinc: [
                (k, v) => `Encara no. Les dues escales de la figura 5 tenen ${k} rajoles. En canvi, l'expressió {0} ${dona(v, 5)}.`,
                (k, v) => `Encara no. L'escala de la figura 5 té ${k} rajoles. En canvi, l'expressió {0} ${dona(v, 5)}.`,
            ],
            contra: [
                (n, k, v) => contra("L'expressió {0}", n, `Les dues escales de la figura ${n} tenen ${k} rajoles`, v),
                (n, k, v) => contra("L'expressió {0}", n, `L'escala de la figura ${n} té ${k === 1 ? 'una rajola' : k + ' rajoles'}`, v),
            ],
            ajuda: [
                k => `Les dues escales de la figura 5 tenen ${k} rajoles. Quantes en tenen les de la figura 6? I quantes en tenen les de la figura 10?`,
                k => `L'escala de la figura 5 té ${k} rajoles. Quantes en té l'escala de la figura 6? I quantes en té l'escala de la figura 10?`,
            ],
            enunciat5: pron => `Aquesta és la seva fórmula. Pinta el rectangle de les dues escales tal com el veu ${pron}. Cada color correspon a una part de la fórmula.`,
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
            titol: nom => `${nom} ho veu d'una altra manera`,
            enunciat: pron => `Aquesta és la seva fórmula. Pinta la figura 5 tal com la veu ${pron}. Cada color correspon a una part de la fórmula.`,
            quant: (P, c) => `Encara no. Calcula quant val l'expressió {0} quan *n* val 5. Aquest és el nombre ${dU(P)} que has de pintar de color ${c}.`,
            quants: (P, c, vol, k) =>
                `Encara no. ${k === 0 ? `No has pintat cap ${U(P, 1)}` : `Has pintat ${peces(P, k)}`} de color ${c}. En canvi, aquesta part de la fórmula val ${vol} quan *n* val 5.`,
            repetir: "Encara no. Els nombres són correctes, però aquesta manera de pintar només serveix per a la figura 5. Busca'n una que serveixi per a totes les figures.",
            fet: 'Fet! La teva fórmula {0} i la seva fórmula {1} compten la mateixa figura. Per tant, sempre donen el mateix nombre. Comprova-ho, per exemple, amb la figura 10.',
            fetIgual: 'Fet! La seva fórmula {0} és igual que la teva.',
        },

        pas6: {
            titol: "A l'inrevés",
            formula: 'La teva fórmula:',
            si: (P, k) => `Quina figura té ${k} ${U(P)}?`,
            no: (P, k) => `I quina figura té exactament ${k} ${U(P)}?`,
            la: 'La figura',
            cap: "No n'hi ha cap",
            buida: 'Escriu el número de la figura.',
            val: (P, r, v, vol) => `Encara no. La figura ${r} ${te(P, v)}, no ${vol}.`,
            fetSi: (P, r, v) => `Fet! La figura ${r} ${te(P, v)}.`,
            // {0}: la fórmula del patró, i val k quan a·n val r
            multiple: (k, a, r) => `Fet! No n'hi ha cap. Si l'expressió {0} valgués ${k}, llavors ${a}*n* valdria ${r}. Però ${r} no és múltiple de ${a}.`,
            entremig: (P, n, k, l) => `Fet! No n'hi ha cap, perquè la figura ${n} ${te(P, k)} i la figura ${n + 1} ja en té ${l}.`,
            final: 'Has acabat aquest patró. Totes aquestes fórmules donen sempre el mateix nombre. Són expressions equivalents:',
            acaba: 'Torna als patrons',
        },
    };
});
