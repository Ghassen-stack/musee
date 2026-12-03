"use strict";
// NOVA, guide robot original du musée.
function creerRobot() {
  const dessin = h("div", { class: "robot-corps", "aria-hidden": "true" });
  dessin.innerHTML = `<svg viewBox="0 0 120 150" width="100%">
    <line x1="60" y1="8" x2="60" y2="24" stroke="#9fe8ff" stroke-width="3"/><circle class="antenne" cx="60" cy="8" r="5" fill="#ffb347"/>
    <rect x="18" y="22" width="84" height="62" rx="28" fill="#e9eef7"/><rect x="29" y="35" width="62" height="34" rx="16" fill="#0b1020"/>
    <g class="yeux" fill="#5ee7ff"><circle cx="47" cy="52" r="6"/><circle cx="73" cy="52" r="6"/></g>
    <path d="M33 94 Q60 82 87 94 L78 122 Q60 132 42 122 Z" fill="#cfd8ea"/><circle cx="60" cy="104" r="7" fill="#5ee7ff"/>
    <rect x="12" y="94" width="13" height="28" rx="6" fill="#e9eef7"/><rect x="95" y="94" width="13" height="28" rx="6" fill="#e9eef7"/>
    <ellipse class="flamme" cx="60" cy="140" rx="22" ry="5" fill="#5ee7ff" opacity=".7"/></svg>`;
  const bulle = h("p", { class: "bulle", role: "status" });
  const robot = h("div", { class: "robot" }, bulle, dessin);
  return { noeud: robot, dire: (texte) => { bulle.textContent = texte; } };
}
