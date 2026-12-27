/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: El controlador: la portada, els sis passos de cada patró, l'enllaç de cada
 *      patró (#fila) i el que es desa al navegador (patrons:v1:estat).
 * ARQUITECTURA: Cada pas és una funció que torna els nodes de la pantalla. El que
 *      l'alumne fa mentre és al pas viu a S.local; el que ja ha fet, a l'estat.
 *      ?tots=1 (o data-proves al <body>) obre els patrons que encara són en proves.
 * DEPENDÈNCIES: tots els altres scripts (vegeu l'ordre a index.html).
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el, frase, mat, avis, anuncia, llegeix, desa, teclat, escriu, enter } = window.Comu;
    const { Cataleg, Comprova, Formula, Estat, Textos: T, Dibuix } = window;
    const CLAU = 'patrons:v1:estat';
    const COLORS = ['blau', 'taronja', 'verd', 'lila']; // la classe CSS de cada color
    const PROVES = /[?&]tots=1\b/.test(location.search) || document.body.dataset.proves === '1';

    const S = { E: Estat.valida(llegeix(CLAU)), P: null, p: null, pas: 0, local: {} };
    const guarda = () => desa(CLAU, S.E);
    const disponible = P => P.obert || PROVES;

    // ── Marc comú ───────────────────────────────────────────────────────────
    function mostra(nodes) {
        const cos = $('cos');
        cos.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
        $('torna').hidden = !S.P;
        $('nom').textContent = S.P ? S.P.nom : T.titol;
        document.title = (S.P ? S.P.nom + ' · ' : '') + T.titol + ' · Step Quiz';
        window.scrollTo(0, 0);
        const t = cos.querySelector('h1');
        if (t && S.jaMostrat) t.focus({ preventScroll: true });
        S.jaMostrat = true;
    }
    const titol = text => el('h1', { tabindex: -1 }, frase(text));
    const boto = (text, quan, classe) => el('button', { type: 'button', class: 'boto ' + (classe || ''), onclick: quan }, frase(text));
    const botoText = (text, quan) => el('button', { type: 'button', class: 'boto-text', onclick: quan }, text);
    /** La caixa dels missatges d'un pas: di('mal', …) l'escriu i l'anuncia. */
    function missatges() {
        const caixa = el('div', { class: 'avis' });
        return {
            caixa,
            di(tipus, contingut) {
                avis(caixa, tipus, contingut);
                anuncia(caixa.textContent);
                caixa.scrollIntoView({ block: 'nearest' });
            },
        };
    }
    /** «text amb {}» i una expressió → la frase amb l'expressió ben escrita al mig. */
    const amb = (text, ...exprs) =>
        text.split(/(\{\d\})/).map(t => (/^\{\d\}$/.test(t) ? mat(exprs[Number(t[1])]) : frase(t)));

    // ── Portada ─────────────────────────────────────────────────────────────
    function portada() {
        S.P = S.p = null;
        mostra([
            titol(T.inici.titol),
            el('p', {}, T.inici.lema),
            Cataleg.GRUPS.map(g => [
                el('h3', {}, T.inici.grups[g]),
                el('div', { class: 'targes' }, Cataleg.LLISTA.filter(P => P.grup === g).map(targeta)),
            ]),
        ]);
    }
    function targeta(P) {
        const pot = disponible(P),
            fet = S.E.patrons[P.id] && S.E.patrons[P.id].fets.every(Boolean);
        return el(
            'button',
            { type: 'button', class: 'targa', disabled: !pot, onclick: () => navega(P.id) },
            Dibuix.figura(P, 3, { ample: 92, alt: 70, u: 28 }),
            el('span', {}, P.nom),
            pot ? null : el('small', {}, T.inici.aviat),
            fet ? el('em', {}, '✓', el('span', { class: 'sr' }, ' ' + T.inici.fet)) : null
        );
    }

    // ── Passos ──────────────────────────────────────────────────────────────
    function obre(P) {
        S.P = P;
        S.p = Estat.per(S.E, P.id);
        ves(Estat.seguent(S.p) || 1);
    }
    function ves(k) {
        S.pas = k;
        S.local = {};
        pinta();
    }
    function pinta() {
        const passos = el(
            'ol',
            { 'class': 'passos', 'aria-label': 'Passos' },
            T.passos.map((n, i) => {
                const k = i + 1,
                    nom = k === 3 && S.P.dues ? T.dues.pas : n,
                    fet = S.p.fets[i],
                    ara = k === S.pas,
                    pendent = k === 2 && S.p.ajorna && !fet;
                return el(
                    'li',
                    {},
                    el(
                        'button',
                        {
                            'type': 'button',
                            'class': ara ? 'ara' : fet ? 'fet' : pendent ? 'pendent' : '',
                            'disabled': !Estat.obert(S.p, k),
                            'aria-current': ara ? 'step' : null,
                            'aria-label': `${k}. ${nom}${fet ? ' (fet)' : ''}`,
                            'onclick': () => ves(k),
                        },
                        fet && !ara ? '✓' : String(k)
                    )
                );
            })
        );
        mostra([passos, [pas1, pas2, S.P.dues ? pas3Dues : pas3, pas4, pas5, pas6][S.pas - 1](), S.p.fets.some(Boolean) ? denou() : null]);
    }
    /** «Torna a començar», a sota de tot: primer pregunta, perquè esborra el que s'ha fet. */
    function denou() {
        const lloc = el('div', { class: 'peu-pas' });
        const tanca = () => lloc.replaceChildren(botoText(T.denou, demana));
        function demana() {
            const no = boto(T.no, tanca, 'segon');
            const si = boto(T.si, () => {
                delete S.E.patrons[S.P.id];
                guarda();
                obre(S.P);
            }, 'segon');
            lloc.replaceChildren(el('p', { class: 'pregunta' }, T.segur), el('div', { class: 'dos' }, no, si));
            no.focus({ preventScroll: true });
            lloc.scrollIntoView({ block: 'nearest' });
        }
        tanca();
        return lloc;
    }
    function fet(k) {
        S.p.fets[k - 1] = true;
        guarda();
    }
    /** Canvia el botó principal per «Continua», que porta al pas que toca. */
    function continua(accions, nodes) {
        const b = boto(T.continua, () => ves(Estat.seguent(S.p) || S.pas + 1));
        accions.replaceChildren(...[].concat(nodes || []), b);
        b.focus({ preventScroll: true });
    }
    /** Les figures, totes a la mateixa escala: la més gran que les fa cabre en una fila de 296 px. */
    function filaFigures(nums, color) {
        const amples = nums.map(n => {
            const c = Cataleg.caixa(S.P.figura(n));
            return c.x1 - c.x0 + 0.32;
        });
        let u = 22;
        while (u > 8 && amples.reduce((s, w) => s + Math.max(54, w * u), 18 * (nums.length - 1)) > 296) u -= 0.5;
        if (u <= 8) u = 14; // no hi caben: dues files
        return el(
            'div',
            { class: 'panell fila' },
            nums.map(n =>
                el(
                    'figure',
                    {},
                    Dibuix.figura(S.P, n, { u, color: p => (color ? color(p, n) : 'gris') }),
                    el('figcaption', {}, T.figura(n))
                )
            )
        );
    }

    // ── Pas 1 · Fes la figura 4 ─────────────────────────────────────────────
    function pas1() {
        const P = S.P,
            L = S.local,
            quietes = P.posada ? P.figura(3) : [],
            ocupat = new Set(quietes.map(Cataleg.clau)),
            llocs = Cataleg.llocs(P).filter(l => !ocupat.has(Cataleg.clau(l)));
        L.posats = L.posats || new Set();
        const M = missatges(),
            noves = new Set(Cataleg.noves(P, 3).map(p => p.id));
        const figures = el('div', {}, filaFigures([1, 2, 3]));
        const orienta = p => (p.t !== 'p' ? '' : Math.abs(p.y1 - p.y2) < 0.01 ? 'horitzontal' : Math.abs(p.x1 - p.x2) < 0.01 ? 'vertical' : 'inclinat');
        const c = Cataleg.caixa(llocs);
        const etiqueta = p => {
            const x = p.t === 'p' ? Math.min(p.x1, p.x2) : p.x,
                y = p.t === 'p' ? Math.max(p.y1, p.y2) : p.y;
            return `${P.peca[0]} ${p.t === 'p' ? orienta(p) + ' ' : ''}columna ${Math.round(x - c.x0) + 1}, fila ${Math.round(c.y1 - y) + 1}`;
        };
        const tau = Dibuix.taulell({
            P,
            n: 4,
            quietes,
            actives: llocs,
            color: p => (L.posats.has(p.id) ? 'nou' : 'buit'),
            premuda: p => L.posats.has(p.id),
            etiqueta,
            quan: p => (L.posats.has(p.id) ? L.posats.delete(p.id) : L.posats.add(p.id)),
        });
        const accions = el('div', {}, boto(T.comprova, comprova));
        function comprova() {
            const r = Comprova.construccio(
                P,
                llocs.filter(l => L.posats.has(l.id))
            );
            if (r.ok) {
                M.di('be', T.pas1.fet(P, r.afegides));
                fet(1);
                continua(accions);
                return;
            }
            L.errors = (L.errors || 0) + (r.tipus === 'buida' ? 0 : 1);
            const marca = L.errors >= 2;
            if (marca) figures.replaceChildren(filaFigures([1, 2, 3], (p, n) => (n === 3 && noves.has(p.id) ? 'nou' : 'gris')));
            const text = T.pas1[r.tipus](P);
            M.di('mal', r.tipus === 'buida' ? text : text + ' ' + (marca ? T.pas1.marca(P) : T.pas1.mira(P)));
        }
        return [titol(T.pas1.titol), el('p', {}, T.pas1.enunciat(P)), figures, el('div', { class: 'taulell' }, tau.node), M.caixa, accions];
    }

    // ── Pas 2 · La figura llunyana ──────────────────────────────────────────
    function pas2() {
        const P = S.P,
            N = P.llunya,
            M = missatges(),
            v = n => Comprova.quants(P, n);
        let fins = 4;
        const figures = el('div', {}, filaFigures([1, 2, 3, 4]));
        const camp = el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'numeric', 'autocomplete': 'off', 'maxlength': 5, 'aria-label': T.pas2.titol(P, N) });
        const accions = el('div', {}, boto(T.comprova, comprova));
        const mes = botoText(T.pas2.mostra(5), () => {
            fins++;
            figures.replaceChildren(filaFigures(Array.from({ length: fins }, (_, i) => i + 1)));
            if (fins < 6) mes.textContent = T.pas2.mostra(6);
            else mes.hidden = true;
        });
        const despres = S.p.fets[3]
            ? null
            : botoText(T.pas2.ajorna, () => {
                  S.p.ajorna = true;
                  guarda();
                  ves(3);
              });
        function comprova() {
            const t = camp.value.trim(),
                x = /^\d+$/.test(t) ? Number(t) : NaN,
                r = Comprova.llunyana(P, x);
            camp.classList.toggle('mal', !r.ok && r.tipus !== 'buida');
            camp.classList.toggle('be', r.ok);
            if (r.ok) {
                M.di('be', T.pas2.fet(P, N, x));
                S.p.ajorna = false;
                fet(2);
                peu.replaceChildren();
                continua(accions);
                return;
            }
            const d = v(4) - v(3);
            const text = {
                buida: () => T.pas2.buida,
                fix: () => T.pas2.fix(P, x, d, N, v(1)),
                compartit: () => T.pas2.compartit(P, x, v(1), N, v(2)),
                proporcional5: () => T.pas2.proporcional5(P, x, N / 5),
                proporcional4: () => T.pas2.proporcional4(P, x),
                pas: () => T.pas2.pas(N),
                mateixpas: () => T.pas2.mateixpas(P, v(3) - v(2), d),
                quadrat: () => T.pas2.quadrat(P, x, N, v(2)),
                altre: () => T.pas2.altre(P, v(3)),
            }[r.tipus]();
            M.di('mal', frase(text));
            camp.focus();
        }
        enter(camp, comprova);
        const peu = el('div', { class: 'separats' }, mes, despres);
        const teva = S.p.fets[3] ? totalSeu() : null;
        return [
            titol(T.pas2.titol(P, N)),
            el('p', {}, teva ? amb(T.pas2.ambFormula('{0}'), teva) : T.pas2.enunciat),
            figures,
            el('div', { class: 'linia' }, camp, el('span', {}, P.peca[1])),
            M.caixa,
            accions,
            peu,
        ];
    }

    // ── Pintar (passos 3 i 5) ───────────────────────────────────────────────
    /** Un taulell per pintar la figura 5 de P amb els colors 0…k−1. */
    function pintor(P, pintura, k, quan) {
        let color = 0;
        const paleta = el('div', { 'class': 'paleta', 'role': 'radiogroup', 'aria-label': T.pas3.paleta });
        const triar = c => {
            color = c;
            [...paleta.children].forEach(b => b.setAttribute('aria-checked', String(Number(b.dataset.c) === c)));
        };
        for (let c = 0; c < k; c++)
            paleta.append(
                el('button', { 'type': 'button', 'class': 'color c-' + COLORS[c], 'role': 'radio', 'data-c': c, 'aria-label': T.colors[c], 'onclick': () => triar(c) })
            );
        paleta.append(el('button', { 'type': 'button', 'class': 'color goma', 'role': 'radio', 'data-c': -1, 'onclick': () => triar(-1) }, T.esborra));
        triar(0);
        const comptes = el('p', { class: 'comptes' });
        function compta() {
            const A = Comprova.analitza(P, pintura);
            comptes.replaceChildren(
                ...A.colors.map(c => el('span', {}, el('span', { class: 'mostra c-' + COLORS[c] }), `${T.colors[c]}: ${A.quants[c]}`))
            );
        }
        const F = P.figura(5);
        const tau = Dibuix.taulell({
            P,
            n: 5,
            quietes: [],
            actives: F,
            arrossega: true,
            color: p => (pintura[p.id] === undefined ? 'gris' : COLORS[pintura[p.id]]),
            premuda: p => pintura[p.id] !== undefined,
            etiqueta: p => `${P.peca[0]} ${F.indexOf(p) + 1} de ${F.length}: ${pintura[p.id] === undefined ? 'sense pintar' : T.colors[pintura[p.id]]}`,
            quan(p) {
                if (color < 0) delete pintura[p.id];
                else pintura[p.id] = color;
                compta();
                if (quan) quan();
            },
        });
        compta();
        return { nodes: [paleta, el('div', { class: 'taulell' }, tau.node), comptes], tau, compta, color: () => color };
    }

    // ── Pas 3 · Pinta-la com la veus ────────────────────────────────────────
    function pas3() {
        const P = S.P,
            M = missatges(),
            pintura = Object.assign({}, S.p.pintura);
        const pin = pintor(P, pintura, 4, () => avis(M.caixa));
        const igual = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
        const tota = boto(
            T.pas3.tota,
            () => {
                const c = Math.max(0, pin.color());
                P.figura(5).forEach(p => (pintura[p.id] = c));
                pin.tau.actualitza();
                pin.compta();
            },
            'segon'
        );
        const jaesta = boto(T.pas3.jaesta, () => {
            const A = Comprova.analitza(P, pintura);
            if (A.falten) return M.di('mal', T.pas3.falten(P, A.falten));
            if (!igual(pintura, S.p.pintura)) Estat.repinta(S.p, pintura);
            fet(3);
            ves(Estat.seguent(S.p) || 4);
        });
        return [titol(T.pas3.titol), el('p', {}, T.pas3.enunciat), pin.nodes, M.caixa, el('div', { class: 'dos' }, tota, jaesta)];
    }

    /** Les dues escales juntes, com si fossin un patró: la segona, taronja. */
    const juntes = P => ({ figura: n => P.figura(n).concat(P.copia(n)) });
    const colorJuntes = p => (p.id[0] === 'k' ? 'taronja' : 'blau');
    /** Pas 3 de l'escala · Dues d'iguals fan un rectangle. Res no es mou fins que l'alumne prem el botó. */
    function pas3Dues() {
        const P = S.P,
            M = missatges(),
            tau = el('div', { class: 'taulell' }),
            sota = el('div', {});
        const dibuixa = plegades => {
            const una = P.figura(5);
            const peces = plegades ? juntes(P).figura(5) : una.concat(una.map(p => Object.assign({}, p, { id: 'k' + p.id, x: p.x + 6 })));
            tau.replaceChildren(Dibuix.figura({ figura: () => peces }, 5, { u: 30, alt: 200, color: colorJuntes, etiqueta: plegades ? T.dues.juntes : T.dues.separades }));
        };
        function pregunta() {
            const camp = enter(el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'numeric', 'autocomplete': 'off', 'maxlength': 4, 'aria-label': T.dues.pregunta }), comprova);
            const accions = el('div', {}, boto(T.comprova, comprova));
            const bo = Comprova.deDues[0](P)(5);
            function comprova() {
                const t = camp.value.trim(),
                    x = /^\d+$/.test(t) ? Number(t) : NaN;
                camp.classList.toggle('mal', x !== bo);
                if (x !== bo) {
                    M.di('mal', Number.isNaN(x) ? T.pas2.buida : x * 2 === bo ? T.dues.una(x) : T.dues.altre);
                    return camp.focus();
                }
                M.di('be', T.dues.fet(bo));
                fet(3);
                continua(accions);
            }
            sota.replaceChildren(el('p', { class: 'pregunta' }, T.dues.pregunta), el('div', { class: 'linia' }, camp, el('span', {}, P.peca[1])), M.caixa, accions);
            if (S.p.fets[2]) {
                camp.value = bo;
                M.di('be', T.dues.fet(bo));
                continua(accions);
            } else camp.focus({ preventScroll: true });
        }
        const obreTot = () => {
            dibuixa(true);
            pregunta();
        };
        dibuixa(false);
        sota.append(boto(T.dues.junta, obreTot));
        if (S.p.fets[2]) obreTot();
        return [titol(T.dues.titol), el('p', {}, T.dues.enunciat), tau, sota];
    }

    // ── Pas 4 · La fórmula ──────────────────────────────────────────────────
    const TECLES = [
        { t: 'n', v: true },
        { t: '7' },
        { t: '8' },
        { t: '9' },
        { t: '(' },
        { t: ')' },
        { t: '²', nom: 'al quadrat' },
        { t: '4' },
        { t: '5' },
        { t: '6' },
        { t: '+', nom: 'més' },
        { t: '−', nom: 'menys' },
        { t: '⌫', acc: 'esborra', nom: 'esborra' },
        { t: '1' },
        { t: '2' },
        { t: '3' },
        { t: '·', nom: 'per' },
        { t: '0' },
    ];
    // l'escala necessita dividir: tres files de set
    const TECLES_DUES = ['n', '7', '8', '9', '(', ')', '²', '+', '4', '5', '6', '·', '/', '⌫', '−', '1', '2', '3', '0'].map(t => (t === '/' ? { t, nom: 'dividit entre' } : TECLES.find(k => k.t === t)));
    const totalSeu = () => {
        if (S.P.dues) return S.p.formules[1];
        const A = Comprova.analitza(S.P, S.p.pintura);
        return Comprova.total(A.colors.map(c => S.p.formules[c] || ''));
    };
    function pas4() {
        const P = S.P,
            M = missatges(),
            D = P.dues ? T.dues : null,
            A = D ? { colors: [0, 1], quants: [0, 1].map(c => Comprova.deDues[c](P)(5)) } : Comprova.analitza(P, S.p.pintura),
            un = A.colors.length === 1,
            nom = c => (D ? D.files[c] : T.colors[c]),
            tactil = window.matchMedia && matchMedia('(pointer: coarse)').matches;
        const camps = {};
        let actiu = null;
        const suma = el('div', { class: 'panell total', hidden: !!D }),
            sota = el('div', {}),
            accions = el('div', {}, boto(T.comprova, comprova));
        function refa() {
            const E = A.colors.map(c => camps[c].value.trim());
            suma.replaceChildren(T.pas4.tota + ' ', E.every(e => Formula.llegeix(e).ok) ? el('b', {}, mat(Comprova.total(E))) : '…');
        }
        const files = A.colors.map(c => {
            const camp = el('input', {
                'class': 'camp formula',
                'type': 'text',
                'inputmode': tactil ? 'none' : 'text',
                'autocomplete': 'off',
                'autocapitalize': 'none',
                'spellcheck': 'false',
                'maxlength': 40,
                'value': S.p.formules[c] || '',
                'aria-label': D ? nom(c) : T.pas4.camp(nom(c)),
                'onfocus': () => (actiu = camp),
                'oninput': () => {
                    camp.classList.remove('mal', 'be');
                    refa();
                },
            });
            camps[c] = enter(camp, comprova);
            return el(
                'tr',
                {},
                el('th', { scope: 'row' }, D ? null : el('span', { class: 'mostra c-' + COLORS[c] }), nom(c)),
                el('td', {}, String(A.quants[c])),
                el('td', {}, camp)
            );
        });
        actiu = camps[A.colors.find(c => !S.p.formules[c]) ?? A.colors[0]];
        const taula = el(
            'table',
            { class: 'taula' },
            el('tr', {}, el('td', {}), el('th', { scope: 'col' }, T.figura(5)), el('th', { scope: 'col' }, frase('Figura *n*'))),
            files
        );
        function comprova() {
            sota.replaceChildren();
            const textos = {};
            A.colors.forEach(c => (textos[c] = camps[c].value.trim()));
            const r = D ? Comprova.dues(P, textos) : Comprova.formules(P, S.p.pintura, textos);
            A.colors.forEach(c => camps[c].classList.toggle('be', r.ok));
            if (r.ok) {
                A.colors.forEach(c => (S.p.formules[c] = Formula.neta(textos[c])));
                M.di('be', amb(T.pas4.fet(P), r.total));
                fet(4);
                suma.hidden = tecles.hidden = ajuda.hidden = true;
                continua(accions);
                return;
            }
            const c = r.color,
                e = c === null ? '' : Formula.neta(textos[c]);
            if (c !== null) {
                camps[c].classList.add('mal');
                camps[c].focus();
            }
            if (r.tipus === 'sintaxi') {
                const t = T.pas4.sintaxi[r.error];
                M.di('mal', frase(typeof t === 'function' ? t(r.car) : t));
            } else if (D) {
                const text = r.tipus === 'cinc' ? D.cinc[c](r.te, r.valor) : D.contra[c](r.n, r.te, r.valor);
                M.di('mal', amb(text, e));
                if (r.tipus === 'contra') sota.replaceChildren(el('div', { class: 'taulell' }, Dibuix.figura(juntes(P), r.n, { u: 60, alt: 190, color: colorJuntes }), el('p', { class: 'peu-figura' }, T.figura(r.n))));
            } else if (r.tipus === 'cinc')
                M.di('mal', amb(un ? T.pas4.cincUn(P, r.te, r.valor) : T.pas4.cinc(P, T.colors[c], r.te, r.valor), e));
            else {
                M.di('mal', c === null || un ? amb(T.pas4.contraUn(P, r.n, r.te, r.valor)) : amb(T.pas4.contra(P, T.colors[c], r.n, r.te, r.valor), e));
                const col = A.estructural ? Comprova.repeteix(P, A, r.n) : null;
                sota.replaceChildren(
                    el(
                        'div',
                        { class: 'taulell' },
                        Dibuix.figura(P, r.n, { u: 60, alt: 190, color: p => (col ? COLORS[col[p.id]] : 'gris') }),
                        el('p', { class: 'peu-figura' }, col ? T.pas4.peu(r.n) : T.figura(r.n))
                    )
                );
            }
        }
        const tecles = teclat(D ? TECLES_DUES : TECLES, k => escriu(actiu, k));
        if (D) tecles.classList.add('set');
        const ajuda = el('div', {}, botoText(T.pas4.ajuda, () => ajuda.replaceChildren(pasAPas(P, A, un, camps, () => actiu))));
        refa();
        return [
            titol(T.pas4.titol(P)),
            el('p', {}, D ? D.enunciat4 : un ? T.pas4.enunciatUn : T.pas4.enunciat),
            el('div', { class: 'taulell' }, D ? Dibuix.figura(juntes(P), 5, { u: 40, ample: 230, alt: 170, color: colorJuntes, etiqueta: D.juntes }) : Dibuix.figura(P, 5, { u: 40, ample: 230, alt: 170, color: p => COLORS[S.p.pintura[p.id]] })),
            taula,
            suma,
            M.caixa,
            sota,
            tecles,
            accions,
            ajuda,
        ];
    }
    /** L'ajuda del pas 4: primer la figura 6 i la 10 d'un color, i després la n. */
    function pasAPas(P, A, un, camps, actiu) {
        const c = A.colors.find(k => camps[k] === actiu()) ?? A.colors[0],
            sol = !un && A.estructural,
            f = n => (P.dues ? Comprova.deDues[c](P)(n) : sol ? Comprova.delColor(P, A, c, n) : Comprova.quants(P, n));
        const M = missatges();
        const nums = [6, 10].map(n =>
            el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'numeric', 'maxlength': 4, 'autocomplete': 'off', 'aria-label': T.figura(n), 'data-n': n })
        );
        return el(
            'div',
            { class: 'panell' },
            el('p', {}, P.dues ? T.dues.ajuda[c](f(5)) : sol ? T.pas4.ajudaTitol(P, T.colors[c], f(5)) : T.pas4.ajudaUn(P, f(5))),
            el(
                'div',
                { class: 'linia' },
                nums.map(i => el('label', { class: 'etiqueta' }, T.figura(i.dataset.n), i)),
                boto(
                    T.comprova,
                    () => {
                        const mal = nums.find(i => Number(i.value) !== f(Number(i.dataset.n)));
                        nums.forEach(i => i.classList.toggle('mal', i === mal));
                        if (mal) M.di('mal', T.pas4.ajudaMal(mal.dataset.n));
                        else M.di('be', frase(T.pas4.ajudaBe));
                    },
                    'segon curt'
                )
            ),
            M.caixa
        );
    }

    // ── Pas 5 · Una altra manera de veure-la ────────────────────────────────
    function pas5() {
        const P = S.P,
            M = missatges(),
            Q = P.rect || P, // el que es pinta: a l'escala, el rectangle de totes dues
            manera = P.rect ? P.rect.maneres[0] : Comprova.altraManera(P, S.p.pintura),
            [nom, pron] = T.pas5.noms[Cataleg.LLISTA.indexOf(P) % T.pas5.noms.length],
            pintura = {};
        const xips = manera.parts.map((x, i) => [
            i ? el('span', { class: 'mes' }, '+') : null,
            el('span', { class: 'xip c-' + COLORS[i] }, mat(manera.parts.length > 1 && Formula.esSuma(x[0]) ? `(${x[0]})` : x[0])),
        ]);
        const suma = manera.parts.map(x => (Formula.esSuma(x[0]) ? `(${x[0]})` : x[0])).join(' + ');
        const pin = pintor(Q, pintura, manera.parts.length, () => avis(M.caixa));
        const accions = el('div', {}, boto(T.comprova, comprova));
        function comprova() {
            const r = Comprova.altra(Q, manera, pintura);
            if (r.ok) {
                const seva = totalSeu();
                M.di('be', seva === manera.expr ? amb(T.pas5.fetIgual, manera.expr) : amb(T.pas5.fet, seva, manera.expr));
                fet(5);
                continua(accions);
                return;
            }
            if (r.tipus === 'falten') return M.di('mal', T.pas3.falten(P, r.quants));
            if (r.tipus === 'repetir') return M.di('mal', T.pas5.repetir);
            S.local.errors = (S.local.errors || 0) + 1;
            const e = manera.parts[r.color][0];
            M.di(
                'mal',
                S.local.errors < 2 && /n/.test(e) ? amb(T.pas5.quant(P, T.colors[r.color]), e) : frase(T.pas5.quants(P, T.colors[r.color], r.vol, r.te))
            );
        }
        return [
            titol(T.pas5.titol(nom)),
            el('p', {}, P.rect ? T.dues.enunciat5(pron) : T.pas5.enunciat(pron)),
            el('p', { class: 'xips' }, manera.expr === suma ? null : [el('b', {}, mat(manera.expr)), el('span', { class: 'mes' }, '=')], P.rect ? [el('span', { class: 'mes' }, '('), xips, el('span', { class: 'mes' }, ')/2')] : xips),
            pin.nodes,
            M.caixa,
            accions,
        ];
    }

    // ── Pas 6 · A l'inrevés ─────────────────────────────────────────────────
    function pas6() {
        const P = S.P,
            seva = totalSeu(),
            segona = el('div', {});
        function pregunta(quina, quanBe) {
            const M = missatges();
            const camp = el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'numeric', 'maxlength': 5, 'autocomplete': 'off', 'aria-label': T.pas6.la });
            const respon = x => {
                const r = Comprova.inversa(P, quina, x);
                camp.classList.toggle('mal', !r.ok && r.tipus === 'val');
                camp.classList.toggle('be', r.ok && x !== 'cap');
                if (r.ok) {
                    accions.hidden = true;
                    camp.disabled = true;
                    quanBe(M, x);
                } else if (r.tipus === 'buida') M.di('mal', T.pas6.buida);
                else M.di('mal', T.pas6.val(P, x, r.valor, r.vol));
            };
            const envia = () => respon(/^\d+$/.test(camp.value.trim()) ? Number(camp.value) : NaN);
            enter(camp, envia);
            const accions = el('div', { class: quina === 'no' ? 'dos' : '' }, boto(T.comprova, envia), quina === 'no' ? boto(T.pas6.cap, () => respon('cap'), 'segon') : null);
            return [
                el('p', { class: 'pregunta' }, quina === 'si' ? T.pas6.si(P, P.si[0]) : T.pas6.no(P, P.no)),
                el('div', { class: 'linia' }, el('label', { class: 'etiqueta fila-camp' }, T.pas6.la, camp)),
                M.caixa,
                accions,
            ];
        }
        /** Per què cap figura en té P.no: 89 no és múltiple de 3, o cau entre dues figures seguides. */
        const perque = () => {
            if (P.perque) return amb(T.pas6.multiple(P.no, P.perque.a, P.perque.k), P.total);
            let n = 1;
            while (Comprova.quants(P, n + 1) < P.no) n++;
            return T.pas6.entremig(P, n, Comprova.quants(P, n), Comprova.quants(P, n + 1));
        };
        return [
            titol(T.pas6.titol),
            el('p', {}, T.pas6.formula + ' ', el('b', {}, mat(seva))),
            pregunta('si', (M, x) => {
                M.di('be', T.pas6.fetSi(P, x, P.si[0]));
                segona.replaceChildren(
                    ...pregunta('no', M2 => {
                        M2.di('be', perque());
                        fet(6);
                        const totes = [seva, ...P.maneres.concat(P.rect ? P.rect.maneres : []).map(m => m.expr), P.total].filter((e, i, a) => a.indexOf(e) === i);
                        segona.append(
                            el('div', { class: 'panell final' }, el('p', {}, T.pas6.final), el('ul', {}, totes.map(e => el('li', {}, mat(e))))),
                            boto(T.pas6.acaba, () => navega(''))
                        );
                        segona.lastChild.focus({ preventScroll: true });
                        segona.lastChild.scrollIntoView({ block: 'nearest' });
                    })
                );
                const c = segona.querySelector('input');
                if (c) c.focus({ preventScroll: true });
            }),
            segona,
        ];
    }

    // ── Engegada: l'adreça mana ─────────────────────────────────────────────
    let on = null; // l'id del patró obert, '' a la portada
    function ruta(id) {
        const P = Cataleg.per(id),
            nou = P && disponible(P) ? id : '';
        if (nou === on) return;
        on = nou;
        if (nou) obre(P);
        else portada();
    }
    /** Canvia l'adreça i la pantalla. No espera el hashchange: hi ha visors que no l'envien. */
    function navega(id) {
        try {
            location.hash = id;
        } catch (e) {
            // sense adreça també funciona
        }
        ruta(id);
    }
    const deAdreca = () => {
        try {
            return decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            return '';
        }
    };
    $('torna').textContent = T.torna;
    $('torna').addEventListener('click', () => navega(''));
    window.addEventListener('hashchange', () => ruta(deAdreca()));
    ruta(deAdreca());
})();
