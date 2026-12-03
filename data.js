"use strict";
// Adresse du DocAgent déployé, par exemple "https://docagent.onrender.com" (laisser "" si indisponible)
const DOCAGENT_URL = "https://docagent-6lna.onrender.com";

const SALLES = [
  { id: "sciences", nom: "Sciences et numérique", icone: "🔬", couleur: "#4f46e5", intro: "Comprendre la matière et le vivant, avec des instruments géants et des algorithmes." },
  { id: "sante", nom: "Santé et médecine", icone: "🩺", couleur: "#be185d", intro: "Prévenir et soigner : des avancées qui changent des vies." },
  { id: "climat", nom: "Climat et planète", icone: "🌍", couleur: "#15803d", intro: "Quand les pays et les inventeurs agissent pour protéger la planète." },
  { id: "espace", nom: "Espace et exploration", icone: "🔭", couleur: "#1e3a8a", intro: "Voir plus loin et voler ailleurs." },
  { id: "societe", nom: "Éducation et société", icone: "🤝", couleur: "#b45309", intro: "Partager le savoir et avancer ensemble." },
  { id: "insolite", nom: "Collection insolite", icone: "💡", couleur: "#7e22ce", intro: "Des idées modestes ou surprenantes, aux grandes promesses." },
];

// [identifiant, salle, année, type, titre, récit, impact, nom de la source, adresse]  — source vide = fiction
const OEUVRES = [
  ["higgs", "sciences", 2012, "Découverte", "Le boson de Higgs", "Le 4 juillet 2012, au CERN, les expériences ATLAS et CMS annoncent une particule compatible avec le boson de Higgs, prédit dans les années 1960.", "Une pièce majeure du modèle qui décrit les particules élémentaires.", "CERN", "https://home.cern/news/press-release/cern/cern-experiments-observe-particle-consistent-long-sought-higgs-boson"],
  ["alphafold", "sciences", 2020, "Innovation", "AlphaFold et la forme des protéines", "AlphaFold2, un modèle d'IA, prédit la structure de protéines à partir de leur séquence. Demis Hassabis et John Jumper partagent le prix Nobel de chimie 2024 avec David Baker.", "Les chercheurs disposent d'un outil puissant pour étudier le vivant.", "Prix Nobel", "https://www.nobelprize.org/prizes/chemistry/2024/press-release/"],
  ["traducteur", "sciences", 2034, "Innovation", "La bibliothèque qui parle toutes les langues", "Imaginons un traducteur libre, construit avec les locuteurs, qui couvre aussi les langues peu écrites.", "Chacun accède au savoir dans sa propre langue.", "", ""],
  ["arnm", "sante", 2020, "Innovation", "Les vaccins à ARN messager", "Les travaux de Katalin Karikó et Drew Weissman sur l'ARN messager modifié ont permis des vaccins efficaces contre la Covid-19. Ils reçoivent le prix Nobel en 2023.", "Une nouvelle plateforme vaccinale, développée à une vitesse inédite pendant la pandémie.", "Prix Nobel", "https://www.nobelprize.org/prizes/medicine/2023/press-release/"],
  ["paludisme", "sante", 2021, "Innovation", "Un vaccin contre le paludisme", "Le 6 octobre 2021, l'OMS recommande le vaccin RTS,S pour les enfants des zones de transmission modérée à forte.", "Un outil de plus, en complément des moustiquaires et des traitements.", "OMS", "https://www.who.int/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk"],
  ["dispensaire", "sante", 2038, "Invention", "Le dispensaire solaire de poche", "Imaginons une mallette solaire qui aide un agent de santé à repérer les maladies courantes, même sans réseau.", "Les villages isolés obtiennent un premier diagnostic rapidement.", "", ""],
  ["paris", "climat", 2015, "Coopération", "L'Accord de Paris", "Le 12 décembre 2015, les pays réunis à la COP21 adoptent un accord visant à limiter le réchauffement bien en dessous de 2 °C.", "Un cadre commun pour les engagements climatiques.", "CCNUCC", "https://unfccc.int/node/16983"],
  ["kigali", "climat", 2016, "Coopération", "L'amendement de Kigali", "Le 15 octobre 2016, les parties au protocole de Montréal décident de réduire progressivement les HFC, de puissants gaz à effet de serre.", "Jusqu'à 0,5 °C de réchauffement pourrait être évité d'ici 2100.", "PNUE", "https://ozone.unep.org/node/16905"],
  ["villes", "climat", 2041, "Innovation", "Les villes-oasis", "Imaginons des quartiers rafraîchis par les arbres, la récupération de pluie et des matériaux locaux.", "On supporte mieux les fortes chaleurs avec moins d'énergie.", "", ""],
  ["webb", "espace", 2021, "Invention", "Le télescope James Webb", "Lancé le 25 décembre 2021 depuis Kourou, ce grand télescope infrarouge possède un miroir principal de 6,5 mètres.", "Il observe des galaxies très lointaines et des atmosphères d'exoplanètes.", "NASA", "https://science.nasa.gov/missions/webb/nasas-webb-telescope-launches-to-see-first-galaxies-distant-worlds"],
  ["ingenuity", "espace", 2021, "Invention", "Ingenuity, un hélicoptère sur Mars", "Le 19 avril 2021, le petit hélicoptère Ingenuity réalise le premier vol motorisé et contrôlé sur une autre planète.", "L'exploration par les airs devient possible.", "NASA JPL", "https://www.jpl.nasa.gov/news/nasas-ingenuity-mars-helicopter-succeeds-in-historic-first-flight/"],
  ["serre", "espace", 2045, "Découverte", "La première moisson lunaire", "Imaginons une serre habitée où une équipe internationale récolte ses légumes sur la Lune.", "Apprendre à recycler l'eau et l'air profite aussi à la Terre.", "", ""],
  ["odd", "societe", 2015, "Coopération", "17 objectifs de développement durable", "En septembre 2015, les États membres de l'ONU adoptent le Programme 2030 et ses 17 objectifs.", "Une feuille de route partagée contre la pauvreté et pour la planète.", "ONU", "https://sdgs.un.org/2030agenda"],
  ["marrakech", "societe", 2013, "Coopération", "Le traité de Marrakech", "Adopté le 27 juin 2013, il facilite la production et l'échange de livres adaptés aux personnes aveugles ou malvoyantes.", "Davantage de livres accessibles à travers les frontières.", "OMPI", "https://www.wipo.int/web/marrakesh-treaty"],
  ["ecole", "societe", 2030, "Innovation", "L'école des savoir-faire", "Imaginons un réseau où artisans, élèves et anciens partagent leurs leçons, disponibles hors connexion.", "Les savoirs locaux se transmettent entre générations.", "", ""],
  ["foldscope", "insolite", 2014, "Invention", "Foldscope, le microscope en papier", "Une équipe de Stanford publie un microscope que l'on plie comme un origami, avec moins d'un dollar de composants.", "La science d'observation tient dans une poche.", "PLOS ONE", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0098781"],
  ["ooho", "insolite", 2022, "Invention", "Des emballages à base d'algues", "Notpla, créateur de la bulle comestible Ooho pour contenir des liquides, reçoit le prix Earthshot 2022.", "Une piste pour remplacer certains plastiques à usage unique.", "Earthshot Prize", "https://earthshotprize.org/?p=10732"],
  ["graines", "insolite", 2029, "Découverte", "Le hasard heureux du balcon", "Imaginons qu'une classe découvre, en observant ses bacs, une association de plantes économe en eau.", "Une petite observation devient une pratique partagée.", "", ""],
].map(([id, salle, annee, type, titre, recit, impact, source, url]) =>
  ({ id, salle, annee, type, titre, recit, impact, source, url, statut: url ? "reel" : "fiction" }));

const VISITE = ["higgs", "arnm", "paris", "webb", "marrakech", "foldscope", "serre"];
const EXPO = { titre: "Exposition éphémère : « Demain, dès aujourd'hui »", texte: "Six futurs imaginés entre 2027 et 2046. Tout y est fiction, pour donner envie de construire.", filtre: "fiction" };
const QUIZ = [
  ["En quelle année l'Accord de Paris a-t-il été adopté ?", ["2009", "2015", "2021"], 1],
  ["Sur quelle planète Ingenuity a-t-il volé ?", ["Mars", "Vénus", "Jupiter"], 0],
  ["En quoi le Foldscope est-il principalement fabriqué ?", ["En métal", "En bois", "En papier"], 2],
];
