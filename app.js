"use strict";
const app = document.getElementById("app");
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ } },
};
let favoris = store.get("favoris", []);
const filtres = { q: "", salle: "", statut: "", type: "", periode: "" };

// h("p", {class:"x"}, "texte", enfant) — le texte n'est jamais interprété comme du HTML
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node[key] = value;
    else if (key === "color") node.style.setProperty("--c", value);
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return node;
}
const salleDe = (id) => SALLES.find((s) => s.id === id);
const badge = (o) => h("span", { class: `tag ${o.statut}` }, o.statut === "reel" ? "Historique documenté" : "Fiction prospective");
const carte = (o) => h("a", { class: "card", href: `#/oeuvre/${o.id}`, color: salleDe(o.salle).couleur },
  image(o.id, { class: "art", alt: "" }), badge(o), h("h3", {}, o.titre), h("p", {}, `${o.annee} · ${o.type}`));
const grille = (liste) => liste.length ? h("div", { class: "grid" }, liste.map(carte)) : etatVide("Aucune œuvre trouvée", "Essayez un autre mot-clé ou retirez un filtre.", null, null, "assets/vide-recherche.svg");

function lire(texte) {
  if (!("speechSynthesis" in window)) return null;
  return h("button", { onclick: () => {
    if (speechSynthesis.speaking) return speechSynthesis.cancel();
    const voix = new SpeechSynthesisUtterance(texte);
    voix.lang = "fr-FR";
    speechSynthesis.speak(voix);
  } }, "🔊 Écouter / arrêter");
}

function fiche(o, enVisite) {
  const favori = h("button", { "aria-pressed": favoris.includes(o.id), onclick: () => {
    favoris = favoris.includes(o.id) ? favoris.filter((x) => x !== o.id) : [...favoris, o.id];
    store.set("favoris", favoris);
    favori.textContent = favoris.includes(o.id) ? "★ Retirer des favoris" : "☆ Ajouter aux favoris";
    favori.setAttribute("aria-pressed", favoris.includes(o.id));
  } }, favoris.includes(o.id) ? "★ Retirer des favoris" : "☆ Ajouter aux favoris");
  const partage = h("button", { onclick: async () => {
    const url = `${location.href.split("#")[0]}#/oeuvre/${o.id}`;
    try { await navigator.clipboard.writeText(url); partage.textContent = "Lien copié"; }
    catch { partage.textContent = url; }
  } }, "Copier le lien");
  const brut = `Fiche musée : ${o.titre}\nSalle : ${salleDe(o.salle).nom}\nAnnée : ${o.annee}\nStatut : ${o.statut === "reel" ? "historique documenté" : "fiction prospective"}\nRécit : ${o.recit}\nImpact : ${o.impact}\nSources : ${o.url}`;
  return h("article", { class: "card", color: salleDe(o.salle).couleur },
    image(o.id, { class: "art grand", alt: `Image : ${o.titre}` }), credit(o.id),
    badge(o), h(enVisite ? "h2" : "h1", {}, o.titre), h("p", {}, `${o.annee} · ${o.type} · ${salleDe(o.salle).nom}`),
    h("p", {}, o.recit), h("p", {}, h("strong", {}, o.statut === "reel" ? "Impact : " : "Impact imaginé : "), o.impact),
    h("p", {}, "Source : ", o.url ? h("a", { href: o.url, target: "_blank", rel: "noopener" }, o.source) : "aucune, il s'agit d'une création prospective."),
    h("div", { class: "row" }, lire(`${o.titre}. ${o.statut === "fiction" ? "Fiction prospective. " : ""}${o.recit} ${o.impact}`), favori, partage,
      DOCAGENT_URL ? h("a", { class: "btn", href: `${DOCAGENT_URL}/#texte=${encodeURIComponent(brut)}`, target: "_blank", rel: "noopener" }, "Analyser avec DocAgent") : null));
}

