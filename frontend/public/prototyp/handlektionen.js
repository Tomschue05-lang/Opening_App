// Von Hand geschriebene Lektionen der Startseite (Caro-Kann steht in lektionen.js, dort ist auch das Format erklärt).
// Gegnerzüge und Gewichte der Partie nach 351.564 Lichess-Partien unter 1200 (November 2026), gerundet.
const MITTE = 'Platz in der Mitte, Bahn frei für den Läufer', KOENIG = ['König in Sicherheit, der Turm kommt mit', ''];
const RAUS = ['Läufer raus, solange der Weg frei ist', ''], TUER = 'Der Läufer ist draußen, jetzt schließt du die Tür', ZU = ['Jetzt kommt dein Läufer nicht mehr raus'];
const PLAN = 'Figuren raus, König in Sicherheit';

const F7 = 'Dein Läufer zielt auf den Bauern neben seinem König';
/** Abweichungen schon im zweiten Zug: gleich für jedes Opening mit e4 e5 Nf3. zu = Kapitel, unter dem die Linie steht. */
const RUSSISCH = (zu) => ({
  zu, titel: 'Er greift zurück an', name: 'Petrov\'s Defense', merk: 'Nimm den Bauern, dann lauert deine Dame',
  wege: ['e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 d5 d3 Nf6 Nc6+'],
  w: {
    Nxe5: ['Er deckt seinen Bauern nicht. Nimm ihn', ''], Qe2: ['Deine Dame greift den Springer an', 'e2e4'], d3: ['Noch einer gegen seinen Springer', 'd3e4'],
    'Nc6+': ['Deine Dame gibt Schach, dein Springer holt seine', 'c6d8'],
  },
  fragen: { 8: ['Welche Figur greifst du gerade an?', 'e4'] },
  falsch: {},
});
const PHILIDOR = (zu) => ({
  zu, titel: 'Er deckt mit dem Bauern', name: 'Philidor Defense', merk: 'Sofort in die Mitte, dann Figuren raus',
  wege: ['e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bc4'],
  w: { d4: ['Noch einer gegen seinen Bauern', 'd4e5'], Nxd4: ['Dein Springer nimmt zurück und steht in der Mitte', ''], Nc3: ['Noch ein Springer. Er deckt deinen Bauern', 'c3e4'], Bc4: [F7, 'c4f7'] },
  fragen: { 8: ['Welchen Bauern greift sein Springer an?', 'e4'] },
  falsch: {},
});
const DAMIANO = (zu) => ({
  zu, titel: 'Er deckt mit dem falschen Bauern', name: 'Damiano Defense', merk: 'Springer geben, König jagen, Turm holen',
  wege: ['e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ g6 Qxe5+ Qe7 Qxh8'],
  w: {
    Nxe5: ['Nimm trotzdem, sein König steht jetzt offen', ''], 'Qh5+': ['Schach. Den Weg hat er selbst geöffnet', 'h5e8'],
    'Qxe5+': ['Wieder Schach, und der Turm ist angegriffen', 'e5h8'], Qxh8: ['Da steht der Turm. Nimm ihn', ''],
  },
  fragen: {},
  falsch: {},
});
const LAEUFER = (zu) => ({
  zu, titel: 'Er lässt seinen Bauern stehen', name: '', merk: 'Nimm den Bauern, dann sperr den Läufer aus',
  wege: ['e4 e5 Nf3 Bc5 Nxe5 Qf6 d4 Bb6 Nc3'],
  w: { Nxe5: ['Er deckt seinen Bauern nicht. Nimm ihn', ''], d4: ['Dein Bauer stoppt den Läufer und greift an', 'd4c5'], Nc3: ['Springer raus. Er deckt deinen Bauern', 'c3e4'] },
  fragen: { 6: ['Wo droht er matt?', 'f2'] },
  falsch: {},
});

