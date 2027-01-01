"""Contrôle la mise en page du descriptif : débordements de page, étiquettes coupées ou superposées.

À lancer après generer.py. Ne modifie rien ; sort en erreur s'il trouve un défaut.
"""
import json
import re
import subprocess

from commun import BUILD_DIR
from generer import EDGE

SCRIPT = """<script>
document.fonts.ready.then(() => {
  const mm = 96 / 25.4, out = [];
  document.querySelectorAll('section.page:not(.couverture)').forEach((page) => {
    const box = page.getBoundingClientRect();
    const limit = box.bottom - 15 * mm;
    let bottom = box.top;
    page.querySelectorAll('p,table,figure,li,h1,h2').forEach((e) => { bottom = Math.max(bottom, e.getBoundingClientRect().bottom); });
    const flow = [...page.children].filter((e) => !e.classList.contains('choix') && !e.classList.contains('pousse') && !e.classList.contains('sommaire'));
    const last = flow[flow.length - 1].getBoundingClientRect().bottom;
    const note = page.querySelector(':scope > .choix');
    const room = (note ? note.getBoundingClientRect().top + 3 * mm : limit) - last;
    out.push({ page: page.id, over: +((bottom - limit) / mm).toFixed(1), room: +(room / mm).toFixed(1) });
    page.querySelectorAll('svg').forEach((svg) => {
      const s = svg.getBoundingClientRect();
      if (s.right > box.right - 17 * mm) out.push({ page: page.id, wide: svg.getAttribute('aria-label') });
      const texts = [...svg.querySelectorAll('text')].map((t) => [t.textContent, t.getBoundingClientRect(), t.getAttribute('transform')]);
      texts.forEach(([label, r, turned], i) => {
        if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 3) out.push({ page: page.id, cut: label });
        texts.slice(i + 1).forEach(([other, q, turnedToo]) => {
          const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
          if (!turned && !turnedToo && w > 2 && h > 3.2) out.push({ page: page.id, overlap: label + ' / ' + other });
        });
      });
    });
  });
  document.body.innerHTML = '<pre id="bilan">' + JSON.stringify(out) + '</pre>';
});
</script>"""


def main():
    page = BUILD_DIR / "controle.html"
    page.write_text((BUILD_DIR / "descriptif.html").read_text(encoding="utf-8").replace("</body>", SCRIPT + "</body>"), encoding="utf-8")
    dump = subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=5000",
                           f"--user-data-dir={BUILD_DIR / 'profil' / 'controle'}", "--dump-dom", page.as_uri()], capture_output=True, timeout=90).stdout.decode("utf-8", "replace")
    found = re.search(r'<pre id="bilan">(.*?)</pre>', dump, re.S)
    if not found:
        raise SystemExit("contrôle impossible : la page n'a pas répondu")
    faults = 0
    for item in json.loads(found[1].replace("&amp;", "&")):
        if "over" in item:
            bad = item["over"] > 0 or item["room"] < 0
            faults += bad
            print(f"{item['page']:>4}  place libre {item['room']:6.1f} mm" + ("   DÉBORDE" if bad else ""))
        else:
            faults += 1
            print("     ", item)
    raise SystemExit(1 if faults else 0)


if __name__ == "__main__":
    main()
