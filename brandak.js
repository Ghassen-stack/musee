"use strict";
// Designs du pack Brandak intégrés au musée : onboarding, état vide, aide, carte de visiteur.
// Dépend de h(), store et favoris définis dans app.js (appelé au chargement de la page).
const SITE_URL = "https://ghassen-stack.github.io/musee/";
const SITE_AFFICHE = "ghassen-stack.github.io/musee";

const ONBOARDING = [
  { img: "bienvenue", titre: "Bienvenue en 2046", texte: "Glissez pour tourner dans la galerie, cliquez sur un tableau pour découvrir une réussite de l'Humanité." },
  { img: "explorer", titre: "Explorez, gardez l'essentiel", texte: "Cherchez par mot-clé, suivez le plan ou la visite guidée, et ajoutez vos coups de cœur aux favoris." },
  { img: "reglages", titre: "Réglez la visite à votre mesure", texte: "Activez le contraste élevé en haut à droite, écoutez les fiches à voix haute, et laissez NOVA vous guider." },
];

const visuelBrandak = (nom, classe) => h("img", { class: classe, src: `assets/onb-${nom}.webp`, alt: "", width: "260", height: "260" });

// Écran vide : illustration (onboarding « explorer » par défaut), titre, texte et bouton facultatif
const etatVide = (titre, texte, bouton, lien, image = "assets/onb-explorer.webp") => h("div", { class: "vide" },
  h("div", { class: "visuel" }, h("img", { src: image, alt: "", width: "260", height: "260" })), h("h2", {}, titre), h("p", {}, texte),
  bouton ? h("a", { class: "btn primary", href: lien }, bouton) : null);

// Icône ronde de la salle (assets/icones/<id>.svg)
const iconeSalle = (id) => h("img", { class: "icone-salle", src: `assets/icones/${id}.svg`, alt: "", width: "32", height: "32" });

// Badge affiché avec le score du quiz
const badgeQuiz = () => h("img", { class: "badge-quiz", src: "assets/badge-quiz.svg", alt: "", width: "96", height: "96" });

function ouvrirOnboarding() {
  if (document.querySelector("dialog.onb")) return;
  const boite = h("dialog", { class: "onb", "aria-labelledby": "onb-titre" });
  let i = 0;
  const fermer = () => { store.set("onb", true); boite.close(); boite.remove(); };
  const dessiner = () => {
    const e = ONBOARDING[i], dernier = i === ONBOARDING.length - 1;
    const suivant = h("button", { class: "primary", onclick: () => (dernier ? fermer() : (i++, dessiner())) }, dernier ? "Entrer dans le musée" : "Suivant");
    boite.replaceChildren(h("div", { class: "onb-corps" },
      h("div", { class: "visuel" }, visuelBrandak(e.img)),
      h("h2", { id: "onb-titre" }, e.titre), h("p", {}, e.texte),
      h("p", { class: "points", "aria-label": `Écran ${i + 1} sur ${ONBOARDING.length}` }, ONBOARDING.map((_, k) => h("i", { class: k === i ? "on" : "" }))),
      h("div", { class: "row centre" }, dernier ? null : h("button", { onclick: fermer }, "Passer"), suivant)));
    suivant.focus();
  };
  boite.addEventListener("close", () => store.set("onb", true));
  document.body.append(boite);
  dessiner();
  boite.showModal();
  boite.querySelector(".primary").focus();
}
// Ouvert seul à la première visite sur l'accueil, jamais sur un lien partagé vers une œuvre
const onboardingSiNouveau = () => { if (!store.get("onb", false) && (!location.hash || location.hash === "#/")) ouvrirOnboarding(); };

// Bloc d'aide (page À propos) avec le design « réglages »
const aideBrandak = () => h("section", { class: "aide" },
  h("div", { class: "visuel" }, visuelBrandak("reglages")),
  h("div", {}, h("h2", {}, "Aide pour la visite"),
    h("p", {}, "Tournez dans la galerie en glissant, cliquez sur un tableau pour l'ouvrir. Le bouton « Contraste élevé » est en haut à droite."),
    h("div", { class: "row" }, h("button", { onclick: ouvrirOnboarding }, "Revoir l'introduction"), h("a", { class: "btn", href: "#/carte" }, "Ma carte de visiteur"))));

// Détournement : la carte « Je participe à… » devient la carte de visiteur du musée
function pageCarte() {
  const vues = store.get("vues", []), nom = store.get("nom", "");
  const idPhoto = favoris[favoris.length - 1] || vues[vues.length - 1] || "higgs";
  const oeuvre = OEUVRES.find((o) => o.id === idPhoto);
  const niveau = vues.length === 0 ? "Nouveau visiteur" : vues.length >= OEUVRES.length ? "Gardien du futur" : "Explorateur";
  const nomCarte = h("span", { class: "cv-nom" }, nom || "Visiteur");
  const champ = h("input", { id: "nom", type: "text", maxlength: "24", value: nom, placeholder: "Votre prénom", autocomplete: "given-name",
    oninput: (e) => { store.set("nom", e.target.value.trim()); nomCarte.textContent = e.target.value.trim() || "Visiteur"; } });
  const copier = h("button", { onclick: async () => {
    try { await navigator.clipboard.writeText(SITE_URL); copier.textContent = "Lien copié"; } catch { copier.textContent = SITE_URL; }
  } }, "Copier le lien du musée");
  return [h("h1", {}, "Ma carte de visiteur"),
    h("p", {}, "Cette carte se remplit au fil de votre visite et reste dans votre navigateur. Le QR code ramène au musée : montrez-la à quelqu'un."),
    h("div", { class: "row" }, h("label", { for: "nom" }, "Prénom sur la carte"), champ),
    h("article", { class: "cv", "aria-label": "Carte de visiteur" },
      h("div", { class: "cv-haut" }, nomCarte, h("img", { class: "cv-qr", src: "assets/qr.svg", alt: `QR code vers ${SITE_AFFICHE}`, width: "96", height: "96" })),
      h("span", { class: "cv-pastille" }, niveau),
      h("figure", { class: "cv-photo" }, image(idPhoto, { alt: `Œuvre : ${oeuvre.titre}` }), h("figcaption", {}, oeuvre.titre)),
      h("div", { class: "cv-bas" }, h("span", { class: "cv-logo", "aria-hidden": "true" }, "M"), h("strong", {}, `${vues.length} œuvre${vues.length > 1 ? "s" : ""} vue${vues.length > 1 ? "s" : ""} sur ${OEUVRES.length}`), h("code", { class: "cv-url" }, SITE_AFFICHE))),
    h("div", { class: "row centre cv-actions" }, copier, h("button", { onclick: () => print() }, "Imprimer ma carte")),
    h("p", { class: "nuit" }, h("img", { src: "assets/nuit-info.png", alt: "La Nuit de l'Info 2026", width: "104", height: "48" }), "Nous participons à la 20e édition de la Nuit de l'Info.")];
}