export const HAND = {
  italian: {
    side: 'w',
    kapitel: [
      {
        titel: 'Er greift deinen Bauern an', name: 'Two Knights Defense', merk: 'Erst decken, dann der König',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O O-O c3 d6 h3'],
        w: {
          e4: [MITTE, 'f1c4'], Nf3: ['Dein Springer greift seinen Bauern an', 'f3e5'], Bc4: ['Dein Läufer zielt auf den Bauern neben seinem König', 'c4f7'],
          d3: ['Dieser Bauer deckt deinen anderen', 'd3e4'], 'O-O': KOENIG, c3: ['Dieser Bauer bereitet den Vorstoß vor', 'c3d4'],
          h3: ['Hier kommt keine seiner Figuren mehr hin', 'h3g4'],
        },
        fragen: { 6: ['Welchen Bauern greift sein Springer an?', 'e4'] },
        falsch: {},
      },
      {
        titel: 'Er macht es dir nach', name: 'Giuoco Piano', merk: 'Zwei Bauern nebeneinander in der Mitte',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d4 exd4 cxd4 Bb6 O-O'],
        w: {
          c3: ['Dieser Bauer bereitet den Vorstoß vor', 'c3d4'], d4: ['Dein Bauer greift Läufer und Bauer zugleich an', 'd4c5'],
          cxd4: ['Zwei Bauern nebeneinander, die Mitte gehört dir', 'd4c5'],
        },
        fragen: {},
        falsch: {},
      },
      {
        titel: 'Er lockt dich', name: 'Blackburne-Kostić Gambit', merk: 'Nimm den Springer, nicht den Bauern',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4 O-O Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5'],
        w: {
          Nxd4: ['Nimm den Springer, nicht den Bauern', ''], 'Bxf7+': ['Dein Läufer lockt seinen König heraus', 'f7e8'],
          'Qh5+': ['Schach, und zugleich greifst du den Läufer an', 'h5c5'], Qxc5: ['Da ist deine Figur zurück, mit einem Bauern mehr', ''],
        },
        fragen: {},
        falsch: { 6: { Nxe5: ['Jetzt greift seine Dame zwei Stellen zugleich an', 'Qg5'] } },
      },
      {
        titel: 'Er lässt sich Zeit', name: 'Paris Defense', merk: 'Er trödelt? Sofort in die Mitte',
        wege: ['e4 e5 Nf3 Nc6 Bc4 d6 d4 exd4 Nxd4 Nf6 Nc3', 'e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Nxd4 Qxd4'],
        w: {
          d4: ['Er trödelt, also greifst du die Mitte an', 'd4e5'], Nxd4: ['Dein Springer nimmt zurück und steht in der Mitte', ''],
          Nc3: ['Noch ein Springer. Er deckt deinen Bauern', 'c3e4'], Qxd4: ['Deine Dame nimmt zurück und steht in der Mitte', ''],
        },
        fragen: {},
        falsch: {},
      },
    ],
    vertiefen: [
      RUSSISCH(0),
      PHILIDOR(3),
      LAEUFER(1),
      {
        zu: 0, titel: 'Er stößt in die Mitte', name: '', merk: 'Tauschen, König sicher, Turm auf die Linie',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Nf6 d3 d5 exd5 Nxd5 O-O Bg4 Re1'],
        w: { exd5: ['Tausch die Bauern, seiner bleibt allein zurück', ''], Re1: ['Dein Turm greift seinen Bauern an', 'e1e5'] },
        fragen: { 12: ['Welche Figur hält sein Läufer fest?', 'f3'] },
        falsch: {},
      },
      DAMIANO(3),
      {
        zu: 1, titel: 'Er gibt Schach', name: '', merk: 'Springer dazwischen, dann der König',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d4 exd4 cxd4 Bb4+ Nc3 Nf6 O-O Bxc3 bxc3'],
        w: { Nc3: ['Dein Springer stellt sich dazwischen', ''], bxc3: ['Dein Bauer nimmt zurück und stützt die Mitte', 'c3d4'] },
        fragen: { 14: ['Welchen Bauern greift sein Springer an?', 'e4'] },
        falsch: {},
      },
      {
        zu: 0, titel: 'Sein Läufer kommt weit vor', name: '', merk: 'Läufer jagen, dann die ganze Mitte',
        wege: ['e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bb4+ c3 Bc5 d4 exd4 cxd4'],
        w: {"c3": ["Dein Bauer stellt sich dazwischen und greift an", "c3b4"], "d4": ["Dein Bauer greift zwei zugleich an", "d4c5"], "cxd4": ["Er nimmt, dein Bauer nimmt zurück", ""]},
        fragen: {},
        falsch: {},
      },
    ],
    partie: [
      [16, 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O O-O c3 d6 h3'], [12, 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 d6 O-O'], [12, 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 O-O'],
      [14, 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 O-O O-O d6 h3'], [10, 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d4 exd4 cxd4 Bb6 O-O'],
      [13, 'e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Nxd4 Qxd4'], [6, 'e4 e5 Nf3 Nc6 Bc4 d6 d4 exd4 Nxd4 Nf6 Nc3'], [3, 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4 O-O Bc5 Bxf7+ Kxf7 Qh5+ g6 Qxc5'],
    ],
    plan: PLAN,
  },

  london: {
    side: 'w',
    kapitel: [
      {
        titel: 'Er baut ruhig auf', name: 'Accelerated London System', merk: 'Läufer raus, dann die Tür zu',
        wege: ['d4 d5 Bf4 Nc6 e3 Nf6 Nf3 e6 Bd3 Bd6 O-O Bxf4 exf4'],
        w: {
          d4: [MITTE, 'c1f4'], Bf4: RAUS, e3: [TUER, 'e3d4'], Nf3: ['Springer raus. Er schaut auf die Mitte', 'f3e5'],
          Bd3: ['Dein Läufer zielt dorthin, wo sein König hingeht', 'd3h7'], 'O-O': KOENIG, exf4: ['Er nimmt, dein Bauer nimmt zurück', 'f4e5'],
        },
        fragen: { 10: ['Welche Figur greift sein Läufer an?', 'f4'] },
        falsch: { 2: { e3: ZU } },
      },
      {
        titel: 'Sein Läufer kommt auch raus', name: '', merk: 'Biete seinem Läufer den Tausch an',
        wege: ['d4 d5 Bf4 Bf5 e3 Nf6 Bd3 Bxd3 Qxd3 e6 Nf3'],
        w: { Bd3: ['Dein Läufer bietet seinem den Tausch an', 'd3f5'], Qxd3: ['Deine Dame nimmt zurück und ist im Spiel', ''] },
        fragen: {},
        falsch: { 2: { e3: ZU } },
      },
      {
        titel: 'Er hält deinen Springer fest', name: '', merk: 'Stell den Läufer dahinter',
        wege: ['d4 d5 Bf4 Nc6 e3 Nf6 Nf3 Bg4 Be2 e6 O-O'],
        w: { Be2: ['Dein Läufer steht dahinter, der Springer ist wieder frei', 'e2f3'] },
        fragen: { 8: ['Was trifft er, wenn dein Springer wegzieht?', 'd1'] },
        falsch: {},
      },
      {
        titel: 'Er greift deine Mitte an', name: 'Steinitz Countergambit', merk: 'Decken, dann der Dame begegnen',
        wege: ['d4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nf3 Qb6 Qb3'],
        w: { c3: ['Dieser Bauer deckt deine Mitte', 'c3d4'], Qb3: ['Deine Dame deckt alles und bietet Tausch an', 'b3b6'] },
        fragen: { 10: ['Welchen Bauern greift seine Dame an?', 'b2'] },
        falsch: {},
      },
    ],
    vertiefen: [
      {
        zu: 3, titel: 'Er opfert einen Bauern', name: 'Englund Gambit', merk: 'Nimm ihn und wehr das Schach ab',
        wege: ['d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3'],
        w: {
          dxe5: ['Er schenkt dir den Bauern. Nimm ihn', ''], Nf3: ['Dein Springer deckt den Bauern', 'f3e5'], Bf4: ['Dein Läufer deckt ihn auch noch', 'f4e5'],
          Bd2: ['Läufer dazwischen, und er greift die Dame an', 'd2b4'], Nc3: ['Springer weg, jetzt deckt die Dame den Turm', 'd1a1'],
        },
        fragen: { 8: ['Welche Figur greift seine Dame außerdem an?', 'f4'] },
        falsch: { 10: { Bc3: ['Dann hält er deinen Läufer fest', 'Bb4'] } },
      },
      {
        zu: 0, titel: 'Er will Läufer tauschen', name: '', merk: 'Er tauscht, dein Turm wird frei',
        wege: ['d4 d5 Bf4 e6 e3 Bd6 Bg3 Bxg3 hxg3 Nf6 Bd3'],
        w: { Bg3: ['Dein Läufer geht zurück und bleibt gedeckt', ''], hxg3: ['Dein Bauer nimmt, der Turm hat freie Bahn', 'h1h7'], Bd3: ['Läufer und Turm zielen auf denselben Bauern', 'd3h7'] },
        fragen: { 6: ['Welche Figur greift sein Läufer an?', 'f4'] },
        falsch: {},
      },
      {
        zu: 1, titel: 'Erst Springer, dann Läufer', name: '', merk: 'Auch hier: Biete den Tausch an',
        wege: ['d4 d5 Bf4 Nc6 e3 Bf5 Bd3 Bxd3 Qxd3 e6 Nf3'],
        w: { Bd3: ['Dein Läufer bietet seinem den Tausch an', 'd3f5'] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Er stellt den Läufer in die Ecke', name: '', merk: 'Derselbe Aufbau, egal was er macht',
        wege: ['d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 O-O'],
        w: { Be2: ['Läufer raus, gleich ist dein König sicher', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Er greift deinen Läufer an', name: '', merk: 'Tauschen, dann den Bauern holen',
        wege: ['d4 d5 Bf4 Nc6 e3 f6 Nf3 e5 dxe5 fxe5 Nxe5 Nxe5 Bxe5'],
        w: {
          Nf3: ['Dein Springer schaut auf dasselbe Feld', 'f3e5'], dxe5: ['Zwei Figuren helfen dir hier. Nimm', ''],
          Nxe5: ['Dein Springer nimmt, der Läufer deckt ihn', 'f4e5'], Bxe5: ['Dein Läufer nimmt, du hast einen Bauern mehr', ''],
        },
        fragen: { 8: ['Welche Figur greift sein Bauer an?', 'f4'] },
        falsch: {},
      },
      {
        zu: 3, titel: 'Er tauscht in der Mitte', name: '', merk: 'Zurücknehmen und die Mitte decken',
        wege: ['d4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3 Nf6 Nf3'],
        w: { exd4: ['Dein Bauer nimmt zurück und steht fest', ''] },
        fragen: { 8: ['Welchen Bauern greift sein Springer an?', 'd4'] },
        falsch: {},
      },
      {
        zu: 0, titel: 'Er macht sich erst klein', name: '', merk: 'Läufer raus, zurück, Turm bekommt freie Bahn',
        wege: ['d4 e6 Bf4 d5 e3 Bd6 Bg3 Bxg3 hxg3 Nf6 Bd3 c5 Nf3 c4 Be2'],
        w: {"Be2": ["Läufer zurück, bald ist dein König sicher", ""], "Bf4": ["Läufer raus. Er zielt auf den Bauern", "f4c7"], "Nf3": ["Springer raus. Er deckt deine Mitte", "f3d4"]},
        fragen: {},
        falsch: {},
      },
    ],
    partie: [
      [20, 'd4 d5 Bf4 Nc6 e3 Nf6 Nf3 e6 Bd3 Bd6 O-O Bxf4 exf4'], [10, 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bd3 O-O O-O'], [14, 'd4 d5 Bf4 Nc6 e3 Nf6 Nf3 Bg4 Be2 e6 O-O'],
      [16, 'd4 d5 Bf4 Bf5 e3 Nf6 Bd3 Bxd3 Qxd3 e6 Nf3'], [6, 'd4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nf3 Qb6 Qb3'],
    ],
    plan: PLAN,
  },

  scandinavian: {
    side: 'b',
    kapitel: [
      {
        titel: 'Er schlägt', name: 'Mieses-Kotrč Variation', merk: 'Dame zur Seite, dann der Läufer raus',
        wege: ['e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 d4 c6 Bd2 Bf5 Bc4 e6'],
        w: {
          d5: ['Du greifst sofort seinen Bauern an', 'd5e4'], Qxd5: ['Er nimmt, deine Dame nimmt zurück', ''], Qa5: ['Deine Dame war angegriffen, hier ist sie sicher', ''],
          Nf6: ['Springer raus. Er schaut auf die Mitte', 'f6d5'], c6: ['Jetzt hat deine Dame einen Rückweg', 'a5c7'], Bf5: RAUS, e6: [TUER, 'e6d5'],
        },
        fragen: { 5: ['Welche Figur greift sein Springer an?', 'd5'] },
        falsch: { 5: { Qc6: ['Jetzt verlierst du die Dame', 'Bb5'] }, 11: { e6: ZU } },
      },
      {
        titel: 'Er schiebt vorbei', name: '', merk: 'Erst der Läufer, dann die Tür zu',
        wege: ['e4 d5 e5 Bf5 d4 e6 Nf3 c5 c3 Nc6'],
        w: { c5: ['Dein Bauer greift seine Mitte an', 'c5d4'], Nc6: ['Der Springer greift denselben Bauern an', 'c6d4'] },
        fragen: { 9: ['Welchen Bauern greifst du gerade an?', 'd4'] },
        falsch: { 3: { e6: ZU } },
      },
      {
        titel: 'Er deckt seinen Bauern', name: '', merk: 'Nehmen, dann seinen Springer angreifen',
        wege: ['e4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 Nf3 Bd6 d4 O-O'],
        w: {
          dxe4: ['Tausch die Bauern, dann ist der Weg frei', ''], Nf6: ['Dein Springer greift seinen an', 'f6e4'], exf6: ['Dein Bauer nimmt zurück, der Läufer hat freie Bahn', 'f8d6'],
          Bd6: ['Läufer raus, jetzt ist Platz für den König', ''], 'O-O': KOENIG,
        },
        fragen: { 7: ['Welche Figur gibt dir gerade Schach?', 'f6'] },
        falsch: {},
      },
      {
        titel: 'Er vergisst seinen Bauern', name: 'Tennison Gambit', merk: 'Nimm den Bauern und deck ihn',
        wege: ['e4 d5 Nf3 dxe4 Ne5 Nf6 d4 e6', 'e4 d5 Nf3 dxe4 Ng5 Nf6 Bc4 e6'],
        w: {
          dxe4: ['Du nimmst den Bauern und greifst den Springer an', 'e4f3'], Nf6: ['Dein Springer deckt den neuen Bauern', 'f6e4'],
          e6: ['Dein Bauer macht seinen Figuren den Weg zu', 'e6d5'],
        },
        fragen: {},
        falsch: {},
      },
    ],
    vertiefen: [
      {
        zu: 2, titel: 'Er deckt mit dem Bauern', name: '', merk: 'Damen tauschen, sein König bleibt stecken',
        wege: ['e4 d5 d3 dxe4 dxe4 Qxd1+ Kxd1 Nf6 Nc3 e5'],
        w: { 'Qxd1+': ['Tausch die Damen, sein König darf nicht rochieren', ''], Nf6: ['Dein Springer greift seinen Bauern an', 'f6e4'], e5: ['Platz in der Mitte, Bahn frei für den Läufer', 'f8c5'] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Er lässt deine Dame stehen', name: '', merk: 'Figuren raus, dann die lange Rochade',
        wege: ['e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 O-O O-O-O'],
        w: { Bg4: ['Dein Läufer hält den Springer fest', 'g4f3'], Nc6: ['Springer raus, bald ist Platz zum Rochieren', ''], 'O-O-O': ['König in Sicherheit, der Turm steht gleich gut', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 3, titel: 'Er schwächt seinen König', name: '', merk: 'Läuft er in die Falle, gib Schach',
        wege: ['e4 d5 f3 dxe4 fxe4 e5 Nf3 Bc5 Nxe5 Qh4+ g3 Qxe4+'],
        w: {
          dxe4: ['Tausch die Bauern, sein König steht offen', ''], e5: ['Dein Bauer hält seinen auf', ''], Bc5: ['Dein Läufer zielt auf seinen Königsplatz', 'c5g1'],
          'Qh4+': ['Schach. Sein Springer fehlt jetzt als Wächter', 'h4e1'], 'Qxe4+': ['Schach, und sein Springer ist auch angegriffen', 'e4e5'],
        },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Er spielt vorsichtig', name: '', merk: 'Derselbe Aufbau: Springer, Rückweg, Läufer',
        wege: ['e4 d5 exd5 Qxd5 Nc3 Qa5 d3 Nf6 Bd2 c6 Nf3 Bf5'],
        w: {},
        fragen: { 9: ['Wer steht hinter seinem Springer bereit?', 'd2'] },
        falsch: {},
      },
      {
        zu: 3, titel: 'Er schenkt dir einen Bauern', name: 'Blackmar-Diemer Gambit', merk: 'Nimm die Bauern und bau ruhig auf',
        wege: ['e4 d5 d4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6'],
        w: { dxe4: ['Er deckt den Bauern nicht. Nimm ihn', ''], exf3: ['Noch ein Bauer. Nimm auch den', ''], e6: ['Dein Bauer hält die Mitte, der Läufer kann raus', 'f8d6'] },
        fragen: { 5: ['Welchen Bauern greift sein Springer an?', 'e4'] },
        falsch: {},
      },
      {
        zu: 2, titel: 'Seine Dame kommt zu früh', name: '', merk: 'Jag die Dame und hol Figuren raus',
        wege: ['e4 d5 Qf3 dxe4 Qxe4 Nf6 Qf3 e5 Bc4 Nc6'],
        w: { Nf6: ['Springer raus, und er greift die Dame an', 'f6e4'], e5: ['Platz in der Mitte, Bahn frei für den Läufer', 'f8c5'], Nc6: ['Noch ein Springer. Er deckt deinen Bauern', 'c6e5'] },
        fragen: { 5: ['Welche Figur kannst du jetzt jagen?', 'e4'] },
        falsch: {},
      },
      {
        zu: 2, titel: 'Er tauscht den Springer', name: '', merk: 'Zurücknehmen, abwehren, König in Sicherheit',
        wege: ['e4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 Qe2+ Be7 Nf3 O-O d4 Nc6'],
        w: {"Be7": ["Dein Läufer stellt sich dazwischen", ""], "O-O": ["König in Sicherheit, der Turm kommt mit", ""], "Nc6": ["Dein Springer greift den Bauern an", "c6d4"]},
        fragen: {},
        falsch: {},
      },
    ],
    partie: [
      [24, 'e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 d4 c6 Bd2 Bf5 Bc4 e6'], [11, 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bd2 Bf5'], [11, 'e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 Bc4 c6'],
      [17, 'e4 d5 e5 Bf5 d4 e6 Nf3 c5 c3 Nc6'], [10, 'e4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 Nf3 Bd6 d4 O-O'],
      [4, 'e4 d5 Nf3 dxe4 Ne5 Nf6 d4 e6'], [3, 'e4 d5 Nf3 dxe4 Ng5 Nf6 Bc4 e6'],
    ],
    plan: PLAN,
  },

  'vienna-game': {
    side: 'w',
    kapitel: [
      {
        titel: 'Er bringt beide Springer', name: 'Falkbeer Variation', merk: 'Decken, Läufer raus, König sicher',
        wege: ['e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5 Nf3 d6 O-O'],
        w: {
          e4: [MITTE, 'f1c4'], Nc3: ['Springer raus. Er deckt deinen Bauern', 'c3e4'], Bc4: ['Dein Läufer zielt auf den Bauern neben seinem König', 'c4f7'],
          d3: ['Noch ein Bauer, der deinen anderen deckt', 'd3e4'], Nf3: ['Dein Springer greift seinen Bauern an', 'f3e5'], 'O-O': KOENIG,
        },
        fragen: { 4: ['Welchen Bauern greift sein Springer an?', 'e4'] },
        falsch: {},
      },
      {
        titel: 'Er nimmt deinen Bauern', name: 'Frankenstein-Dracula Variation', merk: 'Nicht zurücknehmen, sondern Matt drohen',
        wege: ['e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nc6 Qxf7#', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Qxe5+ Qe7 Qxe7+ Bxe7 Bb3'],
        w: {
          Qh5: ['Dame und Läufer zielen auf dasselbe Feld', 'h5f7'], 'Qxf7#': ['Matt. Dein Läufer deckt die Dame', 'c4f7'],
          'Qxe5+': ['Schach, und dein Bauer ist zurück', 'e5e8'], 'Qxe7+': ['Tausch die Damen, dann ist es ruhig', ''], Bb3: ['Dein Läufer war angegriffen, hier zielt er weiter', 'b3f7'],
        },
        fragen: {},
        falsch: { 6: { Nxe4: ['Dann greift sein Bauer zwei Figuren an', 'd5'] } },
      },
      {
        titel: 'Er macht es dir nach', name: 'Max Lange Defense', merk: 'Erst den Läufer tauschen, dann angreifen',
        wege: ['e4 e5 Nc3 Nc6 Bc4 Bc5 d3 d6 Na4 Bb6 Nxb6 axb6 f4'],
        w: { Na4: ['Dein Springer greift seinen Läufer an', 'a4c5'], Nxb6: ['Der Läufer störte dich, jetzt ist er weg', ''], f4: ['Dein Bauer greift seine Mitte an', 'f4e5'] },
        fragen: {},
        falsch: {},
      },
      {
        titel: 'Er droht matt', name: 'Anderssen Defense', merk: 'Erst das Matt stoppen, dann weiter',
        wege: ['e4 e5 Nc3 Bc5 Bc4 Qf6 Nf3 d6 d3'],
        w: { Nf3: ['Dein Springer stellt sich in den Weg', ''], d3: ['Jetzt ist auch dein anderer Läufer frei', 'c1g5'] },
        fragen: { 6: ['Wo droht er matt?', 'f2'] },
        falsch: { 6: { Nd5: ['Dann setzt er dich matt', 'Qxf2#'], d3: ['Dann setzt er dich matt', 'Qxf2#'] } },
      },
    ],
    vertiefen: [
      {
        zu: 0, titel: 'Er deckt mit dem Bauern', name: '', merk: 'Derselbe Aufbau, dann der König',
        wege: ['e4 e5 Nc3 d6 Bc4 Nf6 d3 Be7 Nf3 O-O O-O'],
        w: { d3: ['Jetzt ist auch dein anderer Läufer frei', 'c1g5'], Nf3: ['Springer raus, bald ist dein König sicher', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Er hält deinen Springer fest', name: '', merk: 'Ein Springer deckt den anderen',
        wege: ['e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4 Ne2 O-O O-O d6 Bg5'],
        w: { Ne2: ['Dieser Springer deckt den anderen', 'e2c3'], Bg5: ['Jetzt hältst du seinen Springer fest', 'g5f6'] },
        fragen: { 8: ['Welche Figur hält sein Läufer fest?', 'c3'] },
        falsch: {},
      },
      {
        zu: 3, titel: 'Sein Läufer kommt zu früh', name: '', merk: 'Erst den Läufer jagen, dann die Mitte',
        wege: ['e4 e5 Nc3 Bb4 Nd5 Bc5 Nf3 d6 d4'],
        w: { Nd5: ['Dein Springer greift den Läufer an', 'd5b4'], Nf3: ['Noch ein Springer. Er greift den Bauern an', 'f3e5'], d4: ['Dein Bauer greift Läufer und Bauer zugleich an', 'd4c5'] },
        fragen: { 4: ['Welche Figur kannst du jetzt jagen?', 'b4'] },
        falsch: {},
      },
      {
        zu: 0, titel: 'Er will in die Mitte', name: '', merk: 'Tauschen, Schach geben, Bauern holen',
        wege: ['e4 e5 Nc3 Nf6 Bc4 c6 Nf3 d5 exd5 cxd5 Bb5+ Bd7 Nxe5'],
        w: { exd5: ['Tausch die Bauern, seiner bleibt allein zurück', ''], 'Bb5+': ['Dein Läufer weicht aus und gibt Schach', 'b5e8'], Nxe5: ['Niemand deckt den Bauern. Nimm ihn', ''] },
        fragen: { 8: ['Welche Figur greift sein Bauer an?', 'c4'] },
        falsch: {},
      },
      {
        zu: 3, titel: 'Seine Dame kommt zu früh', name: '', merk: 'Springer raus und die Dame jagen',
        wege: ['e4 e5 Nc3 Qf6 Nf3 Bc5 Nd5 Qd8 Nxe5'],
        w: { Nf3: ['Springer raus. Er greift den Bauern an', 'f3e5'], Nd5: ['Dein Springer jagt die Dame', 'd5f6'], Nxe5: ['Niemand deckt den Bauern mehr. Nimm ihn', ''] },
        fragen: { 6: ['Welche Figur kannst du jetzt jagen?', 'f6'] },
        falsch: {},
      },
      {
        zu: 1, titel: 'Er wehrt die Dame ab', name: '', merk: 'Schach, Turm holen, Springer holen',
        wege: ['e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 g6 Qxe5+ Be7 Qxh8+ Bf8 Nxe4'],
        w: { 'Qxe5+': ['Schach, und der Turm ist auch angegriffen', 'e5h8'], 'Qxh8+': ['Da steht der Turm. Nimm ihn', 'h8e8'], Nxe4: ['Jetzt ist auch noch der Springer dein', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Sein Läufer zielt auch auf deinen König', name: '', merk: 'Mitte decken, angreifen, Dame dazu',
        wege: ['e4 e5 Nc3 Nf6 Bc4 Bc5 d3 d6 f4 Ng4 f5 Nf2 Qh5'],
        w: {"f4": ["Dein Bauer greift seine Mitte an", "f4e5"], "f5": ["Jetzt hat dein Läufer freie Bahn", "c1h6"], "Qh5": ["Dame und Läufer zielen auf den Bauern beim König", "h5f7"]},
        fragen: {},
        falsch: {},
      },
    ],
    partie: [
      [20, 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5 Nf3 d6 O-O'], [14, 'e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 Nf3 O-O O-O'], [8, 'e4 e5 Nc3 Nc6 Bc4 Bc5 d3 d6 Na4 Bb6 Nxb6 axb6 f4'],
      [6, 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Qxe5+ Qe7 Qxe7+ Bxe7 Bb3'], [3, 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nc6 Qxf7#'], [5, 'e4 e5 Nc3 Bc5 Bc4 Qf6 Nf3 d6 d3'], [5, 'e4 e5 Nc3 Bc5 Bc4 Nf6 d3 Nc6 Nf3 d6 O-O'],
    ],
    plan: PLAN,
  },

  french: {
    side: 'b',
    kapitel: [
      {
        titel: 'Er schlägt', name: 'Exchange Variation', merk: 'Er nimmt, dein Läufer wird frei',
        wege: ['e4 e6 Nf3 d5 exd5 exd5 d4 Nf6 Nc3 Bd6 Bg5 c6 Bd3 O-O'],
        w: {
          e6: ['Dieser Bauer bewacht gleich die Mitte', 'e6d5'], d5: ['Jetzt greifst du seinen Bauern an', 'd5e4'], exd5: ['Dein Bauer nimmt zurück, der Läufer hat freie Bahn', 'c8g4'],
          Nf6: ['Springer raus, bald ist dein König sicher', ''], Bd6: ['Läufer raus. Er zielt auf seinen Königsplatz', 'd6h2'], c6: ['Dieser Bauer deckt deine Mitte', 'c6d5'], 'O-O': KOENIG,
        },
        fragen: { 11: ['Welchen Bauern greift sein Springer an?', 'd5'] },
        falsch: { 5: { Qxd5: ['Deine Dame wird sofort gejagt', 'Nc3'] } },
      },
      {
        titel: 'Er schiebt vorbei', name: 'Advance Variation', merk: 'Greif seinen Bauern an, immer wieder',
        wege: ['e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 Nge7'],
        w: {
          c5: ['Dein Bauer greift seine Mitte an', 'c5d4'], Nc6: ['Der Springer greift denselben Bauern an', 'c6d4'], Qb6: ['Deine Dame greift noch einen Bauern an', 'b6b2'],
          Nge7: ['Auch dieser Springer will zur Mitte', 'e7f5'],
        },
        fragen: { 9: ['Welchen Bauern greifst du zweimal an?', 'd4'] },
        falsch: {},
      },
      {
        titel: 'Er deckt seinen Bauern', name: 'Classical Variation, Steinitz Variation', merk: 'Springer zurück, dann seine Mitte angreifen',
        wege: ['e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6'],
        w: {
          Nf6: ['Noch einer gegen seinen Bauern', 'f6e4'], Nfd7: ['Dein Springer war angegriffen, hier ist er sicher', ''], c5: ['Dein Bauer greift seine Mitte an', 'c5d4'],
          Nc6: ['Dein Springer greift den vorderen Bauern an', 'c6e5'],
        },
        fragen: { 7: ['Welche Figur greift sein Bauer an?', 'f6'] },
        falsch: {},
      },
      {
        titel: 'Sein Läufer kommt zu früh', name: '', merk: 'Dein Bauer jagt seinen Läufer',
        wege: ['e4 e6 Bc4 d5 exd5 exd5 Bb3 Nf6 d4 Bd6', 'e4 e6 Bc4 d5 exd5 exd5 Bb5+ c6'],
        w: {
          d5: ['Dein Bauer greift gleich zwei an', 'd5c4'], exd5: ['Dein Bauer nimmt und greift den Läufer an', 'd5c4'],
          c6: ['Dein Bauer stoppt das Schach und jagt den Läufer', 'c6b5'],
        },
        fragen: {},
        falsch: {},
      },
    ],
    vertiefen: [
      {
        zu: 2, titel: 'Er bringt erst beide Springer', name: '', merk: 'Jag den Springer mit dem Bauern',
        wege: ['e4 e6 Nf3 d5 Nc3 d4 Ne2 c5 d3 Nc6'],
        w: { d4: ['Dein Bauer jagt den Springer', 'd4c3'], c5: ['Dieser Bauer deckt deinen anderen', 'c5d4'], Nc6: ['Springer raus. Auch er deckt die Mitte', 'c6d4'] },
        fragen: { 7: ['Welchen Bauern greift er zweimal an?', 'd4'] },
        falsch: {},
      },
      {
        zu: 1, titel: 'Er schiebt sofort vor', name: '', merk: 'Er nimmt im Vorbeigehen, dein Läufer kommt raus',
        wege: ['e4 e6 e5 d5 exd6 Bxd6 d4 Nf6 Nf3 O-O'],
        w: { d5: ['Dein Bauer geht in die Mitte', ''], Bxd6: ['Er schlug im Vorbeigehen. Dein Läufer nimmt zurück', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 3, titel: 'Seine Dame kommt zu früh', name: '', merk: 'Jag die Dame, dann in die Mitte',
        wege: ['e4 e6 Qh5 Nf6 Qf3 d5 exd5 exd5 d4 Bd6'],
        w: {
          Nf6: ['Springer raus, und er greift die Dame an', 'f6h5'], d5: ['Jetzt greifst du seinen Bauern an', 'd5e4'], exd5: ['Dein Bauer nimmt zurück, der Läufer hat freie Bahn', 'c8g4'],
          Bd6: ['Läufer raus, jetzt ist Platz für den König', ''],
        },
        fragen: { 3: ['Welche Figur kannst du jetzt jagen?', 'h5'] },
        falsch: {},
      },
      {
        zu: 0, titel: 'Er deckt mit dem Bauern', name: '', merk: 'Damen tauschen, sein König bleibt stecken',
        wege: ['e4 e6 Nf3 d5 d3 dxe4 dxe4 Qxd1+ Kxd1 Nf6 Nc3 Bc5'],
        w: {
          dxe4: ['Tausch die Bauern, dann ist die Linie frei', ''], 'Qxd1+': ['Tausch die Damen, sein König darf nicht rochieren', ''], Nf6: ['Dein Springer greift seinen Bauern an', 'f6e4'],
          Bc5: ['Läufer raus. Er zielt auf diesen Bauern', 'c5f2'],
        },
        fragen: {},
        falsch: {},
      },
      {
        zu: 0, titel: 'Seine Dame gibt Schach', name: '', merk: 'Läufer dazwischen, dann der König',
        wege: ['e4 e6 Nf3 d5 exd5 exd5 Qe2+ Be7 d4 Nf6 Bg5 O-O'],
        w: { Be7: ['Läufer dazwischen, und er ist gleich im Spiel', ''] },
        fragen: {},
        falsch: {},
      },
      {
        zu: 1, titel: 'Er hält deinen Springer fest', name: '', merk: 'Stell den Läufer dahinter',
        wege: ['e4 e6 d4 d5 e5 c5 Nf3 Nc6 Bb5 Bd7 O-O cxd4 Nxd4 Nxe5'],
        w: { Bd7: ['Dein Läufer steht dahinter, der Springer ist frei', 'd7c6'], cxd4: ['Tausch den Bauern, seine Mitte wackelt', ''], Nxe5: ['Niemand deckt den Bauern mehr. Nimm ihn', ''] },
        fragen: { 9: ['Welche Figur hält sein Läufer fest?', 'c6'] },
        falsch: {},
      },
      {
        zu: 0, titel: 'Er bringt zuerst den Springer', name: '', merk: 'Mitte besetzen, zurücknehmen, beide Figuren raus',
        wege: ['e4 e6 Nc3 d5 exd5 exd5 d4 Nf6 Nf3 Bd6'],
        w: {"d5": ["Dein Bauer greift seine Mitte an", "d5e4"], "exd5": ["Dein Bauer nimmt zurück, der Läufer wird frei", ""], "Nf6": ["Springer raus. Er deckt deine Mitte", "f6d5"]},
        fragen: {},
        falsch: {},
      },
    ],
    partie: [
      [18, 'e4 e6 Nf3 d5 exd5 exd5 d4 Nf6 Nc3 Bd6 Bg5 c6 Bd3 O-O'], [10, 'e4 e6 Nf3 d5 e5 c5 d4 Nc6 c3 Qb6 Be2 Nge7'], [14, 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 Nge7'],
      [6, 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6'], [5, 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 c5 dxc5 Nc6'], [4, 'e4 e6 Bc4 d5 exd5 exd5 Bb3 Nf6 d4 Bd6'], [2, 'e4 e6 Bc4 d5 exd5 exd5 Bb5+ c6'],
    ],
    plan: PLAN,
  },

  scotch: {
    side: 'w',
    kapitel: [
      {
        titel: 'Er tauscht die Springer', name: 'Lolli Variation', merk: 'Nach dem Tausch steht deine Dame in der Mitte',
        wege: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 Nf6 Nc3 d6 Bc4'],
        w: {
          e4: [MITTE, 'f1c4'], Nf3: ['Dein Springer greift seinen Bauern an', 'f3e5'], d4: ['Noch einer gegen seinen Bauern', 'd4e5'], Nxd4: ['Dein Springer nimmt zurück', ''],
          Qxd4: ['Deine Dame nimmt zurück und steht in der Mitte', ''], Nc3: ['Springer raus. Er deckt deinen Bauern', 'c3e4'], Bc4: ['Dein Läufer zielt auf den Bauern neben seinem König', 'c4f7'],
        },
        fragen: {},
        falsch: {},
      },
      {
        titel: 'Er greift deinen Bauern an', name: 'Schmidt Variation', merk: 'Decken, tauschen, wieder decken',
        wege: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3'],
        w: { Nxc6: ['Tausch die Springer, dann hast du Zeit', ''], Bd3: ['Dein Läufer deckt den Bauern', 'd3e4'] },
        fragen: { 10: ['Welche Figur hält sein Läufer fest?', 'c3'] },
        falsch: {},
      },
      {
        titel: 'Er greift deinen Springer an', name: 'Classical Variation', merk: 'Zweimal angegriffen, zweimal gedeckt',
        wege: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4'],
        w: { Be3: ['Dein Läufer deckt den Springer', 'e3d4'], c3: ['Dieser Bauer deckt ihn auch noch', 'c3d4'] },
        fragen: { 10: ['Welche Figur greift er mehrfach an?', 'd4'] },
        falsch: {},
      },
      {
        titel: 'Er deckt seinen Bauern', name: '', merk: 'Damen tauschen, dann den Bauern holen',
        wege: ['e4 e5 Nf3 Nc6 d4 d6 dxe5 dxe5 Qxd8+ Nxd8 Nxe5', 'e4 e5 Nf3 Nc6 d4 d6 dxe5 dxe5 Qxd8+ Kxd8 Bc4'],
        w: {
          dxe5: ['Dein Bauer nimmt und greift gleich weiter an', 'e5d6'], 'Qxd8+': ['Tausch die Damen, dann muss er sich entscheiden', ''],
          Nxe5: ['Niemand deckt den Bauern mehr, nimm ihn', ''], Bc4: ['Dein Läufer greift diesen Bauern an', 'c4f7'],
        },
        fragen: {},
        falsch: {},
      },
    ],
    vertiefen: [
      RUSSISCH(1),
      PHILIDOR(3),
      {
        zu: 1, titel: 'Er lässt seinen Bauern hängen', name: '', merk: 'Dame in die Mitte: Matt und Springer',
        wege: ['e4 e5 Nf3 Nc6 d4 Nf6 dxe5 Nxe4 Bc4 Bc5 Qd5'],
        w: { dxe5: ['Dein Bauer nimmt und greift den Springer an', 'e5f6'], Bc4: [F7, 'c4f7'], Qd5: ['Du drohst Matt und greifst den Springer an', 'd5f7'] },
        fragen: {},
        falsch: {},
      },
      LAEUFER(2),
      {
        zu: 3, titel: 'Er öffnet seinen König', name: '', merk: 'Läufer und Springer auf dieselbe Stelle',
        wege: ['e4 e5 Nf3 Nc6 d4 f6 dxe5 fxe5 Bc4 Nf6 Ng5'],
        w: { dxe5: ['Tausch die Bauern, sein König steht offen', ''], Bc4: ['Dein Läufer hält seinen König in der Mitte', 'c4g8'], Ng5: ['Läufer und Springer zielen auf dasselbe Feld', 'g5f7'] },
        fragen: {},
        falsch: {},
      },
      DAMIANO(3),
      {
        zu: 0, titel: 'Er jagt deine Dame', name: '', merk: 'Ausweichen, dann auf seinen Bauern zielen',
        wege: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 c5 Qd3 Nf6 Nc3 d6 Bf4'],
        w: { Qd3: ['Deine Dame weicht aus und deckt den Bauern', 'd3e4'], Bf4: ['Dame und Läufer zielen auf diesen Bauern', 'f4d6'] },
        fragen: { 10: ['Welche Figur greift sein Bauer an?', 'd4'] },
        falsch: {},
      },
    ],
    partie: [
      [20, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 Nf6 Nc3 d6 Bc4'], [12, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 d6 Nc3 Nf6 Bc4'], [5, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3'],
      [6, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Nxd4 Qxd4 d6 Bc4'], [8, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4'],
      [8, 'e4 e5 Nf3 Nc6 d4 d6 dxe5 dxe5 Qxd8+ Nxd8 Nxe5'], [5, 'e4 e5 Nf3 Nc6 d4 d6 dxe5 dxe5 Qxd8+ Kxd8 Bc4'],
    ],
    plan: PLAN,
  },

  'ruy-lopez': {
    side: 'w',
    kapitel: [
      {
        titel: 'Er greift deinen Bauern an', name: 'Berlin Defense, Beverwijk Variation', merk: 'Der König zuerst, dann in Ruhe weiter',
        wege: ['e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Bc5 c3 O-O d3 d6 h3'],
        w: {
          e4: [MITTE, 'f1b5'], Nf3: ['Dein Springer greift seinen Bauern an', 'f3e5'], Bb5: ['Dein Läufer greift den an, der ihn deckt', 'b5c6'], 'O-O': KOENIG,
          c3: ['Dieser Bauer bereitet den Vorstoß vor', 'c3d4'], d3: ['Dieser Bauer deckt deinen anderen', 'd3e4'], h3: ['Hier kommt keine seiner Figuren mehr hin', 'h3g4'],
        },
        fragen: {},
        falsch: {},
      },
      {
        titel: 'Er nimmt deinen Bauern', name: 'Berlin Defense, Rio Gambit Accepted', merk: 'Der Turm holt den Bauern zurück',
        wege: ['e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1'],
        w: {
          Re1: ['Dein Turm greift den Springer an', 'e1e4'], Nxe5: ['Da hast du deinen Bauern zurück', ''], Bf1: ['Dein Läufer war angegriffen, hier ist er sicher', ''],
        },
        fragen: { 12: ['Welche Figur greift sein Springer an?', 'b5'] },
        falsch: {},
      },
      {
        titel: 'Er jagt deinen Läufer', name: 'Morphy Defense, Caro Variation', merk: 'Zweimal ausweichen, dann der König',
        wege: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 b5 Bb3 Nf6 O-O Bc5 d3'],
        w: { Ba4: ['Dein Läufer weicht aus und schaut weiter hin', 'a4c6'], Bb3: ['Jetzt zielt er auf den Bauern neben seinem König', 'b3f7'] },
        fragen: { 6: ['Welche Figur greift sein Bauer an?', 'b5'] },
        falsch: {},
      },
      {
        titel: 'Er deckt seinen Bauern', name: 'Steinitz Defense', merk: 'Er deckt? Greif noch einmal an',
        wege: ['e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 O-O exd4 Nxd4'],
        w: { d4: ['Noch einer gegen seinen Bauern', 'd4e5'], Nxd4: ['Dein Springer nimmt zurück und steht in der Mitte', ''] },
        fragen: {},
        falsch: {},
      },
    ],
    vertiefen: [
      RUSSISCH(0),
      PHILIDOR(3),
      LAEUFER(0),
      {
        zu: 2, titel: 'Sein Springer springt vor', name: 'Bird Variation', merk: 'Springer tauschen, dann der König',
        wege: ['e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O c6 Bc4 Nf6 Re1'],
        w: { Nxd4: ['Tausch die Springer, sein Bauer steht dann allein', ''], Bc4: ['Dein Läufer weicht aus und zielt hierhin', 'c4f7'], Re1: ['Dein Turm deckt den Bauern', 'e1e4'] },
        fragen: { 6: ['Welcher Läufer ist gerade angegriffen?', 'b5'], 10: ['Welche Figur greift sein Bauer an?', 'b5'] },
        falsch: {},
      },
      DAMIANO(3),
      {
        zu: 1, titel: 'Er geht gleich zurück', name: '', merk: 'Bauern holen, dann in die Mitte',
        wege: ['e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nf6 Nxe5 Be7 d4 O-O Nc3'],
        w: { d4: ['Dein Bauer deckt den Springer', 'd4e5'], Nc3: ['Noch ein Springer. Er schaut auf die Mitte', 'c3d5'] },
        fragen: { 12: ['Welche Figur greift sein Springer an?', 'e5'] },
        falsch: {},
      },
      {
        zu: 3, titel: 'Er jagt deinen Läufer zu früh', name: '', merk: 'Alles tauschen, dann den Bauern holen',
        wege: ['e4 e5 Nf3 Nc6 Bb5 d6 d4 a6 Bxc6+ bxc6 dxe5 dxe5 Qxd8+ Kxd8 Nxe5'],
        w: {
          'Bxc6+': ['Nimm den Springer, er deckt den Bauern', ''], dxe5: ['Dein Bauer nimmt und greift gleich weiter an', 'e5d6'], 'Qxd8+': ['Tausch die Damen, sein König steht dann schlecht', ''],
          Nxe5: ['Niemand deckt den Bauern. Du greifst gleich weiter an', 'e5f7'],
        },
        fragen: { 8: ['Welche Figur greift sein Bauer an?', 'b5'] },
        falsch: {},
      },
    ],
    partie: [
      [12, 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Bc5 c3 O-O d3 d6 h3'], [12, 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1'], [14, 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 b5 Bb3 Nf6 O-O Bc5 d3'],
      [6, 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3'], [14, 'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 O-O exd4 Nxd4'], [10, 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d3 d6 h3'],
    ],
    plan: PLAN,
  },
};
