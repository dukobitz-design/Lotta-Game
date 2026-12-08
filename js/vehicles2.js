'use strict';
/* ================= Boote und Hubschrauber (Seitenansicht, vorne rechts) ================= */

const BOATS = {
  segel: {
    name: 'Segelboot',
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `<path d="M96 8v70" stroke="#a0663a" stroke-width="6"/>
<path d="M100 12c30 16 52 40 60 62H100z" fill="#fff" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M92 20C70 36 54 56 46 74h46z" fill="${shade(c, .45)}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M96 8l22 6-22 6z" fill="#ff5d8f" stroke="${VK}" stroke-width="2.5"/>
${driverSVG('lotta', 124, 66, 9)}
<path d="M14 74h176c-6 16-22 26-44 26H54C34 100 20 90 14 74z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M22 82h164" stroke="${k}" stroke-width="5" opacity=".6"/>${decalSVG(d, 60, 88, 18)}`;
    }
  },
  motor: {
    name: 'Motorboot',
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `${driverSVG('lotta', 104, 50, 11)}
<path d="M118 66l18-24h14l-10 24z" fill="#bfe9ff" stroke="${VK}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M10 62h120c30 0 52 6 64 14-14 18-40 24-70 24H34C20 100 12 84 10 62z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M16 80h170" stroke="#fff" stroke-width="6" opacity=".8"/>
<rect x="2" y="58" width="14" height="30" rx="4" fill="#5c5470" stroke="${VK}" stroke-width="3"/>${decalSVG(d, 70, 74, 18)}`;
    }
  },
  ente: {
    name: 'Entenboot',
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `<path d="M150 74c-8-14-6-30 6-38 14-9 32-2 34 12 2 10-6 16-12 18l-4 8z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M186 46l14 4-14 6z" fill="#ff9f1c" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><circle cx="174" cy="44" r="5" fill="${VK}"/><circle cx="175.5" cy="42.5" r="1.6" fill="#fff"/>
${driverSVG('lotta', 96, 54, 11)}
<path d="M10 58c20 8 50 12 90 12h60c4 10 0 24-14 30H50C26 100 12 84 10 58z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M40 74c18 10 40 12 60 6" stroke="${k}" stroke-width="5" fill="none" stroke-linecap="round"/>${decalSVG(d, 120, 84, 18)}`;
    }
  },
  pirat: {
    name: 'Piratenschiff',
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `<path d="M70 6v66M128 16v56" stroke="#a0663a" stroke-width="6"/>
<path d="M46 16h48c4 16 4 32 0 46H46c-4-14-4-30 0-46z" fill="#fff" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M108 26h40c3 12 3 24 0 34h-40c-3-10-3-22 0-34z" fill="#fff" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M70 6l20 5-20 6z" fill="#3d3348"/><circle cx="76" cy="38" r="8" fill="${c}"/>
${driverSVG('lotta', 160, 62, 8)}
<path d="M8 66h184l-10 22c-6 10-16 14-30 14H46c-14 0-26-6-32-16z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M16 76h170" stroke="${k}" stroke-width="5"/>
${[44, 76, 108, 140].map(x => `<circle cx="${x}" cy="88" r="5" fill="#ffd23f" stroke="${VK}" stroke-width="2"/>`).join('')}${decalSVG(d, 76, 38, 16)}`;
    }
  }
};

