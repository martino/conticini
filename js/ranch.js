// Il ranch: disegni dei pezzi, posto di ogni cosa e passeggiate dei cavalli.
(() => {
  const L = '#8a5a36'; // legno
  const svg = (w, h, d) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg>`;
  const ripeti = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cerchi = (lista, colore) => `<g fill="${colore}">${lista.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

  function fiore(x, y, colore) {
    return `<path d="M${x} ${y}V74" stroke="#3f8f3a" stroke-width="4"/>${cerchi([[x, y - 7, 6], [x + 7, y - 1, 6], [x + 4, y + 6, 6], [x - 4, y + 6, 6], [x - 7, y - 1, 6]], colore)}<circle cx="${x}" cy="${y}" r="5" fill="#ffe27a"/>`;
  }
  const papera = (x, y) => `<g class="papera"><path d="M${x} ${y}q4 14 22 13t20-17q-9 4-18 2-2-13-12-13-9 1-10 9l-8 3q2 4 6 3z" fill="#fff"/><path d="M${x + 2} ${y - 5}l-10 3 9 4z" fill="#ff9c2b"/><circle cx="${x + 10}" cy="${y - 8}" r="2" fill="#2b1b36"/></g>`;
  const ruota = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e0a020" stroke-width="7"/><path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * 0.7} ${y - r * 0.7}l${r * 1.4} ${r * 1.4}M${x + r * 0.7} ${y - r * 0.7}l${-r * 1.4} ${r * 1.4}" stroke="#e0a020" stroke-width="3.500"/><circle cx="${x}" cy="${y}" r="6" fill="#b87a10"/>`;

  const PEZZI = {
    recinto: svg(180, 90, `<g fill="#fffaf0" stroke="#d9c8a8" stroke-width="2">${[30, 62].map((y) => `<rect x="4" y="${y - 6}" width="172" height="12" rx="4"/>`).join('')}${[18, 82, 146].map((x) => `<path d="M${x} 88V14l9-10 9 10v74z"/>`).join('')}</g>`),
    abbeveratoio: svg(170, 80, `<path d="M28 40v38M142 40v38" stroke="#6b4326" stroke-width="12"/><path d="M6 24H164L150 64H20Z" fill="#a4693a"/><path d="M12 42H158" stroke="#8a5430" stroke-width="3"/><ellipse cx="85" cy="24" rx="79" ry="12" fill="#c08450"/><ellipse cx="85" cy="25" rx="70" ry="8" fill="#6ec9e8"/><path d="M50 24h24M88 27h16" stroke="#d6f3fb" stroke-width="3" stroke-linecap="round"/>`),
    scuderia: svg(240, 200, `<path d="M30 92V198H210V92L176 40 120 14 64 40Z" fill="#d9503f"/><path d="M50 72V198M70 46V198M170 46V198M190 72V198" stroke="#b83c2e" stroke-width="3"/><path d="M14 102L62 36 120 8 178 36 226 102" fill="none" stroke="#6d3346" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><rect x="100" y="46" width="40" height="38" rx="5" fill="#5a2430" stroke="#fff6ea" stroke-width="6"/><path d="M103 81q8-16 17-12t17 12z" fill="#f0c04e"/><rect x="76" y="106" width="88" height="92" fill="#8f2f2a" stroke="#fff6ea" stroke-width="7"/><path d="M120 106V198M79 109L117 195M117 109L79 195M123 109L161 195M161 109L123 195" stroke="#fff6ea" stroke-width="5"/>`),
    fieno: svg(180, 112, `<g fill="#f2c654" stroke="#d09a32" stroke-width="3"><rect x="4" y="58" width="84" height="50" rx="9"/><rect x="92" y="58" width="84" height="50" rx="9"/><rect x="46" y="6" width="88" height="50" rx="9"/></g><path d="M28 58v50M64 58v50M116 58v50M152 58v50M70 6v50M110 6v50" stroke="#b9772a" stroke-width="5"/><path d="M14 74h8M40 90h12M72 70h8M100 92h10M126 74h14M160 88h8M54 22h8M82 38h14M120 20h8" stroke="#fbe3a0" stroke-width="3" stroke-linecap="round"/>`),
    melo: svg(180, 200, `<path d="M76 198Q86 150 74 112H108Q98 150 108 198Z" fill="${L}"/>${cerchi([[52, 88, 40], [128, 88, 40], [90, 52, 46], [90, 100, 40]], '#4c9f45')}${cerchi([[44, 74, 22], [84, 36, 26], [124, 70, 22]], '#67ba58')}${cerchi([[40, 100, 9], [72, 70, 9], [108, 46, 9], [138, 100, 9], [100, 108, 9], [62, 30, 8]], '#e5402f')}`),
    ostacoli: svg(200, 110, `<g fill="#fff" stroke="#d8cfe0" stroke-width="2"><path d="M8 108V30h16v78zM176 108V30h16v78z"/></g><path d="M2 108h28M170 108h28" stroke="#7a4fb5" stroke-width="7" stroke-linecap="round"/>${[42, 66, 90].map((y, i) => `<path d="M14 ${y}H186" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M34 ${y}H180" stroke="${['#f4583f', '#20a6a0', '#ffb72b'][i]}" stroke-width="11" stroke-dasharray="26 26"/>`).join('')}${cerchi([[16, 26, 9], [184, 26, 9]], '#ffc93c')}`),
    laghetto: svg(260, 112, `<ellipse cx="130" cy="64" rx="126" ry="46" fill="#e2cf98"/><ellipse cx="130" cy="63" rx="114" ry="38" fill="#55b9e2"/><ellipse cx="120" cy="56" rx="84" ry="22" fill="#7ccdec"/><path d="M60 80h30M150 86h36M170 46h22" stroke="#d6f3fb" stroke-width="4" stroke-linecap="round"/>${papera(66, 52)}${papera(132, 72)}<path d="M228 72V22M238 76V36M218 74V40" stroke="#3f8f3a" stroke-width="4"/><path d="M228 34V18M238 46V32M218 50V36" stroke="#8a5a36" stroke-width="9" stroke-linecap="round"/>`),
    mulino: svg(170, 226, `<path d="M56 222L70 84H100L114 222Z" fill="#fbe6c4"/><path d="M85 84H100L114 222H92Z" fill="#ecd0a4"/><path d="M62 90Q85 48 108 90Z" fill="#c2506a"/><path d="M74 222V194a11 11 0 0 1 22 0v28z" fill="${L}"/><circle cx="85" cy="140" r="9" fill="#7ccdec" stroke="${L}" stroke-width="4"/><g transform="translate(85 84)"><g class="pale">${ripeti(4, (i) => `<g transform="rotate(${i * 90 + 20})"><path d="M0 0V-80" stroke="${L}" stroke-width="5"/><path d="M2-20H22V-78H2Z" fill="#fff" stroke="#d8c6a0" stroke-width="2.500"/><path d="M2-39H22M2-58H22" stroke="#d8c6a0" stroke-width="2.500"/></g>`)}</g><circle r="8" fill="#6b4326"/></g>`),
    giardino: svg(240, 82, `<path d="M6 74q10-26 34-16 14-18 38-6 20-16 42 0 20-16 44-2 24-12 36 8 26-8 34 16z" fill="#4c9f45"/>${[[26, 44, '#ff6f8d'], [60, 32, '#ffb72b'], [94, 42, '#8a5cc7'], [128, 30, '#f4583f'], [162, 42, '#ff8fc0'], [196, 36, '#5b7fd1'], [220, 50, '#ffb72b']].map((f) => fiore(...f)).join('')}<path d="M2 74H238" stroke="#b98a5a" stroke-width="10" stroke-linecap="round"/>`),
    casa: svg(220, 190, `${[[162, 18], [170, 8]].map(([x, y]) => `<circle class="fumo" cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}<rect x="150" y="28" width="24" height="50" fill="#b5654a"/><rect x="36" y="88" width="148" height="98" fill="#fff0d6"/><path d="M110 18L208 98H12Z" fill="#5b7fd1"/><path d="M110 18L208 98H186L110 36 34 98H12Z" fill="#46669f"/><circle cx="110" cy="72" r="12" fill="#bfe8f7" stroke="#fff" stroke-width="5"/><path d="M93 186V138a17 17 0 0 1 34 0v48z" fill="#a4572f"/><circle cx="119" cy="160" r="3" fill="#ffc93c"/>${[50, 140].map((x) => `<rect x="${x}" y="114" width="30" height="32" rx="3" fill="#bfe8f7" stroke="#a4572f" stroke-width="5"/><path d="M${x + 15} 114v32M${x} 130h30" stroke="#a4572f" stroke-width="3"/><path d="M${x - 4} 152h38" stroke="#f4583f" stroke-width="8" stroke-linecap="round"/>`).join('')}`),
    carrozza: svg(230, 170, `<path d="M10 122Q40 140 70 120H180Q206 118 222 96" fill="none" stroke="#b87a10" stroke-width="8" stroke-linecap="round"/><path d="M52 62Q52 26 116 26T180 62Q184 122 116 126 48 122 52 62Z" fill="#ee7fb0"/><path d="M52 62Q52 26 116 26T180 62Z" fill="#d95c95"/><path d="M62 30Q116 4 170 30" fill="none" stroke="#ffc93c" stroke-width="9" stroke-linecap="round"/><path d="M116 2l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1z" fill="#ffc93c"/><path d="M82 96V62a16 16 0 0 1 32 0v34zM122 96V62a16 16 0 0 1 32 0v34z" fill="#dff3fa" stroke="#ffc93c" stroke-width="5"/>${ruota(70, 134, 30)}${ruota(170, 138, 26)}`),
    arcobaleno: svg(400, 206, ['#ff6f59', '#ffb72b', '#ffe66b', '#5cc98b', '#7aa7ff', '#a884e8'].map((c, i) => `<path d="M${14 + i * 15} 206A${186 - i * 15} ${186 - i * 15} 0 0 1 ${386 - i * 15} 206" fill="none" stroke="${c}" stroke-width="15.500"/>`).join('')),
  };

  // x e y in percentuale del prato (y = dove poggia a terra), w = larghezza.
  // vx e vy valgono quando lo schermo è verticale.
  const POSTI = {
    arcobaleno: { x: 64, y: 31, w: 36, vx: 62, vy: 30 },
    mulino: { x: 9, y: 45, w: 14, vx: 12, vy: 33 },
    scuderia: { x: 29, y: 50, w: 24, vx: 25, vy: 51 },
    casa: { x: 54, y: 46, w: 20, vx: 53, vy: 36 },
    melo: { x: 73, y: 48, w: 14, vx: 86, vy: 40 },
    giardino: { x: 54, y: 52, w: 17, vx: 62, vy: 44 },
    carrozza: { x: 90, y: 53, w: 13, vx: 76, vy: 52 },
    abbeveratoio: { x: 11, y: 65, w: 12, vx: 14, vy: 68 },
    fieno: { x: 90, y: 68, w: 12, vx: 86, vy: 69 },
    ostacoli: { x: 50, y: 78, w: 14, vx: 50, vy: 79 },
    laghetto: { x: 84, y: 93, w: 23, vx: 80, vy: 93 },
    biscotto: { x: 36, y: 87 }, nuvola: { x: 62, y: 67 }, carbone: { x: 22, y: 77 },
    macchia: { x: 56, y: 95 }, miele: { x: 76, y: 77 }, cannella: { x: 13, y: 94 },
    perla: { x: 34, y: 67 }, zigzag: { x: 60, y: 86 }, menta: { x: 33, y: 96 },
    luna: { x: 48, y: 68 }, vento: { x: 12, y: 85 }, aurora: { x: 74, y: 70 },
  };
  const LARGHEZZA_CAVALLO = 11;
  const RECINTO = { dietro: 58, davanti: 100 };
  const RAGGIO = 7; // quanto si allontana un cavallo dal suo posto

  const disegno = (t) => PEZZI[t.id] ?? globalThis.Disegni.cavallo(t.id);

  function posto(t, verticale) {
    if (t.id === 'recinto') return { x: 50, y: RECINTO.dietro };
    const p = POSTI[t.id];
    return { x: (verticale && p.vx) || p.x, y: (verticale && p.vy) || p.y, w: p.w ?? LARGHEZZA_CAVALLO };
  }

  function scena(traguardi, nuovi) {
    const verticale = innerHeight > innerWidth;
    const cose = traguardi.map((t) => {
      const nuovo = nuovi.includes(t.id) ? 'nuovo' : '';
      const { x, y, w } = posto(t, verticale);
      if (t.id === 'recinto') {
        return Object.values(RECINTO).map((r) => `<div class="steccato ${nuovo}" style="--y:${r}"></div>`).join('');
      }
      const stile = `style="--x:${x};--y:${y};--w:${w}"`;
      const nome = `<span class="targhetta">${t.nome}</span>`;
      return t.razza
        ? `<button class="cosa abitante ${nuovo}" ${stile} data-cavallo="${t.id}" aria-label="${t.nome}, ${t.razza}">${nome}<div class="verso">${disegno(t)}</div></button>`
        : `<div class="cosa ${nuovo}" ${stile}>${nome}${disegno(t)}</div>`;
    });
    return `<svg class="terra" viewBox="0 0 1000 780" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#a9dc8a" d="M0 60Q180-10 400 50T780 30 1000 60V780H0Z"/><path fill="#8fd070" d="M0 130Q300 70 560 125T1000 110V780H0Z"/>
      <path fill="#7cc45e" d="M0 440Q400 400 1000 440V780H0Z"/></svg>${cose.join('')}`;
  }

  // Ogni cavallo, a turno, fa due passi, bruca o si riposa.
  function passeggia(elementi) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const cavalli = [...elementi].map((el) => {
      const x = Number(el.style.getPropertyValue('--x'));
      return { el, casa: x, x, fino: Date.now() + Math.random() * 3000 };
    });
    return setInterval(() => {
      for (const c of cavalli) {
        if (Date.now() < c.fino) continue;
        const camminava = c.el.classList.contains('cammina');
        c.el.classList.remove('cammina', 'bruca');
        const caso = Math.random();
        let durata = 1.5 + Math.random() * 3;
        if (!camminava && caso < 0.6) {
          const meta = Math.min(93, Math.max(7, c.casa + (Math.random() * 2 - 1) * RAGGIO));
          durata = Math.max(0.6, Math.abs(meta - c.x) * 0.4);
          c.el.classList.toggle('sinistra', meta < c.x);
          c.el.classList.add('cammina');
          c.el.style.setProperty('--t', `${durata}s`);
          c.el.style.setProperty('--x', meta);
          c.x = meta;
        } else if (caso < 0.85) {
          c.el.classList.add('bruca');
        }
        c.fino = Date.now() + durata * 1000;
      }
    }, 200);
  }

  globalThis.Ranch = { disegno, posto, scena, passeggia };
})();
