// Regole del gioco, senza grafica. Il tempo è in secondi.
(() => {
  const intero = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const aCaso = (lista) => lista[intero(0, lista.length - 1)];

  function generaOperazione(regola) {
    if (regola.tipo === 'moltiplicazione') {
      const a = intero(regola.min, regola.max);
      const b = intero(regola.min, regola.max);
      return { a, b, segno: '×', risultato: a * b, testo: `${a} × ${b}` };
    }
    if (regola.tipo === 'sottrazione') {
      const a = intero(regola.primoMin, regola.primoMax);
      const b = intero(regola.toltoMin, a - regola.risultatoMin);
      return { a, b, segno: '−', risultato: a - b, testo: `${a} − ${b}` };
    }
    const risultato = intero(regola.risultatoMin, regola.risultatoMax);
    const a = intero(regola.addendoMin, risultato - regola.addendoMin);
    const b = risultato - a;
    return { a, b, segno: '+', risultato, testo: `${a} + ${b}` };
  }

  const CALCOLA = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b };

  function leggiOperazione(testo) {
    const [a, segno, b] = testo.split(' ').map((x, i) => (i === 1 ? x : Number(x)));
    return { a, b, segno, risultato: CALCOLA[segno](a, b), testo };
  }

  function rispetta(regola, { a, b, segno, risultato }) {
    if (regola.tipo === 'moltiplicazione') {
      return segno === '×' && Math.min(a, b) >= regola.min && Math.max(a, b) <= regola.max;
    }
    if (regola.tipo === 'sottrazione') {
      return segno === '−' && a >= regola.primoMin && a <= regola.primoMax
        && b >= regola.toltoMin && risultato >= regola.risultatoMin;
    }
    return segno === '+' && Math.min(a, b) >= regola.addendoMin
      && risultato >= regola.risultatoMin && risultato <= regola.risultatoMax;
  }

  function parametriScatto(livello, scatto) {
    return {
      secondi: Math.max(livello.secondiMinimi, livello.secondiCaduta * livello.fattore ** scatto),
      insieme: livello.insieme[Math.min(scatto, livello.insieme.length - 1)],
    };
  }

  const CORSIE = [0, 1, 2];
  const RICORDA_ULTIME = 5;

  class Partita {
    constructor({ config, livelloId, ripasso = {} }) {
      this.config = config;
      this.livello = config.livelli.find((l) => l.id === livelloId);
      this.cuori = config.cuori;
      this.salvati = 0;
      this.punti = 0;
      this.serie = 0;
      this.scritto = '';
      this.attivi = [];
      this.errori = {};
      this.ripasso = { ...ripasso }; // conto → peso
      this.finita = false;
      this.daRipetere = [];
      this.ultime = [];
      this.ultimaCorsia = null;
      this.attesa = config.pausaTraCavalli;
      this.prossimoId = 1;
    }

    get scatto() { return Math.floor(this.salvati / this.config.cavalliPerScatto); }

    avanza(dt) {
      if (this.finita) return [];
      const eventi = [];
      for (const c of [...this.attivi]) {
        c.progresso += dt / c.secondi;
        if (c.progresso >= 1) {
          eventi.push(...this.#cade(c));
          if (this.finita) return eventi;
        }
      }
      this.attesa -= dt;
      if (this.#servePosto()) {
        const nuovo = this.#nuovoCavallo();
        if (nuovo) eventi.push({ tipo: 'nuovo', cavallo: nuovo });
      }
      return eventi;
    }

    // La risposta giusta vale appena scritta; quella sbagliata quando ha
    // tante cifre quante il risultato più lungo in cielo (o con conferma).
    cifra(c) {
      if (this.finita || !this.attivi.length) return [];
      this.scritto += c;
      if (this.#trovato()) return this.conferma();
      const massimo = Math.max(...this.attivi.map((a) => String(a.op.risultato).length));
      return this.scritto.length >= massimo ? this.conferma() : [];
    }

    cancella() { this.scritto = this.scritto.slice(0, -1); }

    conferma() {
      if (this.finita || !this.scritto) return [];
      const cavallo = this.#trovato();
      this.scritto = '';
      return cavallo ? this.#salva(cavallo) : this.#sbaglia();
    }

    #trovato() { return this.attivi.find((a) => String(a.op.risultato) === this.scritto); }

    #salva(cavallo) {
      const { punti: p } = this.config;
      const scattoPrima = this.scatto;
      this.attivi = this.attivi.filter((a) => a !== cavallo);
      this.salvati += 1;
      this.serie += 1;
      this.#imparato(cavallo.op);
      const bonus = Math.min(p.bonusMassimo, Math.floor(this.serie / p.serieOgni) * p.bonusSerie);
      const guadagno = p.perCavallo + bonus;
      this.punti += guadagno;
      if (!this.attivi.length) this.attesa = this.config.pausaTraCavalli;
      const eventi = [{ tipo: 'salvato', cavallo, guadagno }];
      if (this.livello.obiettivo && this.salvati >= this.livello.obiettivo) {
        eventi.push(this.#finisci('vinta'));
      } else if (this.scatto > scattoPrima) {
        eventi.push({ tipo: 'scatto' });
      }
      return eventi;
    }

    #sbaglia() {
      this.serie = 0;
      // Con più cavalli in cielo non si può sapere a quale stesse rispondendo.
      if (this.attivi.length === 1) this.#segnaErrore(this.attivi[0].op);
      return [{ tipo: 'sbagliato' }];
    }

    #cade(cavallo) {
      this.attivi = this.attivi.filter((a) => a !== cavallo);
      this.cuori -= 1;
      this.serie = 0;
      this.#segnaErrore(cavallo.op);
      this.daRipetere.push({ op: cavallo.op, tra: this.config.ripetiDopo });
      this.attesa = this.config.pausaDopoCaduta;
      if (!this.attivi.some((a) => String(a.op.risultato).startsWith(this.scritto))) this.scritto = '';
      const eventi = [{ tipo: 'caduto', cavallo }];
      if (this.cuori <= 0) eventi.push(this.#finisci('persa'));
      return eventi;
    }

    #segnaErrore({ testo }) {
      const { pesoErrore, pesoMassimo } = this.config.ripasso;
      this.errori[testo] = (this.errori[testo] ?? 0) + 1;
      this.ripasso[testo] = Math.min(pesoMassimo, (this.ripasso[testo] ?? 0) + pesoErrore);
    }

    #imparato({ testo }) {
      if (!(testo in this.ripasso)) return;
      this.ripasso[testo] -= 1;
      if (this.ripasso[testo] <= 0) delete this.ripasso[testo];
    }

    #finisci(esito) {
      this.finita = true;
      return { tipo: 'fine', esito };
    }

    #servePosto() {
      if (this.attesa > 0) return false;
      const { insieme } = parametriScatto(this.livello, this.scatto);
      if (this.attivi.length >= insieme) return false;
      const { obiettivo } = this.livello;
      return !obiettivo || this.salvati + this.attivi.length < obiettivo;
    }

    #nuovoCavallo() {
      const op = this.#scegliOperazione();
      if (!op) return null;
      const { secondi, insieme } = parametriScatto(this.livello, this.scatto);
      const occupate = this.attivi.map((a) => a.corsia);
      const libere = CORSIE.filter((c) => !occupate.includes(c));
      const diverse = libere.filter((c) => c !== this.ultimaCorsia);
      const cavallo = {
        id: this.prossimoId++, op, secondi, progresso: 0,
        corsia: aCaso(diverse.length ? diverse : libere),
      };
      this.ultimaCorsia = cavallo.corsia;
      this.attivi.push(cavallo);
      // I cavalli che scendono insieme partono distanziati.
      this.attesa = insieme > 1 ? secondi / insieme : this.config.pausaTraCavalli;
      return cavallo;
    }

    #scegliOperazione() {
      this.daRipetere.forEach((r) => { r.tra -= 1; });
      const i = this.daRipetere.findIndex((r) => r.tra < 0 && !this.#ambigua(r.op));
      if (i >= 0) return this.#ricorda(this.daRipetere.splice(i, 1)[0].op);
      if (Math.random() < this.config.ripasso.probabilita) {
        const op = this.#daRipassare();
        if (op) return this.#ricorda(op);
      }
      for (let prova = 0; prova < 200; prova++) {
        const op = generaOperazione(this.config.operazioni[aCaso(this.livello.operazioni)]);
        if (this.#ambigua(op) || this.ultime.includes(op.testo)) continue;
        return this.#ricorda(op);
      }
      return null;
    }

    #ricorda(op) {
      this.ultime = [...this.ultime, op.testo].slice(-RICORDA_ULTIME);
      return op;
    }

    // Pesca fra i conti da ripassare adatti al livello: più peso, più probabile.
    #daRipassare() {
      const regole = this.livello.operazioni.map((nome) => this.config.operazioni[nome]);
      const adatti = Object.keys(this.ripasso).map(leggiOperazione).filter((op) => (
        regole.some((r) => rispetta(r, op)) && !this.#ambigua(op) && !this.ultime.includes(op.testo)
        && !this.daRipetere.some((r) => r.op.testo === op.testo)));
      const totale = adatti.reduce((t, op) => t + this.ripasso[op.testo], 0);
      let punto = Math.random() * totale;
      return adatti.find((op) => (punto -= this.ripasso[op.testo]) < 0);
    }

    // Due risultati in cielo non possono essere uguali né iniziare uno con
    // l'altro (1 e 12): altrimenti scrivendo 12 si salverebbe prima l'1.
    #ambigua(op) {
      const r = String(op.risultato);
      return this.attivi.some((a) => {
        const s = String(a.op.risultato);
        return r.startsWith(s) || s.startsWith(r);
      });
    }
  }

  globalThis.Motore = { Partita, generaOperazione, leggiOperazione, parametriScatto };
})();
