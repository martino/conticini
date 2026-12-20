// Punteggi e progressi, salvati sul dispositivo.
(() => {
  const CHIAVE = 'conticini.v1';
  const vuoto = () => ({ partite: [], errori: {}, ripasso: {}, audio: true, inCorso: null, ranchDa: 0 });

  globalThis.Archivio = class Archivio {
    constructor(memoria, config) {
      this.memoria = memoria;
      this.config = config;
      this.persistente = true;
      this.dati = vuoto();
      try {
        const letti = JSON.parse(memoria.getItem(CHIAVE));
        if (letti && Array.isArray(letti.partite)) {
          this.dati = { ...vuoto(), ...letti };
          // Salvataggi nati prima del ripasso: si parte dagli errori già fatti.
          if (!letti.ripasso) this.dati.ripasso = this.#dagliErrori();
          // Nati prima del ranch: i cavalli restano, i pezzi si guadagnano da qui in poi.
          if (letti.ranchDa === undefined) {
            this.dati.ranchDa = this.totaleSalvati;
            this.#scrivi();
          }
        }
      } catch { /* dati illeggibili: si riparte da zero */ }
      // Una partita rimasta in corso vuol dire che la pagina è stata chiusa.
      if (this.dati.inCorso) this.registra({ ...this.dati.inCorso, esito: 'interrotta' });
    }

    #dagliErrori() {
      const { pesoErrore, pesoMassimo } = this.config.ripasso;
      return Object.fromEntries(Object.entries(this.dati.errori)
        .map(([testo, n]) => [testo, Math.min(pesoMassimo, n * pesoErrore)]));
    }

    #scrivi() {
      try {
        this.memoria.setItem(CHIAVE, JSON.stringify(this.dati));
        this.persistente = true;
      } catch { this.persistente = false; }
    }

    get partite() { return this.dati.partite; }
    get totaleSalvati() { return this.partite.reduce((t, p) => t + p.salvati, 0); }
    get ripasso() { return this.dati.ripasso; }
    get audio() { return this.dati.audio; }
    set audio(v) { this.dati.audio = v; this.#scrivi(); }

    record(livello) {
      return Math.max(0, ...this.partite.filter((p) => p.livello === livello).map((p) => p.punti));
    }

    sbloccato(livello) {
      const i = this.config.livelli.findIndex((l) => l.id === livello);
      if (i === 0) return true;
      const precedente = this.config.livelli[i - 1].id;
      return this.partite.some((p) => p.livello === precedente && p.esito === 'vinta');
    }

    // Le quote di questa giocatrice, in ordine: i pezzi di ranch (senza razza)
    // si contano dai cavalli salvati dopo `ranchDa`.
    get traguardi() {
      return this.config.traguardi
        .map((t) => (t.razza ? t : { ...t, servono: t.servono + this.dati.ranchDa }))
        .sort((a, b) => a.servono - b.servono);
    }

    raggiunti() { return this.traguardi.filter((t) => t.servono <= this.totaleSalvati); }
    get prossimo() { return this.traguardi.find((t) => t.servono > this.totaleSalvati); }

    salvaInCorso({ livello, punti, salvati, errori, ripasso }) {
      this.dati.inCorso = { livello, punti, salvati, errori, ripasso };
      this.#scrivi();
    }

    registra({ livello, punti, salvati, esito, errori, ripasso }) {
      const prima = this.totaleSalvati;
      const record = punti > this.record(livello);
      this.partite.push({ data: new Date().toISOString(), livello, punti, salvati, esito });
      for (const [testo, n] of Object.entries(errori)) {
        this.dati.errori[testo] = (this.dati.errori[testo] ?? 0) + n;
      }
      if (ripasso) this.dati.ripasso = ripasso;
      this.dati.inCorso = null;
      this.#scrivi();
      return { record, nuovi: this.raggiunti().filter((t) => t.servono > prima) };
    }

    daRipassare(quante) {
      return Object.entries(this.dati.errori).sort((a, b) => b[1] - a[1]).slice(0, quante);
    }
  };
})();
