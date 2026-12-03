"use strict";
// Galerie 3D : une rotonde à 6 murs (un par salle), 3 tableaux par mur.
let stopGalerie = () => {};

function creerGalerie() {
  stopGalerie();
  const monde = h("div", { class: "monde" });
  const scene = h("div", { class: "vue3d" }, monde);
  const panneau = h("div", { class: "panneau", "aria-live": "polite", hidden: "" });
  const nomSalle = h("p", { class: "nom-salle", role: "status" });
  const nova = creerRobot();
  const accueil = "Bonjour, je suis NOVA. Nous sommes en 2046. Touchez un tableau ou lancez la visite.";
  nova.dire(accueil);
  let L = 0, H = 0, P = 0, R = 0, mur = 0;
  let angle = 0, hauteur = 0, choisi = null, glisse = null, aBouge = false, index = -1;

  const tableaux = [];
  const murs = SALLES.map((s, i) => {
    const paroi = h("div", { class: "mur", color: s.couleur }, h("div", { class: "enseigne" }, s.nom));
    OEUVRES.filter((o) => o.salle === s.id).sort((a, b) => a.annee - b.annee).forEach((o, j) => {
      const cadre = h("button", { class: `tableau ${o.statut}`, "aria-label": `${o.titre}, ${o.annee}${o.statut === "fiction" ? ", fiction" : ""}`,
        onclick: () => { if (!aBouge) ouvrir(t); } },
        image(o.id, { alt: "", draggable: "false" }), h("span", {}, `${o.titre} · ${o.annee}`));
      const t = { o, s, mur: i, place: j - 1, cadre };
      cadre.onfocus = () => { if (!choisi && cadre.matches(":focus-visible")) tourner(i); };
      tableaux.push(t);
      paroi.append(cadre);
    });
    for (let k = 0; k < 10; k++) paroi.append(h("i", { class: "capsule", "aria-hidden": "true", style: `left:${k < 5 ? 2 + k * 3.2 : 85 + (k - 5) * 3.2}%;top:${90 + (k * 67) % 250}px;animation-delay:-${k * .7}s` }));
    monde.append(paroi);
    return paroi;
  });
  // Largeur d'un mur et des tableaux selon l'écran
  function mesurer() {
    L = scene.clientWidth; H = scene.clientHeight;
    if (!L) return;
    const largeur = Math.max(900, Math.min(L * 1.15, 1200));
    P = Math.min(L * .75, 800);
    R = largeur * .866;
    scene.style.perspective = `${P}px`;
    murs.forEach((m, i) => {
      Object.assign(m.style, { width: `${largeur - 1}px`, height: "520px", left: `${-largeur / 2 + .5}px`, top: "-260px",
        transform: `rotateY(${-i * 60}deg) translateZ(${-R}px)` });
    });
    placer();
  }

  function placer() {
    if (!R) return;
    let x = 0, y = 0, z = 0;
    if (choisi) {
      // Place le tableau choisi devant le visiteur, à côté (ou au-dessus) du panneau de texte
      const etroit = L < 700, large = largeurTableau();
      const zoneL = etroit ? L : L - 370, zoneH = etroit ? H * .45 : H;
      const echelle = Math.min(zoneL * .86 / large, zoneH * .8 / (large * .75 + 40));
      const distance = P / echelle;
      x = (etroit ? 0 : -185 / echelle) - choisi.place * (large + 40);
      y = etroit ? -(H * .26) / echelle : 0;
      z = R - distance;
    }
    monde.style.transform = `translateZ(${P}px) translate3d(${x}px,${y}px,${z}px) rotateX(${choisi ? 0 : hauteur}deg) rotateY(${angle}deg)`;
    const face = ((Math.round(angle / 60) % 6) + 6) % 6;
    murs.forEach((m, i) => {
      const ecart = Math.abs(((i * 60 - angle) % 360 + 540) % 360 - 180);
      m.style.visibility = ecart < (choisi ? 40 : 100) ? "visible" : "hidden";
      m.inert = ecart > 100;
    });
    if (face !== mur || !nomSalle.textContent) { mur = face; nomSalle.textContent = SALLES[face].nom; }
  }
  const largeurTableau = () => Math.min(250, tableaux[0].cadre.offsetWidth || 250);

  const proche = (cible) => angle + ((cible - angle) % 360 + 540) % 360 - 180;
  function tourner(i) { fermer(); angle = proche(i * 60); placer(); }

  function ouvrir(t) {
    choisi = t; index = tableaux.indexOf(t);
    angle = proche(t.mur * 60);
    scene.classList.remove("libre");
    tableaux.forEach((u) => u.cadre.classList.toggle("choisi", u === t));
    const o = t.o;
    panneau.hidden = false;
    nova.dire(`${o.statut === "fiction" ? "Imaginons ensemble" : "Ceci a vraiment eu lieu"} : ${o.titre}, ${o.annee}.`);
    panneau.replaceChildren(
      h("button", { class: "fermer", "aria-label": "Fermer", onclick: fermer }, "✕"),
      badge(o), h("h2", {}, o.titre), image(o.id, { class: "art", alt: "" }), credit(o.id), h("p", {}, `${o.annee} · ${t.s.nom}`), h("p", {}, o.recit),
      h("p", {}, h("strong", {}, o.statut === "reel" ? "Impact : " : "Impact imaginé : "), o.impact),
      h("div", { class: "row" }, lire(`${o.titre}. ${o.statut === "fiction" ? "Fiction prospective. " : ""}${o.recit} ${o.impact}`),
        h("a", { class: "btn", href: `#/oeuvre/${o.id}` }, "Fiche et source"),
        h("button", { class: "primary", onclick: () => ouvrir(tableaux[(index + 1) % tableaux.length]) }, "Tableau suivant →")));
    placer();
  }
  function fermer() {
    if (!choisi) return;
    choisi = null; panneau.hidden = true; nova.dire(accueil);
    tableaux.forEach((u) => u.cadre.classList.remove("choisi"));
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    placer();
  }

  scene.onpointerdown = (e) => { glisse = { x: e.clientX, y: e.clientY, angle, hauteur }; aBouge = false; };
  scene.onpointermove = (e) => {
    if (!glisse) return;
    const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
    if (!aBouge && Math.hypot(dx, dy) < 8) return;
    if (!aBouge) { aBouge = true; fermer(); scene.classList.add("libre"); scene.setPointerCapture(e.pointerId); }
    angle = glisse.angle - dx * .22;
    hauteur = Math.max(-8, Math.min(8, glisse.hauteur + dy * .05));
    placer();
  };
  scene.onpointerup = scene.onpointercancel = () => { glisse = null; scene.classList.remove("libre"); setTimeout(() => { aBouge = false; }, 0); };

  const touches = (e) => {
    if (e.key === "Escape") fermer();
    else if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    else if (e.key === "ArrowLeft") tourner(Math.round(angle / 60) - 1);
    else if (e.key === "ArrowRight") tourner(Math.round(angle / 60) + 1);
  };
  document.addEventListener("keydown", touches);
  const observateur = new ResizeObserver(mesurer);
  observateur.observe(scene);
  stopGalerie = () => { document.removeEventListener("keydown", touches); observateur.disconnect(); stopGalerie = () => {}; };

  return [h("section", { class: "galerie" }, scene, nova.noeud, panneau,
    h("div", { class: "titre3d" }, h("h1", {}, "Musée des réussites · 2046"), h("p", {}, "Glissez pour tourner, cliquez sur un tableau.")),
    h("div", { class: "commandes" },
      h("button", { "aria-label": "Salle précédente", onclick: () => tourner(Math.round(angle / 60) - 1) }, "←"), nomSalle,
      h("button", { "aria-label": "Salle suivante", onclick: () => tourner(Math.round(angle / 60) + 1) }, "→"),
      h("button", { class: "primary", onclick: () => ouvrir(tableaux[0]) }, "Visite avec NOVA")))];
}