/* Hubschrauber: der Rotor wird im Spiel extra gezeichnet (o.noRotor) */
const HELIS = {
  klein: {
    name: 'Kleiner Hubschrauber', rotor: [100, 22, 86],
    svg: (c, d, o = {}) => {
      const k = shade(c, -.28);
      return `<path d="M96 22v12" stroke="${VK}" stroke-width="6"/>
${o.noRotor ? '' : `<rect x="16" y="16" width="168" height="8" rx="4" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>`}
<path d="M66 54H16" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M66 54H16" stroke="${VK}" stroke-width="2" opacity=".3"/>
<path d="M14 40l8 16h-12z" fill="${k}" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="54" r="8" fill="#ccd6e6" stroke="${VK}" stroke-width="2.5"/>
<path d="M60 60c0-18 16-28 40-28 30 0 52 14 52 32 0 14-14 20-40 20H76c-12 0-16-8-16-24z" fill="${c}" stroke="${VK}" stroke-width="4"/>
<path d="M108 38c18 2 34 12 38 24h-38z" fill="#bfe9ff" stroke="${VK}" stroke-width="3.5" stroke-linejoin="round"/>
${driverSVG('lotta', 122, 56, 9)}
<path d="M70 84v10M136 84v10M58 96h96" stroke="${VK}" stroke-width="5" stroke-linecap="round"/>${decalSVG(d, 84, 66, 18)}`;
    }
  },
  rettung: {
    name: 'Rettungshubschrauber', rotor: [104, 16, 92],
    svg: (c, d, o = {}) => {
      const k = shade(c, -.28);
      return `<path d="M104 16v12" stroke="${VK}" stroke-width="6"/>
${o.noRotor ? '' : `<rect x="12" y="10" width="184" height="8" rx="4" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>`}
<path d="M10 50 64 56v14L14 60z" fill="${c}" stroke="${VK}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M6 34l12 18h-14z" fill="${k}" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M54 52c4-16 20-24 52-24 40 0 70 14 80 34 4 10-4 20-26 20H70c-12 0-20-10-16-30z" fill="#fff" stroke="${VK}" stroke-width="4"/>
<path d="M56 66h130" stroke="${c}" stroke-width="12"/>
<path d="M136 34c20 4 38 14 44 26h-44z" fill="#bfe9ff" stroke="${VK}" stroke-width="3.5" stroke-linejoin="round"/>
${driverSVG('lotta', 152, 50, 9)}
<rect x="88" y="36" width="34" height="24" rx="4" fill="#bfe9ff" stroke="${VK}" stroke-width="3"/>
<path d="M76 84v10M164 84v10M62 96h118" stroke="${VK}" stroke-width="5" stroke-linecap="round"/>${decalSVG(d || 'herz', 104, 74, 16)}`;
    }
  },
  doppel: {
    name: 'Großer Hubschrauber', rotor: [[40, 14, 70], [160, 14, 70]],
    svg: (c, d, o = {}) => {
      const k = shade(c, -.28);
      return `<path d="M40 14v18M160 14v18" stroke="${VK}" stroke-width="6"/>
${o.noRotor ? '' : `<rect x="4" y="8" width="72" height="8" rx="4" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/><rect x="124" y="8" width="72" height="8" rx="4" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>`}
<path d="M24 34h120c22 0 40 14 42 30 2 14-8 22-26 22H40c-14 0-22-10-22-24V40c0-4 2-6 6-6z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M150 40c16 2 28 12 30 22h-30z" fill="#bfe9ff" stroke="${VK}" stroke-width="3.5" stroke-linejoin="round"/>
${driverSVG('lotta', 162, 54, 8)}
${[54, 80, 106].map(x => `<rect x="${x}" y="46" width="16" height="14" rx="4" fill="#bfe9ff" stroke="${VK}" stroke-width="2.5"/>`).join('')}
<path d="M40 86v8M150 86v8" stroke="${VK}" stroke-width="5"/><circle cx="40" cy="98" r="6" fill="#3d3348"/><circle cx="150" cy="98" r="6" fill="#3d3348"/>${decalSVG(d, 120, 72, 16)}`;
    }
  },
  libelle: {
    name: 'Libellen-Hubschrauber', rotor: [92, 24, 80],
    svg: (c, d, o = {}) => {
      const k = shade(c, -.28), l = shade(c, .45);
      return `<path d="M92 24v12" stroke="${VK}" stroke-width="6"/>
${o.noRotor ? '' : `<rect x="12" y="18" width="160" height="8" rx="4" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>`}
<path d="M70 60H14" stroke="${k}" stroke-width="9" stroke-linecap="round"/>${[22, 34, 46, 58].map(x => `<circle cx="${x}" cy="60" r="6" fill="${c}" stroke="${VK}" stroke-width="2.5"/>`).join('')}
<ellipse cx="74" cy="44" rx="22" ry="8" fill="${l}" stroke="${VK}" stroke-width="2.5" opacity=".9" transform="rotate(-15 74 44)"/>
<path d="M64 62c0-16 12-26 36-26 26 0 44 12 44 28 0 12-12 18-34 18H80c-10 0-16-6-16-20z" fill="${c}" stroke="${VK}" stroke-width="4"/>
<circle cx="118" cy="54" r="18" fill="#bfe9ff" stroke="${VK}" stroke-width="3.5"/>
${driverSVG('lotta', 120, 56, 9)}
<path d="M76 82v10M132 82v10M64 94h84" stroke="${VK}" stroke-width="5" stroke-linecap="round"/>${decalSVG(d || 'blume', 86, 66, 16)}`;
    }
  }
};
