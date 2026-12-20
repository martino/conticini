// Effetti sonori generati al volo: nessun file audio da scaricare.
(() => {
  let ctx = null;
  let attivo = true;

  function nota(freq, quando, durata, { tipo = 'triangle', volume = 0.16, fino } = {}) {
    const t = ctx.currentTime + quando;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t);
    if (fino) osc.frequency.exponentialRampToValueAtTime(fino, t + durata);
    vol.gain.setValueAtTime(volume, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + durata);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + durata);
  }
  const galoppo = (da) => [0, 0.09, 0.18, 0.36, 0.45, 0.54].forEach((t) => nota(190, da + t, 0.05, { tipo: 'square', volume: 0.05, fino: 90 }));

  const EFFETTI = {
    tasto: () => nota(520, 0, 0.05, { volume: 0.05 }),
    // La melodia sale di tono con la serie.
    salvato: (serie = 1) => {
      const base = 523 * 2 ** (Math.min(serie - 1, 12) / 12);
      [1, 1.26, 1.5].forEach((r, i) => nota(base * r, i * 0.07, 0.18));
      galoppo(0.2);
    },
    sbagliato: () => nota(200, 0, 0.18, { fino: 130 }),
    caduto: () => { nota(600, 0, 0.35, { fino: 110 }); nota(90, 0.33, 0.2, { tipo: 'sawtooth', volume: 0.1, fino: 45 }); },
    scatto: () => [660, 880, 1100].forEach((f, i) => nota(f, i * 0.08, 0.12, { volume: 0.1 })),
    vinta: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * 0.13, 0.3)),
    persa: () => [440, 392, 349, 330].forEach((f, i) => nota(f, i * 0.2, 0.3, { volume: 0.1 })),
  };

  globalThis.Suoni = {
    imposta(v) { attivo = v; },
    suona(nome, arg) {
      if (!attivo) return;
      try {
        ctx ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        EFFETTI[nome](arg);
      } catch { /* senza audio si gioca lo stesso */ }
    },
  };
})();
