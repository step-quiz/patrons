/**
 * ============================================================================
 * PROJECTE: patrons (Step Quiz, vanilla JS)
 * FITXER: js/ui/dibuix.js
 * ROL: Dibuixa les figures i el taulell amb SVG.
 *   figura(P, n, op)  una figura quieta. op.color(p) → 'gris' | 'blau' | …
 *   taulell(op)       peces que es toquen o es pinten arrossegant; amb el teclat,
 *                     fletxes per moure's i Enter o espai per tocar.
 * ARQUITECTURA: Els colors són classes (.c-blau…) definides a css/web.css. El
 *      model té la y cap amunt; aquí es canvia de signe.
 * DEPENDÈNCIES: js/ui/comu.js, js/motor/cataleg.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg, vei } = window.Comu;
    const Cataleg = window.Cataleg;
    const f = v => Math.round(v * 1000) / 1000;

    /** El dibuix d'una peça. */
    function forma(p, classe) {
        if (p.t === 'p') {
            const dx = p.x2 - p.x1,
                dy = p.y2 - p.y1,
                k = 0.1 / Math.hypot(dx, dy);
            return svg('line', {
                class: 'pal ' + classe,
                x1: f(p.x1 + dx * k),
                y1: f(-(p.y1 + dy * k)),
                x2: f(p.x2 - dx * k),
                y2: f(-(p.y2 - dy * k)),
            });
        }
        if (p.t === 'f') return svg('circle', { class: 'peca ' + classe, cx: f(p.x), cy: f(-p.y), r: 0.4 });
        const m = p.t === 'c' ? 0.24 : 0.45;
        return svg('rect', {
            class: 'peca ' + classe,
            x: f(p.x - m),
            y: f(-p.y - m),
            width: 2 * m,
            height: 2 * m,
            rx: p.t === 'c' ? 0.1 : 0.08,
        });
    }
    /** La zona que es pot tocar: més gran que la peça. */
    function zona(p) {
        if (p.t === 'p')
            return svg('line', { class: 'zona-pal', x1: f(p.x1), y1: f(-p.y1), x2: f(p.x2), y2: f(-p.y2) });
        const m = p.t === 'c' ? 0.36 : 0.5;
        return svg('rect', { class: 'zona', x: f(p.x - m), y: f(-p.y - m), width: 2 * m, height: 2 * m });
    }
    function fons(P, n) {
        return (P.fons ? P.fons(n) : []).map(b =>
            b.t === 'taula'
                ? svg('rect', { class: 'fusta', x: f(b.x - 0.43), y: f(-b.y - 0.43), width: 0.86, height: 0.86, rx: 0.07 })
                : svg('rect', { class: 'aigua', x: b.x - 0.5, y: f(-(b.y + b.h - 0.5)), width: b.w, height: b.h, rx: 0.1 })
        );
    }
    const vista = (c, m) => [f(c.x0 - m), f(-c.y1 - m), f(c.x1 - c.x0 + 2 * m), f(c.y1 - c.y0 + 2 * m)];

    /** op: { color(p), ample i alt màxims en píxels, u = píxels per casella com a molt, etiqueta } */
    function figura(P, n, op) {
        const o = Object.assign({ color: () => 'gris', ample: 330, alt: 260, u: 30 }, op);
        const F = P.figura(n),
            v = vista(Cataleg.caixa(F), 0.16),
            u = Math.min(o.u, o.ample / v[2], o.alt / v[3]);
        return svg(
            'svg',
            {
                'class': 'figura',
                'viewBox': v.join(' '),
                'width': f(v[2] * u),
                'height': f(v[3] * u),
                'role': 'img',
                'aria-label': o.etiqueta || `Figura ${n}`,
            },
            fons(P, n),
            F.map(p => forma(p, 'c-' + o.color(p)))
        );
    }

    /**
     * op: { P, n (per al fons), quietes: peces, actives: peces, color(p), quan(p), etiqueta(p),
     *       premuda(p) → aria-pressed, arrossega: true per pintar passant-hi el dit, marge }
     * Torna { node, actualitza() }: actualitza() repinta sense refer el dibuix (no es perd el focus).
     */
    function taulell(op) {
        const totes = op.quietes.concat(op.actives);
        const v = vista(Cataleg.caixa(totes), op.marge || 0.3);
        const nodes = op.actives.map((p, i) => {
            const g = svg(
                'g',
                { 'class': 'lloc', 'role': 'button', 'tabindex': i ? -1 : 0, 'data-i': i },
                zona(p),
                forma(p, 'c-buit')
            );
            return { p, g, d: g.lastChild };
        });
        const node = svg(
            'svg',
            { class: 'tauler' + (op.arrossega ? ' arrossega' : ''), viewBox: v.join(' '), role: 'group' },
            fons(op.P, op.n),
            op.quietes.map(p => forma(p, 'c-gris')),
            nodes.map(x => x.g)
        );
        const de = e => {
            const g = e && e.closest ? e.closest('.lloc') : null;
            return g && node.contains(g) ? nodes[Number(g.getAttribute('data-i'))] : null;
        };
        function actualitza() {
            nodes.forEach(({ p, g, d }) => {
                d.setAttribute('class', (p.t === 'p' ? 'pal' : 'peca') + ' c-' + op.color(p));
                g.setAttribute('aria-label', op.etiqueta(p));
                g.setAttribute('aria-pressed', String(!!op.premuda(p)));
            });
        }
        const toca = x => {
            if (!x) return;
            op.quan(x.p);
            actualitza();
        };
        if (op.arrossega) {
            let ultim = null;
            node.addEventListener('pointerdown', e => {
                const x = de(e.target);
                if (!x) return;
                e.preventDefault();
                ultim = x;
                toca(x);
            });
            node.addEventListener('pointermove', e => {
                if (!ultim || !(e.buttons || e.pointerType === 'touch')) return;
                const x = de(document.elementFromPoint(e.clientX, e.clientY));
                if (x && x !== ultim) {
                    ultim = x;
                    toca(x);
                }
            });
            ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => node.addEventListener(t, () => (ultim = null)));
        } else node.addEventListener('click', e => toca(de(e.target)));
        node.addEventListener('keydown', e => {
            const x = de(e.target);
            if (!x) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toca(x);
                return;
            }
            const y = vei(
                nodes.map(k => k.g),
                x.g,
                e.key
            );
            if (/^Arrow/.test(e.key)) e.preventDefault();
            if (y) {
                x.g.setAttribute('tabindex', '-1');
                y.setAttribute('tabindex', '0');
                y.focus();
            }
        });
        actualitza();
        return { node, actualitza };
    }

    window.Dibuix = { figura, taulell };
})();
