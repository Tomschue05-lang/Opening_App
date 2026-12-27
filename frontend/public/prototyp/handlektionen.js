// Von Hand geschriebene Lektionen der Startseite (Caro-Kann steht in lektionen.js, dort ist auch das Format erklärt).
// Gegnerzüge und Gewichte der Partie nach 351.564 Lichess-Partien unter 1200 (November 2026), gerundet.
const MITTE = 'Platz in der Mitte, Bahn frei für den Läufer', KOENIG = ['König in Sicherheit, der Turm kommt mit', ''];
const RAUS = ['Läufer raus, solange der Weg frei ist', ''], TUER = 'Der Läufer ist draußen, jetzt schließt du die Tür', ZU = ['Jetzt kommt dein Läufer nicht mehr raus'];
const PLAN = 'Figuren raus, König in Sicherheit';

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
    partie: [
      [12, 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Bc5 c3 O-O d3 d6 h3'], [12, 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1'], [14, 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 b5 Bb3 Nf6 O-O Bc5 d3'],
      [6, 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3'], [14, 'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 O-O exd4 Nxd4'], [10, 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d3 d6 h3'],
    ],
    plan: PLAN,
  },
};
