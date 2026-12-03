"use strict";
// Vraies photos des œuvres historiques, via l'API publique de Wikipédia (images libres).
// Sans réseau, l'illustration dessinée reste affichée. Les fictions n'ont jamais de photo.
const ARTICLES = {
  higgs: "Large Hadron Collider", alphafold: "AlphaFold", arnm: "RNA vaccine", paludisme: "Anopheles",
  paris: "2015 United Nations Climate Change Conference", kigali: "Kigali", webb: "James Webb Space Telescope",
  ingenuity: "Ingenuity (helicopter)", odd: "Headquarters of the United Nations", marrakech: "Braille",
  foldscope: "Foldscope", ooho: "Seaweed",
  terre: "The Blue Marble", // panorama de la page Ciel
};
const API = "https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query";
const PHOTOS = {};

async function interroger(parametres) {
  const reponse = await fetch(`${API}&${new URLSearchParams(parametres)}`);
  if (!reponse.ok) throw new Error(reponse.status);
  return (await reponse.json()).query;
}
const texteSeul = (html) => new DOMParser().parseFromString(html || "", "text/html").body.textContent.trim().slice(0, 60);

async function chargerPhotos() {
  const q = await interroger({ prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "960", pilicense: "free", redirects: "1", titles: Object.values(ARTICLES).join("|") });
  const renvois = Object.fromEntries((q.redirects || []).map((r) => [r.from, r.to]));
  for (const [id, titre] of Object.entries(ARTICLES)) {
    const page = q.pages.find((p) => p.title === (renvois[titre] || titre));
    if (page?.thumbnail) PHOTOS[id] = { url: page.thumbnail.source, fichier: page.pageimage, sujet: titre, auteur: "", licence: "" };
  }
  appliquerPhotos();
  const liste = Object.values(PHOTOS);
  if (!liste.length) return;
  const infos = await interroger({ prop: "imageinfo", iiprop: "extmetadata", titles: liste.map((p) => `File:${p.fichier}`).join("|") });
  for (const page of infos.pages) {
    const meta = page.imageinfo?.[0]?.extmetadata;
    const nom = page.title.replace(/^File:/, "").replaceAll(" ", "_");
    liste.filter((p) => p.fichier === nom).forEach((p) => { p.auteur = texteSeul(meta?.Artist?.value); p.licence = meta?.LicenseShortName?.value || ""; });
  }
  appliquerPhotos();
}

const imageDe = (id) => PHOTOS[id]?.url || illustration(id);

function image(id, attributs) {
  const img = h("img", { ...attributs, src: imageDe(id), "data-oeuvre": id });
  img.onerror = () => { delete PHOTOS[id]; img.src = illustration(id); };
  return img;
}
function appliquerPhotos() {
  document.querySelectorAll(".credit-terre").forEach((bloc) => { if (PHOTOS.terre) bloc.replaceChildren(credit("terre")); });
  if (PHOTOS.terre) document.documentElement.style.setProperty("--terre", `url("${encodeURI(decodeURI(PHOTOS.terre.url))}")`);
  document.querySelectorAll("img[data-oeuvre]").forEach((img) => { img.src = imageDe(img.dataset.oeuvre); });
}
function credit(id) {
  const p = PHOTOS[id];
  if (!p) return h("p", { class: "credit" }, "Illustration originale du musée.");
  return h("p", { class: "credit" }, `Photo d'illustration (${p.sujet}) : `,
    h("a", { href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.fichier)}`, target: "_blank", rel: "noopener" },
      [p.auteur, p.licence].filter(Boolean).join(", ") || "auteur et licence"));
}
chargerPhotos().catch(() => { /* hors connexion : illustrations conservées */ });
