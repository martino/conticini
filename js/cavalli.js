// Disegni in SVG: cavalli, paracadute e icone.
(() => {
  // m = mantello, s = ombra, c = criniera, n = muso, z = zoccoli
  const MANTELLI = {
    biscotto: { m: '#b8733d', s: '#965a2c', c: '#3d2418', n: '#d9a06c', z: '#3d2418', calze: true },
    nuvola: { m: '#fffaf2', s: '#e2d8d2', c: '#cdbfd6', n: '#fbd9cf', z: '#9a8a98' },
    carbone: { m: '#4a4458', s: '#353042', c: '#1f1b2a', n: '#746c86', z: '#1f1b2a', stella: true },
    macchia: { m: '#fff4e4', s: '#e5d3bd', c: '#7a4526', n: '#f6cdb8', z: '#5a3a2a', macchie: '#a65f34' },
    miele: { m: '#f2bd58', s: '#d69c38', c: '#fff6dc', n: '#fbdc9b', z: '#8a6230', calze: true },
    cannella: { m: '#d4693a', s: '#b25026', c: '#f0975a', n: '#eda47c', z: '#6b3018', stella: true },
    perla: { m: '#b9bfcf', s: '#979eb2', c: '#6d7389', n: '#dde0ea', z: '#555a6e', pois: '#dfe3ee' },
    zigzag: { m: '#ffffff', s: '#dcdce2', c: '#2c2838', n: '#5a5468', z: '#2c2838', strisce: '#2c2838' },
    menta: { m: '#a5e6cf', s: '#7accb2', c: '#ff86b0', n: '#d3f6e9', z: '#e0608f', pois: '#ffffff' },
    luna: { m: '#f6ecff', s: '#d9c6ee', c: '#a678e2', n: '#ffd7ea', z: '#a678e2', corno: true },
    vento: { m: '#e3f4ff', s: '#b9d9ee', c: '#4c9fe0', n: '#ffe0d4', z: '#4c86c0', ali: '#ffffff' },
    aurora: { m: '#ffe3ef', s: '#f6bdd5', c: '#ff7aa8', c2: '#ffc93c', n: '#fff1dc', z: '#ffb52e', corno: true, ali: '#fff6cf' },
  };

  function zampa(x, col, zoc, calza, classe) {
    return `<g class="zampa ${classe}"><path d="M${x} 84h15v30a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3z" fill="${col}"/>
      ${calza ? `<path d="M${x} 102h15v9h-15z" fill="#fff6ea"/>` : ''}
      <path d="M${x} 110h15v7a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4z" fill="${zoc}"/></g>`;
  }

  function cavallo(id) {
    const k = MANTELLI[id];
    const c2 = k.c2 ?? k.c;
    return `<svg class="cavallo" viewBox="0 0 150 126" aria-hidden="true">
      <g class="coda"><path d="M28 66C8 60 2 78 8 96c2 8-2 12-5 14 12 2 20-6 19-18-1-10 2-14 10-14z" fill="${k.c}"/>
      <path d="M27 68C14 66 10 80 14 94c1 5 0 9-2 12 8-2 11-8 10-16-1-9 2-12 9-14z" fill="${c2}"/></g>
      ${zampa(44, k.s, k.z, false, 'a')}${zampa(86, k.s, k.z, false, 'b')}
      <path d="M22 74C22 54 40 50 60 53C72 55 78 46 82 32L110 50C108 62 108 70 106 80C102 98 84 101 62 101C38 101 22 94 22 74Z" fill="${k.m}"/>
      ${k.macchie ? `<g fill="${k.macchie}"><path d="M30 62c8-8 22-8 24 2s-8 18-18 16-12-12-6-18z"/><path d="M66 84c8-6 20-2 20 6s-8 9-16 9-12-9-4-15z"/><path d="M84 46c6-2 12 2 12 10s-8 12-12 8-6-16 0-18z"/></g>` : ''}
      ${k.strisce ? `<g stroke="${k.strisce}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M36 58q-4 12 2 24M50 55q-4 16 2 34M65 56q-2 16 3 36M80 58q0 14 4 28M86 46q8 6 12 14"/></g>` : ''}
      ${k.pois ? `<g fill="${k.pois}" opacity=".8"><circle cx="36" cy="68" r="4"/><circle cx="48" cy="61" r="3"/><circle cx="50" cy="77" r="4.500"/><circle cx="36" cy="83" r="3"/><circle cx="64" cy="67" r="3.500"/><circle cx="66" cy="86" r="3"/></g>` : ''}
      ${zampa(30, k.m, k.z, k.calze, 'b')}${zampa(76, k.m, k.z, k.calze, 'a')}
      ${k.ali ? `<g class="ala"><path d="M66 74C50 66 36 48 34 24C46 30 50 32 55 40C56 32 56 28 60 22C68 32 74 42 76 52C80 64 76 76 66 74Z" fill="${k.ali}" stroke="${k.s}" stroke-width="2.500" stroke-linejoin="round"/><path d="M48 44q6 12 16 18M60 40q4 10 10 16" stroke="${k.s}" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>` : ''}
      <g class="testa">
        <path d="M84 20L82 4Q94 6 97 18Z" fill="${k.s}"/>
        <path d="M78 34C78 18 92 12 106 15C118 18 122 28 130 34C142 40 145 50 138 57C131 63 118 61 108 59C92 58 78 52 78 34Z" fill="${k.m}"/>
        <path d="M120 35C128 32 136 37 141 43C145 51 141 58 134 60C124 62 115 59 114 50C113 43 115 37 120 35Z" fill="${k.n}"/>
        ${k.strisce ? `<path d="M100 16q2 6 0 10M110 18q1 5-1 8" stroke="${k.strisce}" stroke-width="4" stroke-linecap="round"/>` : ''}
        ${k.stella ? '<path d="M114 20l2.500 5 5 .5-4 3.500 1 5-4.500-2.500z" fill="#fff6ea"/>' : ''}
        <path d="M94 18L96 2Q107 7 107 19Z" fill="${k.m}"/><path d="M98 15L99 8Q103 11 103 17Z" fill="${k.n}"/>
        ${k.corno ? '<path d="M107 17L121-6L116 20Z" fill="#ffc93c" stroke="#e39a12" stroke-width="1.500" stroke-linejoin="round"/><path d="M111 12l6 2M114 6l4 2" stroke="#e39a12" stroke-width="2"/>' : ''}
        <path d="M100 13C88 6 74 12 72 26C62 30 62 42 66 48C58 54 62 66 70 68C80 66 80 56 78 50C88 46 86 38 85 33C94 32 92 24 92 20C98 24 106 22 108 17Z" fill="${k.c}"/>
        ${k.c2 ? `<path d="M82 14C76 18 76 24 78 30C70 34 70 42 72 48C68 54 68 60 70 66C78 62 78 56 76 50C84 46 82 38 82 32C88 28 86 20 88 16Z" fill="${c2}"/>` : ''}
        <g class="occhi-felici"><ellipse cx="107" cy="35" rx="5" ry="6.500" fill="#2b1b36"/><circle cx="109" cy="32.500" r="2" fill="#fff"/><path d="M102.500 37q-3 .5-5-1.500M102.500 32.500q-3-.5-4.500-3" stroke="#2b1b36" stroke-width="2" stroke-linecap="round"/>
          <path d="M122 54q6 3 11-1" stroke="#2b1b36" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>
        <g class="occhi-buffi"><circle cx="106" cy="35" r="8" fill="#fff" stroke="#2b1b36" stroke-width="2"/><circle cx="109" cy="38" r="3" fill="#2b1b36"/>
          <path d="M119 53q4-4 8 0t8-1" stroke="#2b1b36" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M124 54q0 12 6 11t4-12z" fill="#ff6f8d"/></g>
        <circle cx="134" cy="44" r="1.800" fill="#2b1b36" opacity=".6"/><ellipse cx="104" cy="48" rx="5" ry="3" fill="#ff7c8a" opacity=".35"/>
      </g>
      <g class="fango" fill="#7a5230"><path d="M26 82q8-8 14 0t16-2 18 4 16-2q10 0 12 4-4 14-18 14H52q-24 0-26-18z"/><circle cx="92" cy="50" r="5"/><circle cx="116" cy="26" r="4"/><circle cx="52" cy="62" r="5"/><circle cx="66" cy="58" r="3"/></g>
    </svg>`;
  }

  const TELI = [['#ff6f59', '#ffd9c9'], ['#8a5cc7', '#e9dbff'], ['#ffb72b', '#fff0c4'], ['#20a6a0', '#cff5ee'], ['#ee5a95', '#ffdbe9']];
  function paracadute(i) {
    const [a, b] = TELI[i % TELI.length];
    return `<svg class="telo" viewBox="0 0 200 150" aria-hidden="true">
      <g stroke="#6a4a7a" stroke-width="2" fill="none"><path d="M10 88L100 148L190 88M68 88L100 148L132 88"/></g>
      <path d="M6 90C6 32 48 4 100 4S194 32 194 90Q178 78 163 90Q147 78 131 90Q115 78 100 90Q84 78 69 90Q53 78 37 90Q22 78 6 90Z" fill="${a}"/>
      <path d="M37 90C37 40 62 10 100 4C82 14 69 44 69 90Q53 78 37 90ZM131 90C131 44 118 14 100 4C138 10 163 40 163 90Q147 78 131 90Z" fill="${b}"/>
    </svg>`;
  }

  const icona = (d, vb = 24) => `<svg class="icona" viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${d}</svg>`;
  const ICONE = {
    cuore: icona('<path fill="currentColor" d="M12 21C5 15.500 2 12 2 8a5.200 5.200 0 0 1 10-2.200A5.200 5.200 0 0 1 22 8c0 4-3 7.500-10 13z"/>'),
    pausa: icona('<path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/>'),
    audio: icona('<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9z"/><path d="M15.500 8.500a5 5 0 0 1 0 7M18 5.500a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'),
    muto: icona('<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    lucchetto: icona('<rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.500" fill="none"/>'),
    indietro: icona('<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    cancella: icona('<path d="M8 5h13v14H8l-6-7z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M11.500 9.500l5 5M16.500 9.500l-5 5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'),
    ok: icona('<path d="M4 13l5 5L20 6" stroke="currentColor" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  };

  globalThis.Disegni = { cavallo, paracadute, ICONE };
})();
