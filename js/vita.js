// La vita nel ranch: i cavalli passeggiano e, toccando un oggetto, uno va a usarlo.
(() => {
  const { RECINTO, LARGHEZZA_CAVALLO } = globalThis.Ranch;
  const RAGGIO = 7; // quanto si allontana un cavallo dal suo posto
  const SOGLIA = 5; // quanto prima e dopo il recinto si raddrizza per passare

  // Si va a turno: risponde il cavallo libero fermo da più tempo, a parità il più vicino.
  function scegli(cavalli, meta) {
    const distanza = (c) => Math.hypot(c.x - meta.x, c.y - meta.y);
    return cavalli.filter((c) => !c.occupato).sort((a, b) => a.turno - b.turno || distanza(a) - distanza(b))[0];
  }

  // I turni valgono anche uscendo dal ranch e rientrando, finché il gioco è aperto.
  const turni = new Map();
  let ultimoTurno = 0;

  // La strada da un punto all'altro, passando dall'apertura del recinto se serve.
  function tappe(da, a, conRecinto) {
    const dentro = da.y > RECINTO.dietro;
    if (!conRecinto || dentro === a.y > RECINTO.dietro) return [a];
    const lato = dentro ? SOGLIA : -SOGLIA;
    return [{ x: RECINTO.x, y: RECINTO.dietro + lato }, { x: RECINTO.x, y: RECINTO.dietro - lato }, a];
  }

  const disegno = (w, h, d) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${d}</svg>`;
  const EFFETTI = {
    cuore: [2.4, disegno(24, 24, '<path fill="#f4436c" d="M12 21C5 15.500 2 12 2 8a5.200 5.200 0 0 1 10-2.200A5.200 5.200 0 0 1 22 8c0 4-3 7.500-10 13z"/>')],
    goccia: [1.3, disegno(20, 26, '<path fill="#4db4e6" d="M10 0q10 14 10 17a10 9 0 0 1-20 0Q0 14 10 0z"/><path d="M5 17q1 4 4 5" stroke="#d6f3fb" stroke-width="2.500" fill="none" stroke-linecap="round"/>')],
    paglia: [1.8, disegno(30, 10, '<path d="M2 8L28 2" stroke="#f2c654" stroke-width="4" stroke-linecap="round"/>')],
    petalo: [1.5, disegno(20, 20, '<path d="M2 18Q2 2 18 2 18 18 2 18z" fill="#ff8fc0"/>')],
    stella: [2, disegno(24, 24, '<path fill="#ffd03a" stroke="#e39a12" d="M12 1l3 7.500 8 .5-6.200 5 2.200 8-7-4.500L5 22l2.200-8L1 9l8-.5z"/>')],
    soffio: [2.2, disegno(30, 16, '<path d="M2 5h16q6 0 5-3M2 11h22q5 1 3 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>')],
    zeta: [2.2, disegno(24, 24, '<path d="M5 4h14L5 20h14" stroke="#3a2350" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')],
    mela: [1.6, disegno(24, 26, '<circle cx="12" cy="15" r="10" fill="#e5402f"/><path d="M12 7q0-4 3-6" stroke="#6b4326" stroke-width="3" fill="none"/><circle cx="8" cy="12" r="2.500" fill="#ff9d8e"/>')],
  };

  // Cosa fa il cavallo con ogni oggetto. Le distanze si misurano dalla base
  // dell'oggetto, in centesimi di prato: il cavallo è largo 11; dy in su è negativo.
  const SCENETTE = {
    async recinto(s) {
      const x = s.tocco;
      await s.vai({ x, y: RECINTO.dietro + SOGLIA + 1 });
      await s.balzo({ x, y: RECINTO.dietro - SOGLIA }, 9);
      await s.contento();
    },
    async abbeveratoio(s) {
      await s.vicino(9.5, 0.6);
      s.suona('sorso');
      s.effetti('goccia', { dx: 4.5, dy: -4.5 }, 6);
      await s.posa('beve', 2200);
      await s.contento();
    },
    async scuderia(s) {
      await s.vicino(0, 0.5);
      s.oggetto('aperta', true);
      await s.pausa(500);
      s.cavallo('dentro', true);
      await s.pausa(500);
      s.oggetto('aperta', false);
      s.suona('ninna');
      s.effetti('zeta', { dx: 1, dy: -14 }, 4, { verso: [3, -6], ogni: 0.55, durata: 1.8 });
      await s.pausa(3000);
      s.oggetto('aperta', true);
      await s.pausa(400);
      s.cavallo('dentro', false);
      await s.contento();
      s.oggetto('aperta', false);
    },
    async fieno(s) {
      await s.vicino(-9.5, 0.6);
      s.suona('gnam');
      s.effetti('paglia', { dx: -5, dy: -3.5 }, 7);
      await s.posa('bruca', 2200);
      await s.contento();
    },
    async melo(s) {
      await s.vicino(-8, 2);
      const mela = s.effetti('mela', { dx: -3.6, dy: 1 }, 1)[0];
      s.suona('salto');
      await s.pausa(800);
      s.cavallo('bruca', true);
      await s.pausa(700);
      mela?.remove();
      s.suona('gnam');
      await s.pausa(900);
      s.cavallo('bruca', false);
      await s.contento();
    },
    async ostacoli(s) {
      await s.vicino(-14, 1);
      s.guarda(1);
      await s.pausa(250);
      await s.balzo(s.punto(14, 1), 9);
      s.effetti('stella', { dx: 14, dy: -9 }, 5);
      await s.contento();
    },
    async laghetto(s) {
      await s.vicino(-15, -3);
      await s.balzo(s.punto(-1, -2), 5);
      s.suona('tuffo');
      s.effetti('goccia', { dx: -1, dy: -4 }, 12, { largo: 9 });
      s.cavallo('bagno', true);
      for (let i = 0; i < 2; i++) {
        await s.pausa(1100);
        s.suona('tuffo');
        s.effetti('goccia', { dx: -1, dy: -5 }, 6, { largo: 9 });
      }
      await s.pausa(700);
      s.cavallo('bagno', false);
      await s.balzo(s.punto(-15, -3), 5);
      await s.contento();
    },
    async mulino(s) {
      // In orizzontale sta davanti alla scuderia, in verticale sopra il tetto.
      await (s.verticale ? s.vicino(9, -1) : s.vicino(8, 4));
      s.suona('vento');
      s.effetti('soffio', { dx: 5, dy: -5 }, 6, { verso: [-5, -8], ogni: 0.2 });
      s.pale(14);
      await s.posa('beve', 900);
      await s.contento();
      await s.pausa(900);
      s.pale(1);
    },
    async giardino(s) {
      await s.vicino(-12, 1);
      s.effetti('petalo', { dx: -6, dy: -4 }, 9, { verso: [4, -8], largo: 8 });
      await s.posa('beve', 1800);
      await s.contento();
    },
    async casa(s) {
      await s.vicino(12, 3);
      s.suona('campanella');
      await s.pausa(500);
      s.oggetto('accesa', true);
      s.effetti('cuore', { dx: 4.5, dy: -15 }, 5, { verso: [2, -7], ogni: 0.3 });
      await s.contento();
      await s.pausa(1600);
      s.oggetto('accesa', false);
    },
    // Il giro in carrozza: esce a sinistra e rientra da destra.
    async carrozza(s) {
      await s.vicino(-11.5, 0);
      s.guarda(-1);
      s.suona('campanella');
      await s.pausa(400);
      s.oggetto('viaggia', true);
      await s.traina();
      s.oggetto('viaggia', false);
      await s.contento();
    },
    async arcobaleno(s) {
      await s.vicino(-14, 0.8); // un soffio più avanti, per corrergli sopra e non dietro
      s.suona('magia');
      await s.arco(14);
      await s.contento();
    },
  };

  function anima(prato) {
    const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const occupati = new Set();
    let vivo = true;
    // Uscendo dal ranch le scenette in corso restano a metà, senza altri effetti.
    const pausa = (ms) => new Promise((ok) => { setTimeout(() => vivo && ok(), ms); });
    const numero = (el, nome) => Number(el.style.getPropertyValue(nome));

    const cavalli = [...prato.querySelectorAll('[data-cavallo]')].map((el) => {
      const casa = { x: numero(el, '--x'), y: numero(el, '--y') };
      return { el, casa, ...casa, turno: turni.get(el.dataset.cavallo) ?? 0, fino: Date.now() + Math.random() * 3000 };
    });

    function sposta(el, { x, y }, secondi) {
      el.style.setProperty('--t', `${calma ? 0 : secondi}s`);
      el.style.setProperty('--x', x);
      el.style.setProperty('--y', y);
      el.style.setProperty('--z', Math.round(y));
    }
    const gira = (c, verso) => c.el.classList.toggle('sinistra', verso < 0);

    // L'unità dei disegni (centesimi di prato) cambia con la forma dello schermo.
    function unita() {
      const u = prato.querySelector('.cosa').offsetWidth / numero(prato.querySelector('.cosa'), '--w');
      return { x: (u / prato.clientWidth) * 100, y: (u / prato.clientHeight) * 100 };
    }

    async function cammina(c, meta) {
      for (const t of tappe(c, meta, Boolean(prato.querySelector('.aperto')))) {
        const distanza = Math.hypot(t.x - c.x, t.y - c.y);
        if (distanza < 0.5) continue;
        const secondi = Math.max(0.25, distanza * 0.045);
        if (Math.abs(t.x - c.x) > 0.5) gira(c, t.x - c.x);
        c.el.classList.add('trotta');
        sposta(c.el, t, secondi);
        Object.assign(c, { x: t.x, y: t.y });
        await pausa(calma ? 300 : secondi * 1000);
      }
      c.el.classList.remove('trotta');
    }

    function effetti(tipo, { x, y }, quanti, { verso = [0, -6], largo = 4, ogni = 0.07, durata = 1.4 } = {}) {
      if (calma) return [];
      const [w, html] = EFFETTI[tipo];
      const u = unita();
      return Array.from({ length: quanti }, (_, i) => {
        const el = document.createElement('i');
        const caso = quanti > 1 ? Math.random() - 0.5 : 0;
        el.className = `effetto ${tipo}`;
        el.innerHTML = html;
        const stile = { x: x + caso * largo * u.x, y, w, dx: verso[0] + caso * 8, dy: verso[1] * (0.7 + Math.random() * 0.5), giro: `${caso * 160}deg`, ritardo: `${i * ogni}s`, durata: `${durata}s` };
        for (const [nome, v] of Object.entries(stile)) el.style.setProperty(`--${nome}`, v);
        if (tipo === 'zeta') el.style.setProperty('--giro', '0deg');
        prato.append(el);
        setTimeout(() => el.remove(), tipo === 'mela' ? 3000 : (i * ogni + durata) * 1000 + 100);
        return el;
      });
    }

    // Gli strumenti con cui sono scritte le scenette.
    function scena(c, el, tocco) {
      const u = unita();
      const base = { x: numero(el, '--x'), y: numero(el, '--y') };
      const punto = (dx, dy) => ({ x: base.x + dx * u.x, y: base.y + dy * u.y });
      const s = {
        tocco, pausa, punto, verticale: innerHeight > innerWidth,
        suona: (nome) => globalThis.Suoni.suona(nome),
        oggetto: (classe, si) => el.classList.toggle(classe, si),
        cavallo: (classe, si) => c.el.classList.toggle(classe, si),
        guarda: (verso) => gira(c, verso),
        effetti: (tipo, { dx, dy }, quanti, opzioni) => effetti(tipo, punto(dx, dy), quanti, opzioni),
        async vai(meta) {
          s.suona('passi');
          await cammina(c, meta);
        },
        // Si mette accanto all'oggetto e lo guarda.
        async vicino(dx, dy) {
          await s.vai(punto(dx, dy));
          if (dx) gira(c, -dx);
        },
        async posa(classe, ms) {
          s.cavallo(classe, true);
          await pausa(ms);
          s.cavallo(classe, false);
          await pausa(300);
        },
        async balzo(meta, altezza) {
          const durata = 850;
          s.suona('salto');
          if (Math.abs(meta.x - c.x) > 0.5) gira(c, meta.x - c.x);
          sposta(c.el, meta, durata / 1000);
          Object.assign(c, meta);
          if (!calma) {
            const su = -altezza / (LARGHEZZA_CAVALLO * 0.84) * 100; // in percentuale del cavallo
            c.el.querySelector('.verso svg').animate([
              { transform: 'none', easing: 'ease-out' },
              { transform: `translateY(${su * 0.8}%) rotate(-14deg)`, offset: 0.3, easing: 'ease-out' },
              { transform: `translateY(${su}%)`, offset: 0.5, easing: 'ease-in' },
              { transform: `translateY(${su * 0.8}%) rotate(12deg)`, offset: 0.7, easing: 'ease-in' },
              { transform: 'none' },
            ], durata);
          }
          await pausa(durata);
        },
        async contento() {
          effetti('cuore', { x: c.x, y: c.y - 9 * u.y }, 3, { ogni: 0.15 });
          s.suona('scatto');
          await pausa(1200);
        },
        pale(velocita) {
          el.querySelector('.pale').getAnimations().forEach((a) => a.updatePlaybackRate(velocita));
        },
        async traina() {
          if (calma) return pausa(1500);
          const distacco = c.x - base.x;
          const muovi = async (x, secondi) => {
            sposta(el, { x, y: base.y }, secondi);
            sposta(c.el, { x: x + distacco, y: c.y }, secondi);
            await pausa(secondi * 1000);
          };
          const passi = setInterval(() => (vivo ? s.suona('passi') : clearInterval(passi)), 700);
          s.cavallo('trotta', true);
          await muovi(-12, (base.x + 12) * 0.04);
          await muovi(112 - distacco, 0.05);
          await muovi(base.x, (112 - distacco - base.x) * 0.04);
          clearInterval(passi);
          s.cavallo('trotta', false);
        },
        async arco(raggio) {
          if (calma) return pausa(1500);
          const durata = 3200;
          const passi = Array.from({ length: 17 }, (_, i) => {
            const angolo = Math.PI * (1 - i / 16);
            const p = punto(raggio * Math.cos(angolo), -raggio * Math.sin(angolo));
            return { left: `${p.x}%`, top: `${p.y}%`, rotate: `${-Math.cos(angolo) * 60}deg` };
          });
          gira(c, 1);
          c.el.style.setProperty('--s', 0.6);
          c.el.style.transformOrigin = '50% 100%';
          s.cavallo('trotta', true);
          const corsa = c.el.animate(passi, { duration: durata, fill: 'forwards' });
          for (let i = 0; i < 8; i++) {
            await pausa(durata / 8);
            const angolo = Math.PI * (1 - (i + 1) / 8);
            s.effetti('stella', { dx: raggio * Math.cos(angolo), dy: -raggio * Math.sin(angolo) }, 2, { verso: [0, 5] });
          }
          const arrivo = punto(raggio, 0.8);
          sposta(c.el, arrivo, 0);
          Object.assign(c, arrivo);
          corsa.cancel();
          c.el.style.removeProperty('--s');
          s.cavallo('trotta', false);
        },
      };
      return s;
    }

    async function chiama(el, clientX) {
      const id = el.dataset.oggetto;
      el.classList.remove('toccato');
      void el.offsetWidth; // fa ripartire l'animazione
      el.classList.add('toccato');
      globalThis.Suoni.suona('tasto');
      if (occupati.has(id)) return;
      const r = prato.getBoundingClientRect();
      // Da tastiera non c'è un punto toccato: si salta in mezzo al lato destro.
      const x = clientX ? Math.min(92, Math.max(8, ((clientX - r.left) / r.width) * 100)) : 72;
      const c = scegli(cavalli, { x: id === 'recinto' ? x : numero(el, '--x'), y: numero(el, '--y') });
      if (!c) return;
      occupati.add(id);
      c.occupato = true;
      c.turno = ++ultimoTurno;
      turni.set(c.el.dataset.cavallo, c.turno);
      c.el.classList.remove('cammina', 'bruca');
      await SCENETTE[id](scena(c, el, x));
      occupati.delete(id);
      await cammina(c, c.casa);
      c.fino = Date.now() + 1500;
      c.occupato = false;
    }

    // Ogni cavallo libero, a turno, fa due passi, bruca o si riposa.
    const passeggiata = calma ? null : setInterval(() => {
      for (const c of cavalli) {
        if (c.occupato || Date.now() < c.fino) continue;
        const camminava = c.el.classList.contains('cammina');
        c.el.classList.remove('cammina', 'bruca');
        const caso = Math.random();
        let durata = 1.5 + Math.random() * 3;
        if (!camminava && caso < 0.6) {
          const x = Math.min(93, Math.max(7, c.casa.x + (Math.random() * 2 - 1) * RAGGIO));
          durata = Math.max(0.6, Math.abs(x - c.x) * 0.4);
          gira(c, x - c.x);
          c.el.classList.add('cammina');
          sposta(c.el, { x, y: c.casa.y }, durata);
          c.x = x;
        } else if (caso < 0.85) {
          c.el.classList.add('bruca');
        }
        c.fino = Date.now() + durata * 1000;
      }
    }, 200);

    return { chiama, ferma() { vivo = false; clearInterval(passeggiata); } };
  }

  globalThis.Vita = { SCENETTE, scegli, tappe, anima };
})();