const pages = {
  "": () => creerGalerie(),
  ciel: () => creerCiel(),
  plan: () => [h("h1", {}, "Plan du musée"), h("p", {}, `${SALLES.length} salles, ${OEUVRES.length} œuvres, environ 20 minutes.`),
    h("div", { class: "grid" }, SALLES.map((s) => {
      const liste = OEUVRES.filter((o) => o.salle === s.id), vues = store.get("vues", []);
      return h("a", { class: "card", href: `#/salle/${s.id}`, color: s.couleur }, image(liste[0].id, { class: "art", alt: "" }),
        h("h2", { class: "avec-icone" }, iconeSalle(s.id), s.nom), h("p", {}, `${liste.filter((o) => vues.includes(o.id)).length}/${liste.length} œuvres vues · ${liste.length} min`));
    }))],
  salle: (id) => {
    const s = salleDe(id);
    return s && [h("h1", { class: "avec-icone" }, iconeSalle(s.id), s.nom), h("p", {}, s.intro), h("div", { class: "row" }, lire(`${s.nom}. ${s.intro}`)),
      grille(OEUVRES.filter((o) => o.salle === id).sort((a, b) => a.annee - b.annee))];
  },
  oeuvre: (id) => {
    const o = OEUVRES.find((x) => x.id === id);
    if (!o) return null;
    store.set("vues", [...new Set([...store.get("vues", []), id])]);
    return [h("p", {}, h("a", { href: `#/salle/${o.salle}` }, "← Retour à la salle")), fiche(o)];
  },
  visite: () => {
    const index = Math.min(Math.max(store.get("etape", 0), 0), VISITE.length - 1);
    const aller = (i) => { if ("speechSynthesis" in window) speechSynthesis.cancel(); store.set("etape", i); etape = i; render(); };
    const i = etape ?? index;
    return [h("h1", {}, "Visite guidée"), h("p", { role: "status" }, `Étape ${i + 1} sur ${VISITE.length}`),
      h("progress", { value: i + 1, max: VISITE.length, "aria-label": "Progression de la visite" }),
      fiche(OEUVRES.find((o) => o.id === VISITE[i]), true),
      h("div", { class: "row" },
        i > 0 ? h("button", { onclick: () => aller(i - 1) }, "← Précédent") : null,
        i < VISITE.length - 1 ? h("button", { class: "primary", onclick: () => aller(i + 1) }, "Suivant →")
          : h("a", { class: "btn primary", href: "#/quiz" }, "Terminer : passer au quiz"),
        h("button", { onclick: () => aller(0) }, "Recommencer"))];
  },
  expo: () => [h("h1", {}, EXPO.titre), h("p", {}, EXPO.texte), grille(OEUVRES.filter((o) => o.statut === EXPO.filtre).sort((a, b) => a.annee - b.annee))],
  recherche: () => {
    const resultats = h("div", { "aria-live": "polite" });
    const norme = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const maj = () => resultats.replaceChildren(grille(OEUVRES.filter((o) =>
      norme(`${o.titre} ${o.recit} ${o.impact} ${o.annee}`).includes(norme(filtres.q)) &&
      (!filtres.salle || o.salle === filtres.salle) && (!filtres.statut || o.statut === filtres.statut) &&
      (!filtres.type || o.type === filtres.type) && (!filtres.periode || (filtres.periode === "passe") === (o.annee <= 2026)))));
    const choix = (cle, label, options) => {
      const select = h("select", { "aria-label": label, onchange: (e) => { filtres[cle] = e.target.value; maj(); } },
        h("option", { value: "" }, label), options.map(([v, t]) => h("option", { value: v }, t)));
      select.value = filtres[cle];
      return select;
    };
    maj();
    return [h("h1", {}, "Recherche"), h("div", { class: "row" },
      h("input", { type: "search", "aria-label": "Titre, année ou mot-clé", placeholder: "Titre, année, mot-clé", value: filtres.q, oninput: (e) => { filtres.q = e.target.value; maj(); } }),
      choix("salle", "Toutes les salles", SALLES.map((s) => [s.id, s.nom])),
      choix("statut", "Tous les statuts", [["reel", "Historique"], ["fiction", "Fiction"]]),
      choix("type", "Tous les types", [...new Set(OEUVRES.map((o) => o.type))].map((t) => [t, t])),
      choix("periode", "Toutes les périodes", [["passe", "2006–2026"], ["futur", "2027–2046"]])), resultats];
  },
  favoris: () => [h("h1", {}, "Mes favoris"), h("p", {}, "Enregistrés uniquement dans ce navigateur."),
    favoris.length ? grille(OEUVRES.filter((o) => favoris.includes(o.id)))
      : etatVide("Aucun favori pour l'instant", "Ouvrez une œuvre et touchez « Ajouter aux favoris » pour la garder ici.", "Explorer la galerie", "#/")],
  carte: () => pageCarte(),
  quiz: () => {
    const score = h("p", { role: "status" });
    const form = h("form", { onsubmit: (e) => {
      e.preventDefault();
      const justes = QUIZ.filter((q, i) => new FormData(form).get(`q${i}`) === String(q[2])).length;
      score.replaceChildren(badgeQuiz(), h("span", {}, `Score : ${justes}/${QUIZ.length}. Réponses : ${QUIZ.map((q) => q[1][q[2]]).join(", ")}.`));
    } }, QUIZ.map(([question, reponses], i) => h("fieldset", {}, h("legend", {}, question),
      reponses.map((r, j) => h("label", { class: "row" }, h("input", { type: "radio", name: `q${i}`, value: j }), r)))),
      h("button", { class: "primary" }, "Valider"));
    return [h("h1", {}, "Quiz du visiteur"), form, score];
  },
  intox: () => pageIntox(),
  apropos: () => [h("h1", {}, "À propos et accessibilité"),
    h("p", {}, "Les œuvres « Historique documenté » renvoient à une source. Les œuvres « Fiction prospective » sont imaginées et ne prédisent rien."),
    h("p", {}, "Navigation au clavier, bouton de contraste, lecture audio par la voix du navigateur, animations réduites si votre système le demande."),
    h("p", {}, "Aucun compte ni suivi. Favoris et progression restent dans votre navigateur."),
    aideBrandak()],
};

let etape = null;
function render() {
  stopCiel();
  stopGalerie();
  const [, page = "", id] = location.hash.split("/");
  document.body.classList.toggle("plein", page === "");
  const contenu = (Object.hasOwn(pages, page) && pages[page](id)) || [h("h1", {}, "Salle introuvable"), h("a", { href: "#/" }, "Retour à l'accueil")];
  app.replaceChildren(...contenu);
  appliquerPhotos();
}
window.addEventListener("hashchange", () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); render(); app.focus(); window.scrollTo(0, 0); });
document.getElementById("skip").onclick = (e) => { e.preventDefault(); app.focus(); };
document.getElementById("contrast").onclick = (e) => e.target.setAttribute("aria-pressed", document.body.classList.toggle("high"));
render();
onboardingSiNouveau();
