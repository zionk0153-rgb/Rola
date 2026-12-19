(() => {
  const NAV = [["Neu","neu"],["Damen","damen"],["Herren","herren"],["Kinder","kinder"],["Kleider","kleider"],["Oberteile","oberteile"],["Hosen","hosen"],["Accessoires","accessoires"],["Sale","sale"],["Kontakt","kontakt"]];
  const KATN = {damen:"Damen",herren:"Herren",kinder:"Kinder",kleider:"Kleider",oberteile:"Oberteile",hosen:"Hosen",accessoires:"Accessoires"};
  const FUSS = {
    "Hilfe": [["Versand","versand"],["Rückgabe","rueckgabe"],["Größentabelle","groessen"],["FAQ","faq"]],
    "Unternehmen": [["Über Rola","ueber"],["Nachhaltigkeit","nachhaltig"],["Karriere","karriere"],["Presse","presse"]],
    "Rechtliches": [["Impressum","impressum"],["Datenschutz","datenschutz"],["AGB","agb"],["Widerruf","widerruf"]]
  };
  const LEGAL = "Platzhalter: Hier gehört dein rechtlich geprüfter Text hin.";
  const INFO = {
    versand:["Versand","Beispieltext: Kostenloser Versand ab 50 €, Lieferzeit 2 bis 4 Werktage."],
    rueckgabe:["Rückgabe","Beispieltext: 30 Tage Rückgabe für ungetragene Ware mit Etikett."],
    groessen:["Größentabelle","Beispieltext: Hier erscheint deine Größentabelle."],
    faq:["FAQ","Beispieltext: Häufige Fragen und Antworten."],
    ueber:["Über Rola","Beispieltext: Hier erzählst du die Geschichte der Marke."],
    nachhaltig:["Nachhaltigkeit","Beispieltext: Materialien, Produktion, Ziele."],
    karriere:["Karriere","Beispieltext: Offene Stellen."],
    presse:["Presse","Beispieltext: Pressekontakt und Material."],
    impressum:["Impressum",LEGAL], datenschutz:["Datenschutz",LEGAL], agb:["AGB",LEGAL], widerruf:["Widerruf",LEGAL]
  };

  const eur = n => n.toLocaleString("de-DE") + " €";
  const P = PRODUKTE.map(([id,name,kat,preis,alt,neu,best,farbe,hex]) => ({id,name,kat,preis,alt,neu,best,farbe,hex}));
  const preisHtml = p => p.alt ? `<span class="alt">${eur(p.alt)}</span><span class="sale">${eur(p.preis)}</span>` : `<span>${eur(p.preis)}</span>`;
  const karte = p => `<a class="karte" href="produkt.html?id=${p.id}"><div class="foto" style="--f:${p.hex}"></div><h2>${p.name}</h2><p class="preis">${preisHtml(p)}</p></a>`;

  const korb = () => { try { return JSON.parse(localStorage.getItem("rola-korb")) || []; } catch (e) { return []; } };
  const setKorb = a => { try { localStorage.setItem("rola-korb", JSON.stringify(a)); } catch (e) {} };
  const zahl = () => { const e = document.getElementById("korbzahl"); if (e) e.textContent = korb().length; };

  /* Kopf und Fuß auf jeder Seite */
  const seite = location.pathname.split("/").pop().replace(".html","") || "index";
  document.body.insertAdjacentHTML("afterbegin", `<div class="hinweis">Kostenloser Versand ab 50 € · 30 Tage Rückgabe</div>
<header class="kopf"><div class="kopfzeile"><a href="konto.html" class="kontolink">Konto</a><a href="index.html" class="logo">Rola</a><a href="korb.html" class="korblink">Warenkorb (<span id="korbzahl">0</span>)</a></div>
<nav class="nav" aria-label="Hauptnavigation"><ul>${NAV.map(([n,s]) => `<li><a href="${s}.html"${s === seite ? ' aria-current="page"' : ''}>${n}</a></li>`).join("")}</ul></nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer class="fussbereich"><div class="fussraster">${Object.entries(FUSS).map(([t,l]) => `<div><h3>${t}</h3><ul>${l.map(([n,s]) => `<li><a href="info.html?s=${s}">${n}</a></li>`).join("")}</ul></div>`).join("")}<div><h3>Folge uns</h3><ul><li><a href="#">Instagram</a></li><li><a href="#">TikTok</a></li><li><a href="#">Pinterest</a></li></ul></div></div><p class="copy">© 2026 Rola</p></footer>`);
  zahl();

  /* Produktraster (Kategorien, Neu, Sale, Startseite) */
  const sel = k => k === "neu" ? P.filter(p => p.neu) : k === "best" ? P.filter(p => p.best) : k === "sale" ? P.filter(p => p.alt) : P.filter(p => p.kat === k);
  document.querySelectorAll("[data-kat]").forEach(el => {
    const liste = sel(el.dataset.kat), max = +el.dataset.max || 0;
    const zeige = l => { el.innerHTML = l.map(karte).join("") || "<p>Keine Treffer.</p>"; };
    if (!el.hasAttribute("data-werkzeug")) return zeige(max ? liste.slice(0, max) : liste);
    const farben = [...new Set(liste.map(p => p.farbe))];
    const bar = document.createElement("div");
    bar.className = "werkzeug";
    bar.innerHTML = `<span id="anzahl"></span><label>Farbe <select id="ff"><option value="">Alle</option>${farben.map(f => `<option>${f}</option>`).join("")}</select></label><label>Sortieren <select id="fs"><option value="">Empfohlen</option><option value="auf">Preis aufsteigend</option><option value="ab">Preis absteigend</option></select></label>`;
    el.before(bar);
    const los = () => {
      const f = bar.querySelector("#ff").value, s = bar.querySelector("#fs").value;
      let l = liste.filter(p => !f || p.farbe === f);
      if (s === "auf") l = [...l].sort((a, b) => a.preis - b.preis);
      if (s === "ab") l = [...l].sort((a, b) => b.preis - a.preis);
      bar.querySelector("#anzahl").textContent = l.length + " Artikel";
      zeige(l);
    };
    bar.addEventListener("change", los);
    los();
  });

  /* Produktseite */
  const pe = document.getElementById("produkt");
  if (pe) {
    const p = P.find(x => x.id === new URLSearchParams(location.search).get("id")) || P[0];
    document.title = p.name + " – Rola";
    pe.innerHTML = `<div class="pfoto" style="--f:${p.hex}"></div><div class="pinfo"><p class="kat">${KATN[p.kat]}</p><h1>${p.name}</h1><p class="preis">${preisHtml(p)}</p><p>Farbe: ${p.farbe}</p><p><strong>Größe</strong></p><div class="groessen">${["XS","S","M","L","XL"].map(g => `<button type="button" data-g="${g}">${g}</button>`).join("")}</div><button type="button" class="knopf voll" id="inkorb">In den Warenkorb</button><p id="meldung" role="status"></p><details open><summary>Beschreibung</summary><p>Beispieltext: Hier steht die Beschreibung des Produkts.</p></details><details><summary>Material und Pflege</summary><p>Beispieltext: Material und Waschhinweise.</p></details><details><summary>Versand und Rückgabe</summary><p>Beispieltext: Kostenloser Versand ab 50 €, 30 Tage Rückgabe.</p></details></div>`;
    let gew = "";
    pe.querySelectorAll(".groessen button").forEach(b => b.onclick = () => { gew = b.dataset.g; pe.querySelectorAll(".groessen button").forEach(x => x.classList.toggle("an", x === b)); });
    document.getElementById("inkorb").onclick = () => {
      const m = document.getElementById("meldung");
      if (!gew) { m.textContent = "Bitte wähle eine Größe."; return; }
      const k = korb(); k.push({id: p.id, g: gew}); setKorb(k); zahl();
      m.textContent = "Zum Warenkorb hinzugefügt.";
    };
    document.querySelector("[data-passt]").innerHTML = P.filter(x => x.kat === p.kat && x.id !== p.id).slice(0, 4).map(karte).join("");
  }

  /* Warenkorb */
  const kz = document.getElementById("korb");
  if (kz) {
    const zeichne = () => {
      const k = korb();
      if (!k.length) { kz.innerHTML = '<p>Dein Warenkorb ist leer.</p><p><a class="knopf" href="neu.html">Weiter einkaufen</a></p>'; return; }
      const sum = k.reduce((s, i) => s + P.find(p => p.id === i.id).preis, 0);
      kz.innerHTML = k.map((i, n) => { const p = P.find(x => x.id === i.id); return `<div class="zeile"><div class="mini" style="--f:${p.hex}"></div><div><strong>${p.name}</strong><br>Größe ${i.g}</div><span>${eur(p.preis)}</span><button type="button" data-n="${n}">Entfernen</button></div>`; }).join("") + `<p class="summe">Summe: ${eur(sum)}</p><button type="button" class="knopf" disabled>Zur Kasse (folgt mit Shopsystem)</button>`;
      kz.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { const k2 = korb(); k2.splice(+b.dataset.n, 1); setKorb(k2); zeichne(); zahl(); });
    };
    zeichne();
  }

  /* Infoseiten */
  const it = document.getElementById("infotitel");
  if (it) {
    const [t, x] = INFO[new URLSearchParams(location.search).get("s")] || ["Info", "Seite nicht gefunden."];
    document.title = t + " – Rola";
    it.textContent = t;
    document.getElementById("infotext").textContent = x;
  }

  /* Newsletter (Demo) */
  document.querySelectorAll(".newsletter form").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    f.innerHTML = "<p>Vielen Dank! (Demo: Es wird noch nichts gespeichert.)</p>";
  }));
})();
