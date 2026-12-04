"use strict";
// Info ou intox : score multicritères explicable. Il mesure des indices de forme, pas la vérité.
const CRITERES = [
  ["Source nommée ou lien", +20, /(https?:\/\/\S+|\b(NASA|OMS|ONU|CERN|UNESCO|INSEE|INS|Nature|Science|Lancet|OMPI|PNUE)\b)/, "Le texte indique où vérifier."],
  ["Date précise", +8, /\b(\d{1,2}(er)? (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) \d{4}|\d{1,2}\/\d{1,2}\/\d{4})\b/i, "Une date précise peut être contrôlée."],
  ["Formulation nuancée", +7, /(environ|selon|d'après|suggère|pourrait|une étude|à confirmer|estimation)/i, "L'auteur attribue ou nuance ses propos."],
  ["Vocabulaire sensationnaliste", -20, /(incroyable|choquant|scandale|miracle|secret|on vous cache|révolutionnaire|hallucinant|URGENT)/i, "L'émotion remplace souvent la preuve."],
  ["Affirmation absolue", -12, /(100 ?%|\btoujours\b|\bjamais\b|tout le monde|\bprouvé\b|sans aucun doute|\bguérit tou(?:tes|te|s|t)?)/i, "Peu de faits sont absolus."],
  ["Pression pour partager", -18, /(partagez|faites tourner|avant (qu'il|que ce) soit (supprimé|censuré)|transférez)/i, "Procédé fréquent des rumeurs."],
  ["Source anonyme", -12, /(des experts|des scientifiques|on dit que|il paraît|une personne proche|certains disent)/i, "Impossible de remonter à l'auteur."],
  ["Ponctuation ou majuscules excessives", -8, /([!?]{2,}|\b[A-ZÀ-Ý]{4,}\b[ ,]+\b[A-ZÀ-Ý]{4,}\b)/, "Mise en forme qui cherche à alarmer."],
];

function evaluer(texte) {
  const trouves = CRITERES.map(([nom, poids, motif, pourquoi]) => ({ nom, poids, pourquoi, extrait: (texte.match(motif) || [])[0] }))
    .filter((c) => c.extrait);
  const source = trouves.some((c) => c.nom === "Source nommée ou lien");
  if (/\d/.test(texte) && !source) trouves.push({ nom: "Chiffres sans source", poids: -10, pourquoi: "Un chiffre non attribué n'est pas vérifiable.", extrait: texte.match(/\d[\d ,.]*%?/)[0] });
  const score = Math.max(0, Math.min(100, 50 + trouves.reduce((s, c) => s + c.poids, 0)));
  const futur = /\b(sera|seront|va |vont |d'ici|bientôt|demain)\b/i.test(texte);
  const verdict = score <= 30 ? "trompeur" : score >= 70 && source && !futur ? "fiable" : "incertain";
  const manques = [];
  if (!source) manques.push("Aucune source reconnue : qui l'affirme ?");
  if (!/\b(19|20)\d{2}\b/.test(texte)) manques.push("Aucune année : de quand date l'information ?");
  if (futur) manques.push("Il s'agit d'une annonce sur l'avenir : elle ne peut pas être vérifiée aujourd'hui.");
  manques.push("La source existe-t-elle et dit-elle bien cela ? Le module ne le vérifie pas.");
  return { score, verdict, criteres: trouves, manques };
}

const VERDICTS = {
  fiable: "Indices de fiabilité élevés (à confirmer à la source)",
  trompeur: "Nombreux signaux trompeurs",
  incertain: "Incertain : impossible à trancher avec ces éléments",
};
const EXEMPLES = [
  ["Information fiable", "Selon la NASA, le télescope James Webb a été lancé le 25 décembre 2021. https://science.nasa.gov/mission/webb/"],
  ["Information trompeuse", "URGENT !!! Des experts ont prouvé que ce remède miracle guérit toutes les maladies à 100 %. On vous cache la vérité, partagez avant que ce soit supprimé !"],
  ["Difficile à vérifier", "Une nouvelle batterie pourrait bientôt tripler l'autonomie des téléphones, d'après une équipe de chercheurs."],
];

function pageIntox() {
  const zone = h("textarea", { rows: 6, maxlength: 3000, "aria-label": "Texte à analyser", placeholder: "Collez une information ici." });
  const sortie = h("div", { "aria-live": "polite" });
  const analyser = () => {
    const texte = zone.value.trim();
    if (!texte) return sortie.replaceChildren(h("p", {}, "Collez d'abord un texte."));
    const r = evaluer(texte);
    const ia = h("div");
    const demander = h("button", { onclick: async () => {
      demander.disabled = true;
      ia.replaceChildren(h("p", {}, "L'IA lit le texte (jusqu'à 1 minute au réveil du serveur)…"));
      try {
        const reponse = await fetch(`${DOCAGENT_URL}/api/indices`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: texte }) });
        if (!reponse.ok) throw new Error();
        const d = await reponse.json();
        if (!d.available) throw new Error();
        const liste = (titre, elements) => [h("h3", {}, titre), h("ul", {}, elements.map((x) => h("li", {}, x)))];
        ia.replaceChildren(h("p", {}, h("strong", {}, "Avis de l'IA, qui peut se tromper et ne change pas le score.")),
          ...liste("Affirmations à vérifier", d.claims), ...liste("Procédés repérés", d.techniques), ...liste("Questions à vous poser", d.questions));
      } catch {
        ia.replaceChildren(h("p", {}, "IA indisponible pour le moment. Le score par règles reste valable."));
        demander.disabled = false;
      }
    } }, "Demander l'aide de l'IA");
    sortie.replaceChildren(h("div", { class: `card verdict ${r.verdict}` },
      h("h2", {}, VERDICTS[r.verdict]), h("p", {}, `Indice : ${r.score}/100`), h("meter", { min: 0, max: 100, low: 31, high: 69, optimum: 100, value: r.score, "aria-label": "Indice" }),
      h("h3", {}, "Calcul : 50 points de départ"),
      h("ul", {}, r.criteres.length ? r.criteres.map((c) => h("li", {}, h("strong", {}, `${c.poids > 0 ? "+" : ""}${c.poids} ${c.nom}`), ` « ${c.extrait} » : ${c.pourquoi}`)) : h("li", {}, "Aucun indice détecté.")),
      h("h3", {}, "Ce que nous ne savons pas"), h("ul", {}, r.manques.map((m) => h("li", {}, m))),
      DOCAGENT_URL ? h("div", {}, demander, h("p", { class: "credit" }, "Le texte sera envoyé à notre serveur puis à Groq. Pas de données personnelles."), ia) : null));
  };
  return [h("h1", {}, "Info ou intox ?"), h("p", {}, "Le musée vous apprend à douter avec méthode. Collez une information ou essayez un exemple."),
    h("div", { class: "row" }, EXEMPLES.map(([nom, texte]) => h("button", { onclick: () => { zone.value = texte; analyser(); } }, nom))),
    zone, h("div", { class: "row" }, h("button", { class: "primary", onclick: analyser }, "Analyser")), sortie,
    h("details", {}, h("summary", {}, "Méthode et limites"),
      h("p", {}, "Score = 50 + somme des poids, borné de 0 à 100. 30 ou moins : trompeur. 70 ou plus avec source et sans annonce future : indices élevés. Sinon : incertain."),
      h("ul", {}, CRITERES.map(([nom, poids]) => h("li", {}, `${nom} : ${poids > 0 ? "+" : ""}${poids}`)), h("li", {}, "Chiffres sans source : -10")),
      h("p", {}, "Limites : poids choisis par l'équipe et non calibrés sur un corpus ; français surtout ; un mensonge bien écrit avec une fausse source peut obtenir un bon score. L'absence de preuve n'est pas une preuve de fausseté."))];
}
