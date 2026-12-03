"use strict";
// 18 illustrations originales, dessinées par le code (aucune image externe).
const cacheArt = {};

function illustration(id) {
  if (cacheArt[id]) return cacheArt[id];
  const W = 640, H = 480, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  let graine = [...id].reduce((n, l) => n * 31 + l.charCodeAt(0), 7) >>> 0;
  const alea = () => (graine = (graine * 1664525 + 1013904223) >>> 0) / 4294967296;

  const ciel = (...tons) => { const g = c.createLinearGradient(0, 0, 0, H); tons.forEach((t, i) => g.addColorStop(i / (tons.length - 1), t)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const halo = (x, y, r, ton) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, ton); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const rond = (x, y, r, ton) => { c.fillStyle = ton; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const forme = (pts, ton) => { c.fillStyle = ton; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const trait = (pts, ton, ep = 2) => { c.strokeStyle = ton; c.lineWidth = ep; c.lineCap = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const rect = (x, y, w, h2, ton) => { c.fillStyle = ton; c.fillRect(x, y, w, h2); };
  const etoiles = (n, bas = H) => { for (let i = 0; i < n; i++) rond(alea() * W, alea() * bas, alea() * 1.6 + .3, `rgba(255,255,255,${.3 + alea() * .7})`); };
  const collines = (y, amp, ton) => { const pts = [[0, H]]; for (let x = 0; x <= W; x += 40) pts.push([x, y + Math.sin(x / 90 + y) * amp + alea() * 8]); forme([...pts, [W, H]], ton); };
  const personne = (x, y, e, ton) => { rond(x, y - 52 * e, 13 * e, ton); c.fillStyle = ton; c.beginPath(); c.moveTo(x - 20 * e, y); c.quadraticCurveTo(x - 18 * e, y - 44 * e, x, y - 40 * e); c.quadraticCurveTo(x + 18 * e, y - 44 * e, x + 20 * e, y); c.fill(); };
  const arbre = (x, y, e, ton) => { rect(x - 3 * e, y - 30 * e, 6 * e, 30 * e, "#5b3a29"); [[0, -48, 22], [-16, -34, 16], [16, -34, 16]].forEach(([a, b, r]) => rond(x + a * e, y + b * e, r * e, ton)); };
  const feuille = (x, y, l, a, ton) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = ton; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l / 2, -l / 3, l, 0); c.quadraticCurveTo(l / 2, l / 3, 0, 0); c.fill(); c.restore(); };

  const scenes = {
    higgs() {
      ciel("#050414", "#1b1046"); halo(320, 240, 260, "#6d28d9aa");
      for (let r = 60; r <= 200; r += 35) { c.strokeStyle = `rgba(165,180,252,${.5 - r / 600})`; c.lineWidth = 3; c.beginPath(); c.arc(320, 240, r, 0, 7); c.stroke(); }
      for (let i = 0; i < 70; i++) { const a = alea() * 6.28, d = 90 + alea() * 210; c.strokeStyle = ["#fde047", "#34d399", "#f472b6", "#60a5fa"][i % 4]; c.lineWidth = alea() * 2 + .5; c.beginPath(); c.moveTo(320, 240); c.quadraticCurveTo(320 + Math.cos(a + .5) * d / 2, 240 + Math.sin(a + .5) * d / 2, 320 + Math.cos(a) * d, 240 + Math.sin(a) * d); c.stroke(); }
      halo(320, 240, 70, "#ffffff"); rond(320, 240, 10, "#fff");
    },
    alphafold() {
      ciel("#04121f", "#0f3a52"); halo(320, 240, 280, "#0891b266");
      for (let i = 0; i < 900; i++) { const t = i / 900 * 12.5, x = 320 + Math.sin(t * 1.3) * 170 + Math.cos(t * 7) * 40, y = 240 + Math.cos(t * .9) * 120 + Math.sin(t * 7) * 40; rond(x, y, 7 + Math.sin(t * 7) * 4, `hsl(${160 + i / 5},85%,${55 + Math.sin(t * 7) * 18}%)`); }
    },
    traducteur() {
      ciel("#312e81", "#f59e0b"); halo(320, 380, 300, "#fde68a99");
      forme([[320, 430], [110, 390], [110, 300], [320, 340]], "#fff7ed"); forme([[320, 430], [530, 390], [530, 300], [320, 340]], "#fed7aa");
      for (let i = 0; i < 6; i++) { trait([[135, 318 + i * 13], [295, 350 + i * 13]], "#9a3412", 3); trait([[345, 350 + i * 13], [505, 318 + i * 13]], "#9a3412", 3); }
      const lettres = ["A", "ع", "文", "अ", "Ω", "ñ", "ሀ", "Я", "ɓ", "한"];
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.35 + alea() * .65})`; c.font = `${18 + alea() * 34}px serif`; c.fillText(lettres[i % 10], 60 + alea() * 520, 40 + alea() * 250); }
    },
    arnm() {
      ciel("#3b0724", "#9d174d"); halo(200, 180, 250, "#f472b666");
      [[230, 230, 105], [490, 140, 55], [500, 370, 40]].forEach(([x, y, r]) => { halo(x, y, r * 1.8, "#fbcfe855"); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28; trait([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18]], "#f9a8d4", 4); rond(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, r / 18, "#fde68a"); } rond(x, y, r, "#831843"); });
      c.strokeStyle = "#a5f3fc"; c.lineWidth = 7; c.beginPath(); for (let x = 160; x < 300; x += 2) c.lineTo(x, 230 + Math.sin(x / 12) * 28); c.stroke();
    },
    paludisme() {
      ciel("#1e1b4b", "#be185d", "#fb923c"); rond(500, 110, 45, "#fef3c7"); halo(500, 110, 150, "#fde68a77"); collines(390, 16, "#3b0a2a");
      c.strokeStyle = "#e0f2fe99"; c.lineWidth = 1; for (let i = -8; i < 18; i++) { c.beginPath(); c.moveTo(220, 60); c.quadraticCurveTo(220 + i * 12, 220, 220 + i * 26 - 80, 400); c.stroke(); }
      for (let y = 140; y < 400; y += 40) trait([[220 - (y - 60) * .55, y], [220 + (y - 60) * .55, y]], "#e0f2fe66", 1);
      personne(220, 410, 1.5, "#2b0620"); personne(285, 410, .9, "#2b0620");
    },
    dispensaire() {
      ciel("#0ea5e9", "#fde68a"); rond(110, 100, 45, "#fff7cc"); halo(110, 100, 160, "#ffffffaa"); collines(340, 22, "#b45309"); collines(400, 12, "#78350f");
      forme([[200, 285], [440, 285], [470, 385], [170, 385]], "#f8fafc"); forme([[205, 285], [435, 285], [415, 180], [225, 180]], "#1e3a8a");
      for (let i = 1; i < 6; i++) trait([[225 + i * 32, 180], [205 + i * 38, 285]], "#93c5fd", 2); trait([[215, 232], [425, 232]], "#93c5fd", 2);
      rect(307, 312, 26, 58, "#dc2626"); rect(291, 328, 58, 26, "#dc2626"); personne(540, 400, 1.3, "#451a03");
    },
    paris() {
      ciel("#022c22", "#0f766e"); etoiles(90, 200); halo(320, 240, 230, "#5eead477");
      rond(320, 240, 125, "#1d4ed8");
      c.save(); c.beginPath(); c.arc(320, 240, 125, 0, 7); c.clip(); for (let i = 0; i < 70; i++) rond(200 + alea() * 240, 120 + alea() * 240, alea() * 22, "#22c55e"); halo(270, 190, 150, "#ffffff55"); c.restore();
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; feuille(320 + Math.cos(a) * 150, 240 + Math.sin(a) * 150, 48, a + 1.9, i % 2 ? "#86efac" : "#bef264"); }
    },
    kigali() {
      ciel("#0c4a6e", "#7dd3fc", "#ecfccb"); halo(320, 80, 220, "#ffffffbb");
      for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,255,255,${.75 - i * .15})`; c.lineWidth = 9; c.beginPath(); c.arc(320, 520, 330 + i * 28, 3.6, 5.82); c.stroke(); }
      collines(320, 34, "#65a30d"); collines(370, 28, "#3f6212"); collines(425, 20, "#1a2e05");
      [[90, 380], [150, 400], [500, 372], [560, 395]].forEach(([x, y]) => arbre(x, y, 1.1, "#14532d"));
    },
    villes() {
      ciel("#fdba74", "#fef3c7"); rond(520, 90, 50, "#fff"); halo(520, 90, 160, "#fb923c88");
      [[50, 160], [150, 230], [260, 130], [385, 200], [500, 170]].forEach(([x, hh], i) => { rect(x, 400 - hh, 85, hh, ["#b45309", "#d97706", "#92400e"][i % 3]); for (let y = 415 - hh; y < 385; y += 34) { rect(x + 14, y, 18, 18, "#fef9c3"); rect(x + 52, y, 18, 18, "#fef9c3"); } for (let k = 0; k < 9; k++) rond(x + k * 11, 400 - hh + alea() * 8, 11 + alea() * 6, "#15803d"); });
      rect(0, 400, W, 80, "#166534"); rect(0, 430, W, 22, "#38bdf8"); for (let x = 20; x < W; x += 70) arbre(x, 405, 1, "#22c55e");
    },
    webb() {
      ciel("#020617", "#172554"); halo(150, 130, 220, "#7c3aed66"); halo(520, 360, 240, "#0ea5e955"); etoiles(260);
      const hexa = (x, y, r) => { const p = [...Array(6)].map((_, i) => [x + r * Math.cos(i * 1.047), y + r * Math.sin(i * 1.047)]); forme(p, "#fbbf24"); trait([...p, p[0]], "#78350f", 3); halo(x - r / 3, y - r / 3, r, "#fef9c399"); };
      forme([[130, 345], [320, 300], [510, 345], [320, 420]], "#c4b5fd"); forme([[170, 340], [320, 310], [470, 340], [320, 390]], "#8b5cf6");
      for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if ((q || r) && Math.abs(q + r) <= 2) hexa(320 + q * 48, 200 + (r + q / 2) * 55, 31);
    },
    ingenuity() {
      ciel("#7c2d12", "#fb923c", "#fed7aa"); rond(480, 110, 26, "#fff7ed"); collines(330, 30, "#9a3412"); collines(390, 18, "#7c2d12"); collines(440, 10, "#431407");
      trait([[320, 180], [320, 250]], "#1c1917", 7); [[190, 170], [200, 194]].forEach(([x, y]) => trait([[x, y], [W - x, y]], "#292524", 7));
      rect(290, 245, 60, 45, "#e7e5e4"); rect(295, 220, 50, 8, "#1e293b"); [[-1, 255], [1, 385]].forEach(([s, x]) => { trait([[x + s * -40, 285], [x + s * 20, 345]], "#292524", 5); });
      halo(320, 390, 120, "#fdba7488");
    },
    serre() {
      ciel("#020617", "#0f172a"); etoiles(200, 300); rond(520, 100, 55, "#2563eb"); halo(505, 85, 70, "#ffffff77"); collines(350, 14, "#94a3b8"); collines(430, 8, "#64748b");
      for (let i = 0; i < 12; i++) { c.fillStyle = "#475569"; c.beginPath(); c.ellipse(alea() * W, 370 + alea() * 100, 8 + alea() * 24, 4 + alea() * 7, 0, 0, 7); c.fill(); }
      c.fillStyle = "#a7f3d055"; c.beginPath(); c.arc(290, 380, 170, 3.1416, 0); c.fill(); halo(290, 330, 170, "#bef26455");
      for (let x = 150; x <= 430; x += 40) for (let k = 0; k < 5; k++) feuille(x, 375 - k * 14, 24 - k * 2, k % 2 ? -.6 : -2.5, "#22c55e");
      c.strokeStyle = "#e2e8f0"; c.lineWidth = 3; [170, 115, 55].forEach((r) => { c.beginPath(); c.ellipse(290, 380, r, 170, 0, 3.1416, 0); c.stroke(); }); trait([[120, 380], [460, 380]], "#e2e8f0", 6);
    },
    odd() {
      ciel("#1e3a8a", "#f97316"); halo(320, 200, 260, "#fde68a88"); rond(320, 205, 105, "#0ea5e9");
      c.strokeStyle = "#e0f2fe"; c.lineWidth = 2; [105, 70, 30].forEach((r) => { c.beginPath(); c.ellipse(320, 205, r, 105, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(320, 205, 105, r, 0, 0, 7); c.stroke(); });
      for (let i = 0; i < 17; i++) { const a = 3.3 + i / 16 * 2.82; rond(320 + Math.cos(a) * 160, 215 + Math.sin(a) * 160, 10, `hsl(${i * 21},80%,62%)`); }
      for (let i = 0; i < 9; i++) personne(80 + i * 60, 440 + (i % 2) * 8, 1 + (i % 3) * .12, ["#3b0764", "#431407", "#172554"][i % 3]);
    },
    marrakech() {
      ciel("#7c2d12", "#f59e0b"); c.fillStyle = "#0f172a"; c.beginPath(); c.moveTo(140, 430); c.lineTo(140, 200); c.quadraticCurveTo(150, 90, 320, 55); c.quadraticCurveTo(490, 90, 500, 200); c.lineTo(500, 430); c.fill();
      for (let x = 30; x < W; x += 60) for (let y = 30; y < H; y += 60) if (x < 120 || x > 520) { forme([[x, y - 20], [x + 20, y], [x, y + 20], [x - 20, y]], "#0f766e"); rond(x, y, 6, "#fde68a"); }
      halo(320, 260, 190, "#fde68a66"); forme([[320, 350], [170, 315], [170, 235], [320, 265]], "#fffbeb"); forme([[320, 350], [470, 315], [470, 235], [320, 265]], "#fef3c7");
      for (let x = 190; x < 300; x += 18) for (let y = 0; y < 3; y++) rond(x, 255 + y * 18 + (x - 190) * .18, 3.5, "#92400e");
      for (let x = 345; x < 455; x += 18) for (let y = 0; y < 3; y++) rond(x, 277 + y * 18 - (x - 345) * .18, 3.5, "#92400e");
    },
    ecole() {
      ciel("#fb923c", "#fde68a"); halo(320, 250, 280, "#ffffff88"); collines(360, 18, "#4d7c0f"); rect(300, 190, 40, 220, "#713f12");
      [[320, 190], [250, 170], [390, 175], [200, 215], [440, 220]].forEach(([x, y]) => trait([[320, 260], [x, y]], "#713f12", 14));
      for (let i = 0; i < 260; i++) { const a = alea() * 6.28, d = Math.sqrt(alea()); rond(320 + Math.cos(a) * d * 210, 150 + Math.sin(a) * d * 105, 9 + alea() * 13, ["#166534", "#15803d", "#65a30d"][i % 3]); }
      [150, 215, 425, 490].forEach((x, i) => personne(x, 430, .9 + (i % 2) * .2, "#422006")); personne(320, 445, 1.35, "#7c2d12");
    },
    foldscope() {
      ciel("#581c87", "#c084fc"); halo(420, 150, 200, "#ffffff66"); forme([[0, 390], [W, 350], [W, H], [0, H]], "#3b0764");
      forme([[110, 330], [390, 200], [450, 285], [170, 415]], "#fef3c7"); forme([[170, 415], [450, 285], [450, 320], [170, 450]], "#d6b37a");
      forme([[200, 290], [320, 235], [355, 285], [235, 340]], "#fbbf24"); rond(330, 258, 26, "#1e1b4b"); rond(330, 258, 15, "#67e8f9");
      rond(495, 130, 85, "#ecfeff"); for (let i = 0; i < 12; i++) { c.fillStyle = "#16a34a99"; c.beginPath(); c.ellipse(450 + alea() * 90, 90 + alea() * 80, 8 + alea() * 16, 6 + alea() * 9, alea() * 3, 0, 7); c.fill(); }
      trait([[345, 240], [425, 175]], "#ecfeff99", 3);
    },
    ooho() {
      ciel("#022c3a", "#0e7490", "#14b8a6"); halo(320, 0, 300, "#a5f3fc77");
      for (let i = 0; i < 14; i++) { const x = alea() * W; let y = H; c.strokeStyle = i % 2 ? "#166534" : "#4d7c0f"; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { y -= 25 + alea() * 14; c.lineTo(x + Math.sin(k + i) * 18, y); } c.stroke(); }
      [[320, 220, 105], [155, 140, 45], [495, 170, 62]].forEach(([x, y, r]) => { rond(x, y, r, "#cffafe44"); halo(x, y + r / 3, r, "#67e8f988"); c.strokeStyle = "#ecfeff"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); rond(x - r / 3, y - r / 3, r / 7, "#fff"); });
      for (let i = 0; i < 45; i++) rond(alea() * W, alea() * H, alea() * 5, "#ffffff55");
    },
    graines() {
      ciel("#bae6fd", "#fef9c3"); halo(520, 80, 220, "#fde047aa");
      [[140, 1], [320, 1.5], [500, 1.15]].forEach(([x, e]) => { forme([[x - 60, 350], [x + 60, 350], [x + 45, 440], [x - 45, 440]], "#c2410c"); rect(x - 68, 338, 136, 18, "#ea580c"); trait([[x, 340], [x, 340 - 110 * e]], "#166534", 6); for (let k = 1; k < 5; k++) { feuille(x, 340 - k * 24 * e, 44 * e, -.5, "#22c55e"); feuille(x, 340 - k * 24 * e - 8, 44 * e, -2.65, "#16a34a"); } for (let k = 0; k < 6; k++) { const a = k * 1.047; rond(x + Math.cos(a) * 15, 340 - 115 * e + Math.sin(a) * 15, 11, "#a855f7"); } rond(x, 340 - 115 * e, 10, "#fde047"); });
      rect(0, 440, W, 40, "#78350f");
    },
  };
  (scenes[id] || scenes.higgs)();
  // Grain de peinture et vignette
  for (let i = 0; i < 5000; i++) rect(alea() * W, alea() * H, 2, 2, alea() > .5 ? "#ffffff12" : "#00000014");
  const v = c.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 420); v.addColorStop(0, "transparent"); v.addColorStop(1, "#00000066"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return (cacheArt[id] = cv.toDataURL("image/jpeg", .88));
}
