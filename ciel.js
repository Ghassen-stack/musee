"use strict";
// La Constellation de l'Humanité : une étoile par œuvre, une constellation par salle.
let stopCiel = () => {};

function creerCiel() {
  stopCiel();
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = h("canvas", { "aria-hidden": "true" });
  const ctx = canvas.getContext("2d");
  const voeu = store.get("voeu", "");
  const centres = [[.2, .27], [.5, .2], [.8, .27], [.2, .68], [.5, .75], [.8, .68]];
  const formes = [[-.09, .05], [0, -.09], [.09, .04]];
  const etoiles = SALLES.flatMap((s, i) => OEUVRES.filter((o) => o.salle === s.id).sort((a, b) => a.annee - b.annee)
    .map((o, j) => ({ o, s, x: centres[i][0] + formes[j][0], y: centres[i][1] + formes[j][1], eclat: 0 })));
  const poussiere = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + .2, p: Math.random() * 7 }));
  const couleurs = { sciences: "#a5b4fc", sante: "#f9a8d4", climat: "#86efac", espace: "#93c5fd", societe: "#fcd34d", insolite: "#d8b4fe" };
  let annee = 2046, survol = null, choisie = null, image = 0, lecture = null, visite = -1;
  const cam = { x: .5, y: .5, z: 1 }, but = { x: .5, y: .5, z: 1 };
  let L = 0, H = 0;

  const ecran = (x, y) => [(x - cam.x) * L * cam.z + L / 2, (y - cam.y) * H * cam.z + H / 2];

  const anneeTexte = h("strong", { class: "annee" }, "2046");
  const epoque = h("span", {}, "");
  const panneau = h("div", { class: "panneau", "aria-live": "polite", hidden: "" });
  const curseur = h("input", { type: "range", min: 2006, max: 2046, value: 2046, "aria-label": "Année du ciel",
    oninput: (e) => { arreterTemps(); regler(+e.target.value); } });
  const bouton = h("button", { class: "primary", onclick: () => {
    if (lecture) return arreterTemps();
    fermer();
    regler(2006);
    bouton.textContent = "⏸ Pause";
    lecture = setInterval(() => (annee < 2046 ? regler(annee + 1) : arreterTemps()), 350);
  } }, "▶ Rejouer 40 ans");

  function arreterTemps() { clearInterval(lecture); lecture = null; bouton.textContent = "▶ Rejouer 40 ans"; }
  function regler(valeur) {
    annee = valeur;
    curseur.value = valeur;
    anneeTexte.textContent = valeur;
    epoque.textContent = valeur <= 2026 ? "Ce que nous avons accompli" : "Ce que nous pourrions accomplir (fiction)";
    liste.querySelectorAll("button").forEach((b, i) => { b.disabled = etoiles[i].o.annee > valeur; });
  }
  function fermer() { choisie = null; visite = -1; panneau.hidden = true; Object.assign(but, { x: .5, y: .5, z: 1 }); if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  function ouvrir(e) {
    arreterTemps();
    if (e.o.annee > annee) regler(e.o.annee);
    choisie = e;
    const etroit = L < 700, zoom = etroit ? 1.8 : 2.1;
    Object.assign(but, { x: e.x + (etroit ? 0 : .22 / zoom), y: e.y + (etroit ? .22 / zoom : 0), z: zoom });
    panneau.hidden = false;
    panneau.replaceChildren(
      h("button", { class: "fermer", "aria-label": "Fermer", onclick: fermer }, "✕"),
      badge(e.o), h("h2", {}, e.o.titre), h("p", {}, `${e.o.annee} · ${e.s.nom}`), h("p", {}, e.o.recit),
      h("div", { class: "row" }, lire(`${e.o.titre}. ${e.o.statut === "fiction" ? "Fiction prospective. " : ""}${e.o.recit}`),
        h("a", { class: "btn", href: `#/oeuvre/${e.o.id}` }, "Voir la fiche"),
        visite >= 0 ? h("button", { class: "primary", onclick: () => etape(visite + 1) }, visite < VISITE.length - 1 ? "Étoile suivante →" : "Terminer") : null));
  }
  function etape(i) {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (i >= VISITE.length) return fermer();
    visite = i;
    ouvrir(etoiles.find((e) => e.o.id === VISITE[i]));
  }

  // Liste équivalente au dessin, pour le clavier et les lecteurs d'écran
  const liste = h("ul", { class: "etoiles" }, etoiles.map((e) => h("li", {}, h("button", { onclick: () => { visite = -1; ouvrir(e); canvas.scrollIntoView({ block: "center" }); } },
    `${e.o.annee} · ${e.o.titre}${e.o.statut === "fiction" ? " (fiction)" : ""}`))));

  const proche = (ev) => {
    const r = canvas.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
    return etoiles.find((e) => { const [x, y] = ecran(e.x, e.y); return e.o.annee <= annee && Math.hypot(x - px, y - py) < 24; }) || null;
  };
  canvas.onpointermove = (ev) => { survol = proche(ev); canvas.style.cursor = survol ? "pointer" : "default"; };
  canvas.onclick = (ev) => { const e = proche(ev); visite = -1; if (e) ouvrir(e); else fermer(); };

  function dessiner(t) {
    if (!canvas.isConnected && image) return stopCiel();
    image = requestAnimationFrame(dessiner);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.clientWidth !== L || canvas.clientHeight !== H) {
      L = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = L * ratio; canvas.height = H * ratio;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, L, H);
    const pas = calme ? 1 : .07;
    for (const k of ["x", "y", "z"]) cam[k] += (but[k] - cam[k]) * pas;
    ctx.fillStyle = "#fff";
    for (const p of poussiere) {
      const x = (p.x - (cam.x - .5) * .3) * L, y = (p.y - (cam.y - .5) * .3) * H;
      ctx.globalAlpha = calme ? .5 : .35 + .3 * Math.sin(t / 900 + p.p);
      ctx.fillRect(x, y, p.r, p.r);
    }
    for (const e of etoiles) e.eclat += ((e.o.annee <= annee ? 1 : 0) - e.eclat) * (calme ? 1 : .08);
    // Constellations : trait plein pour le passé, pointillés pour la fiction
    SALLES.forEach((s) => {
      const groupe = etoiles.filter((e) => e.s === s);
      for (let i = 1; i < groupe.length; i++) {
        const a = groupe[i - 1], b = groupe[i];
        ctx.globalAlpha = .5 * b.eclat;
        ctx.strokeStyle = couleurs[s.id];
        ctx.setLineDash(b.o.statut === "fiction" ? [4, 6] : []);
        ctx.beginPath(); ctx.moveTo(...ecran(a.x, a.y)); ctx.lineTo(...ecran(b.x, b.y)); ctx.stroke();
      }
      const [x, y] = ecran(groupe[0].x + .09, groupe[0].y + .08);
      ctx.globalAlpha = .75; ctx.fillStyle = couleurs[s.id]; ctx.textAlign = "center";
      ctx.font = `600 ${L < 700 ? 10 : 14}px system-ui`;
      ctx.fillText(s.nom, x, y);
    });
    ctx.setLineDash([]);
    for (const e of etoiles) {
      const [x, y] = ecran(e.x, e.y), actif = e === survol || e === choisie;
      const pouls = calme ? 1 : 1 + .12 * Math.sin(t / 500 + e.x * 20);
      const r = (actif ? 11 : 7) * pouls, c = couleurs[e.s.id];
      ctx.globalAlpha = .12 + .88 * e.eclat;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5);
      halo.addColorStop(0, c); halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 3.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r * .6, 0, 7);
      if (e.o.statut === "fiction") { ctx.strokeStyle = "#fff"; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = "#fff"; ctx.fill(); }
      if (actif) { ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "13px system-ui"; ctx.fillText(`${e.o.titre} · ${e.o.annee}`, x, y - r * 2); }
    }
    if (voeu) {
      const [x, y] = ecran(.5, .47);
      ctx.globalAlpha = 1; ctx.fillStyle = "#fde68a"; ctx.textAlign = "center";
      ctx.font = "28px system-ui"; ctx.fillText("✦", x, y);
      ctx.font = "italic 13px system-ui"; ctx.fillText(voeu, x, y + 20);
    }
    ctx.globalAlpha = 1;
  }

  const champ = h("input", { maxlength: 40, placeholder: "Ex. : de l'eau potable pour tous", "aria-label": "Votre réussite rêvée pour 2046", value: voeu });
  const formulaire = h("form", { class: "row", onsubmit: (ev) => { ev.preventDefault(); store.set("voeu", champ.value.trim()); render(); } },
    champ, h("button", { class: "primary" }, "✦ Allumer mon étoile"));

  const bloc = [
    h("section", { class: "ciel" }, h("div", { class: "titre" }, h("h1", {}, "La Constellation de l'Humanité"),
      h("p", {}, "Nous sommes en 2046. Chaque étoile est une réussite. Touchez-en une."),
      h("button", { class: "primary", onclick: () => etape(0) }, "✨ Voyager d'étoile en étoile")),
      h("div", { class: "scene" }, canvas, panneau),
      h("div", { class: "temps" }, bouton, anneeTexte, curseur, epoque),
      h("div", { class: "credit-terre" }),
      h("p", { class: "legende" }, "● étoile pleine : fait documenté · ◌ étoile en pointillés : fiction prospective")),
    h("h2", {}, "Et vous, quelle réussite rêvez-vous ?"), h("p", {}, "Votre étoile reste dans ce navigateur uniquement."), formulaire,
    h("details", {}, h("summary", {}, "Toutes les étoiles en liste (accès clavier)"), liste),
  ];
  const echap = (ev) => { if (ev.key === "Escape") fermer(); };
  document.addEventListener("keydown", echap);
  stopCiel = () => { cancelAnimationFrame(image); image = 0; arreterTemps(); document.removeEventListener("keydown", echap); stopCiel = () => {}; };
  regler(2046);
  image = 0;
  requestAnimationFrame(dessiner);
  return bloc;
}
