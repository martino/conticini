// ============================================================
//  REGOLAZIONI DEL GIOCO
//  Questo è l'unico file da toccare per cambiare la difficoltà.
//  Dopo una modifica basta salvare e ricaricare la pagina.
// ============================================================
globalThis.CONFIG = {
  cuori: 3,

  // La velocità aumenta di uno "scatto" ogni tot cavalli salvati.
  cavalliPerScatto: 5,

  // Attesa (in secondi) prima del cavallo successivo quando il cielo è vuoto.
  pausaTraCavalli: 0.6,
  // Attesa dopo una caduta, per avere il tempo di leggere il risultato giusto.
  pausaDopoCaduta: 2,
  // Un'operazione mancata ritorna dopo questo numero di altri cavalli.
  ripetiDopo: 3,

  // Ripasso: i conti sbagliati tornano più spesso anche nelle partite seguenti.
  ripasso: {
    // Quanti cavalli su uno portano un conto da ripassare (0.25 = uno su
    // quattro, 0 = mai), se ce ne sono di adatti al livello.
    probabilita: 0.25,
    // Ogni errore aggiunge questo peso, ogni risposta giusta toglie 1:
    // a zero il conto è imparato. Più peso = esce più spesso degli altri.
    pesoErrore: 2,
    pesoMassimo: 6,
  },

  punti: {
    perCavallo: 10,
    // Ogni 5 risposte giuste di fila il bonus per cavallo cresce di 5, fino a 15.
    serieOgni: 5,
    bonusSerie: 5,
    bonusMassimo: 15,
  },

  // Per ogni livello:
  //   obiettivo      cavalli da salvare per finirlo (null = senza fine)
  //   secondiCaduta  quanto dura la discesa all'inizio: PIÙ ALTO = PIÙ FACILE
  //   fattore        a ogni scatto la durata si moltiplica per questo numero
  //                  (0.9 = 10% più veloce; 1 = velocità costante)
  //   secondiMinimi  la discesa non diventa mai più breve di così
  //   insieme        quanti cavalli possono scendere insieme a ogni scatto
  //                  (l'ultimo valore vale anche per tutti i passi seguenti)
  //   operazioni     da quali tipi pescare, vedi sotto
  livelli: [
    {
      id: 1, nome: 'Passo', descrizione: 'Più e meno fino a 20', esempio: '7 + 5',
      obiettivo: 20, secondiCaduta: 15, fattore: 0.9, secondiMinimi: 8,
      insieme: [1, 1, 2, 2], operazioni: ['sommeFacili', 'sottrazioniFacili'],
    },
    {
      id: 2, nome: 'Trotto', descrizione: 'Tabelline da 1 a 10', esempio: '6 × 4',
      obiettivo: 20, secondiCaduta: 18, fattore: 0.9, secondiMinimi: 9,
      insieme: [1, 1, 2, 2], operazioni: ['tabelline'],
    },
    {
      id: 3, nome: 'Galoppo', descrizione: 'Più e meno fino a 100', esempio: '82 − 35',
      obiettivo: 20, secondiCaduta: 26, fattore: 0.92, secondiMinimi: 14,
      insieme: [1, 1, 2, 2], operazioni: ['sommeGrandi', 'sottrazioniGrandi'],
    },
    {
      id: 4, nome: 'Gran galoppo', descrizione: 'Tutti i conti, senza fine', esempio: '+ − ×',
      obiettivo: null, secondiCaduta: 24, fattore: 0.93, secondiMinimi: 10,
      insieme: [1, 1, 2, 2, 2, 3], operazioni: ['sommeGrandi', 'sottrazioniGrandi', 'tabelline'],
    },
  ],

  operazioni: {
    sommeFacili: { tipo: 'somma', risultatoMin: 4, risultatoMax: 20, addendoMin: 1 },
    sommeGrandi: { tipo: 'somma', risultatoMin: 21, risultatoMax: 100, addendoMin: 5 },
    // a − b: il primo numero va da primoMin a primoMax, si toglie almeno toltoMin.
    sottrazioniFacili: { tipo: 'sottrazione', primoMin: 5, primoMax: 20, toltoMin: 1, risultatoMin: 1 },
    sottrazioniGrandi: { tipo: 'sottrazione', primoMin: 21, primoMax: 100, toltoMin: 5, risultatoMin: 1 },
    tabelline: { tipo: 'moltiplicazione', min: 1, max: 10 },
  },

  // Cosa si sblocca nel ranch: "servono" = cavalli salvati in totale, in tutte
  // le partite. Vanno tenuti in ordine crescente. Chi ha una razza è un cavallo.
  // Per chi giocava prima del ranch, gli altri si contano da quando è arrivato.
  traguardi: [
    { id: 'biscotto', nome: 'Biscotto', razza: 'Baio', servono: 5 },
    { id: 'recinto', nome: 'Recinto', servono: 10 },
    { id: 'nuvola', nome: 'Nuvola', razza: 'Bianco', servono: 15 },
    { id: 'abbeveratoio', nome: 'Abbeveratoio', servono: 22 },
    { id: 'carbone', nome: 'Carbone', razza: 'Morello', servono: 30 },
    { id: 'scuderia', nome: 'Scuderia', servono: 40 },
    { id: 'macchia', nome: 'Macchia', razza: 'Pezzato', servono: 50 },
    { id: 'fieno', nome: 'Balle di fieno', servono: 62 },
    { id: 'miele', nome: 'Miele', razza: 'Palomino', servono: 75 },
    { id: 'melo', nome: 'Melo', servono: 90 },
    { id: 'cannella', nome: 'Cannella', razza: 'Sauro', servono: 105 },
    { id: 'ostacoli', nome: 'Ostacoli per saltare', servono: 120 },
    { id: 'perla', nome: 'Perla', razza: 'Grigio pomellato', servono: 140 },
    { id: 'laghetto', nome: 'Laghetto con le papere', servono: 160 },
    { id: 'zigzag', nome: 'Zigzag', razza: 'Zebra in visita', servono: 180 },
    { id: 'mulino', nome: 'Mulino a vento', servono: 200 },
    { id: 'menta', nome: 'Menta', razza: 'Pony delle fate', servono: 225 },
    { id: 'giardino', nome: 'Giardino fiorito', servono: 250 },
    { id: 'luna', nome: 'Luna', razza: 'Unicorno', servono: 280 },
    { id: 'casa', nome: 'Casa del ranch', servono: 310 },
    { id: 'vento', nome: 'Vento', razza: 'Pegaso', servono: 340 },
    { id: 'carrozza', nome: 'Carrozza', servono: 370 },
    { id: 'aurora', nome: 'Aurora', razza: 'Unicorno alato', servono: 400 },
    { id: 'arcobaleno', nome: 'Arcobaleno', servono: 450 },
  ],
};
