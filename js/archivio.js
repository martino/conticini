// Punteggi e progressi, salvati sul dispositivo.
(() => {
  const CHIAVE = 'conticini.v1';
  const vuoto = () => ({ partite: [], errori: {}, audio: true, inCorso: null });

  globalThis.Archivio = class Archivio {
    constructor(memoria, config) {
      this.memoria = memoria;
      this.config = config;
      this.persistente = true;
      this.dati = vuoto();
      try {
        const letti = JSON.parse(memoria.getItem(CHIAVE));
        if (letti && Array.isArray(letti.partite)) this.dati = { ...vuoto(), ...letti };
      } catch { /* dati illeggibili: si riparte da zero */ }
      // Una partita rimasta in corso vuol dire che la pagina è stata chiusa.
      if (this.dati.inCorso) this.registra({ ...this.dati.inCorso, esito: 'interrotta' });
    }

    #scrivi() {
      try {
        this.memoria.setItem(CHIAVE, JSON.stringify(this.dati));
        this.persistente = true;
      } catch { this.persistente = false; }
    }

    get partite() { return this.dati.partite; }
    get totaleSalvati() { return this.partite.reduce((t, p) => t + p.salvati, 0); }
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

    cavalliSbloccati() {
      return this.config.scuderia.filter((c) => c.servono <= this.totaleSalvati);
    }

    salvaInCorso({ livello, punti, salvati, errori }) {
      this.dati.inCorso = { livello, punti, salvati, errori };
      this.#scrivi();
    }

    registra({ livello, punti, salvati, esito, errori }) {
      const prima = this.cavalliSbloccati();
      const record = punti > this.record(livello);
      this.partite.push({ data: new Date().toISOString(), livello, punti, salvati, esito });
      for (const [testo, n] of Object.entries(errori)) {
        this.dati.errori[testo] = (this.dati.errori[testo] ?? 0) + n;
      }
      this.dati.inCorso = null;
      this.#scrivi();
      return { record, nuovi: this.cavalliSbloccati().filter((c) => !prima.includes(c)) };
    }

    daRipassare(quante) {
      return Object.entries(this.dati.errori).sort((a, b) => b[1] - a[1]).slice(0, quante);
    }
  };
})();
