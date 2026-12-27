#!/usr/bin/env python3
"""
PROJECTE: patrons (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa els patrons de cap a cap en un navegador de debò, amb la CSP de _headers
     i amb window[«clau»+«de»] definida (el visor de claude.ai ja fa servir el nom).
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors, fets = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True)
        ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
        g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
        g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        g.set_default_timeout(6000)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos'):
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        def pinta(manera):
            """Pinta amb el catàleg: cada peça, del color de la seva part (toc a toc)."""
            pla = g.evaluate(
                """([id, k]) => { const P = Cataleg.per(id), m = P.maneres[k];
                return P.figura(5).map(p => m.parts.findIndex(x => x[1].includes(p.a))); }""", manera)
            for c in sorted(set(pla)):
                g.locator('.color').nth(c).click()
                for i, x in enumerate(pla):
                    if x == c:
                        g.locator(f'.tauler [data-i="{i}"]').dispatch_event('pointerdown')
                        g.locator('.tauler').dispatch_event('pointerup')

        def acaba(id, d):
            """El pas 6, i tornar a la portada."""
            nonlocal fets
            g.fill('.camp', '3')
            clica('Comprova')
            g.fill('.camp', str(d['si'][1]))
            clica('Comprova')
            clica("No n'hi ha cap")
            espera('Has acabat aquest patró', f'{id} pas 6')
            foto(f'{id}-6')
            clica('Torna als patrons')
            espera('✓', f'{id} fet')
            g.reload()
            espera('✓', f'{id} desat')
            fets += 1

        g.goto(url)
        foto('portada')
        espera('Tria un patró', 'portada')
        ids = g.evaluate('Cataleg.LLISTA.map(P => P.id)')
        for id in ids:
            g.goto(url + '?tots=1')
            g.evaluate('localStorage.clear()')
            g.goto(url + '?tots=1#' + id)
            g.reload()
            d = g.evaluate("""id => { const P = Cataleg.per(id), f3 = new Set((P.posada ? P.figura(3) : []).map(Cataleg.clau)), f4 = new Set(P.figura(4).map(Cataleg.clau));
                const L = Cataleg.llocs(P).filter(l => !f3.has(Cataleg.clau(l)));
                return { llocs: L.map((l, i) => f4.has(Cataleg.clau(l)) ? i : -1).filter(i => i >= 0), bo: P.figura(P.llunya).length, si: P.si, m: P.maneres.map(m => m.parts.map(x => x[0])) } }""", id)
            # 1
            clica('Comprova')
            for i in d['llocs'][1:]:
                g.locator(f'.tauler [data-i="{i}"]').click(force=True)
            clica('Comprova')
            clica('Comprova')
            espera('A dalt hi tens marca', f'{id} pas 1')
            foto(f'{id}-1')
            g.locator(f'.tauler [data-i="{d["llocs"][0]}"]').click(force=True)
            clica('Comprova')
            espera('Fet!', f'{id} pas 1')
            clica('Continua')
            # 2: s'equivoca, i ho deixa per a després
            g.fill('.camp', '80' if id == 'fila' else '7')
            clica('Comprova')
            foto(f'{id}-2')
            clica("Ensenya'm la figura 5")
            clica('Deixa-ho per a després')
            if id == 'escala':
                # 3: dues escales iguals
                foto('escala-3a')
                clica('Gira una escala i ajunta-les')
                for x, diu in (('', 'Escriu un nombre'), ('15', 'correspon a una sola escala'), ('36', 'quantes files té')):
                    g.fill('.camp', x)
                    clica('Comprova')
                    espera(diu, f'escala pas 3 amb «{x}»')
                g.fill('.camp', '30')
                clica('Comprova')
                espera('Les dues escales juntes tenen 30 rajoles', 'escala pas 3')
                foto('escala-3')
                clica('Continua')
                # 4
                camps = g.locator('.formula')
                camps.nth(0).fill('6n')
                camps.nth(1).fill('3n')
                clica('Comprova')
                espera("Les dues escales de la figura 1 tenen 2 rajoles. En canvi, l'expressió dona 6 quan n val 1.", 'escala pas 4 mal')
                foto('escala-4mal')
                for i, e in enumerate(('n(n+1)', 'n(n+1)/2')):
                    camps.nth(i).fill('')
                    for t in e:
                        g.locator('.tecles button', has_text=t).first.click()
                foto('escala-4')
                clica('Comprova')
                espera('Fet! La figura n té n(n + 1)/2 rajoles', 'escala pas 4')
                clica('Continua')
                g.fill('.camp', str(d['bo']))
                g.press('.camp', 'Enter')
                clica('Continua')
                # 5: pinta el rectangle
                P5 = g.evaluate("Cataleg.per('escala').rect.figura(5).map(p => p.y === 1 ? 1 : 0)")
                for c in (0, 1):
                    g.locator('.color').nth(c).click()
                    for i, x in enumerate(P5):
                        if x == c:
                            g.locator(f'.tauler [data-i="{i}"]').dispatch_event('pointerdown')
                            g.locator('.tauler').dispatch_event('pointerup')
                clica('Comprova')
                espera('compten la mateixa figura', 'escala pas 5')
                foto('escala-5')
                clica('Continua')
                acaba(id, d)
                continue
            # 3
            clica('Ja està')
            espera('sense pintar', f'{id} pas 3')
            pinta([id, 0])
            foto(f'{id}-3')
            clica('Ja està')
            # 4: primer malament
            camps = g.locator('.formula')
            for i, e in enumerate(d['m'][0]):
                camps.nth(i).fill(e)
            camps.last.fill('n+1000')
            clica('Comprova')
            foto(f'{id}-4mal')
            camps.last.fill('')
            for t in d['m'][0][-1].replace(' ', ''):
                g.locator('.tecles button', has_text=t).first.click()
            g.wait_for_timeout(50)
            foto(f'{id}-4')
            clica('Comprova')
            espera('Fet!', f'{id} pas 4')
            clica('Continua')
            # torna el 2
            espera('Ara ja tens una fórmula per calcular-ho', f'{id} torna el pas 2')
            g.fill('.camp', str(d['bo']))
            g.press('.camp', 'Enter')
            clica('Continua')
            # 5
            quina = g.evaluate('id => { const P = Cataleg.per(id), E = Estat.valida(Comu.llegeix("patrons:v1:estat")); return P.maneres.indexOf(Comprova.altraManera(P, E.patrons[id].pintura)); }', id)
            pinta([id, quina])
            clica('Comprova')
            espera('Fet!', f'{id} pas 5')
            foto(f'{id}-5')
            clica('Continua')
            acaba(id, d)
        # amb el teclat: un quadrat nou a la fila
        g.goto(url)
        g.evaluate('localStorage.clear()')
        g.goto(url + '#fila')
        g.reload()
        g.locator('.tauler .lloc').first.focus()
        for t in ('ArrowRight', 'ArrowDown', ' '):
            g.keyboard.press(t)
        if g.locator('.tauler [aria-pressed="true"]').count() != 1:
            errors.append('teclat: no s’ha posat cap peça')
        # passant-hi el dit (o el ratolí) es pinta més d'una peça
        g.evaluate("""() => { const E = Estat.nou(), p = Estat.per(E, 'fila'); p.fets[0] = p.fets[1] = true; Comu.desa('patrons:v1:estat', E); }""")
        g.reload()
        r = g.locator('.tauler').bounding_box()
        g.mouse.move(r['x'] + r['width'] * 0.12, r['y'] + r['height'] * 0.19)
        g.mouse.down()
        g.mouse.move(r['x'] + r['width'] * 0.88, r['y'] + r['height'] * 0.19, steps=40)
        g.mouse.up()
        n = g.locator('.tauler [aria-pressed="true"]').count()
        if n < 5:
            errors.append(f'arrossegar: només s’han pintat {n} peces')
        # tornar a començar: primer pregunta
        clica('Torna a començar')
        foto('reinicia')
        clica('No, deixa-ho')
        clica('Torna a començar')
        clica('Sí, esborra-ho')
        espera('Toca els llocs on falten escuradents', 'torna a començar')
        if any(g.evaluate("Object.values(Comu.llegeix('patrons:v1:estat').patrons).flatMap(p => p.fets)")):
            errors.append('torna a començar: no s’ha esborrat')
        # sense els patrons en proves
        g.goto(url + '#creu')
        g.reload()
        espera('Tria un patró', 'un patró tancat torna a la portada')
        b.close()
    srv.shutdown()
    print(f'{fets} patrons de cap a cap;', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
