// Tipp der Leitstelle (Nutzer 29.12.2026): „Gib mir mal einen Tipp, Peter.“ „Das ist in der Nähe vom Aasee.“
// Reine Ortskunde ohne Spielzustand. Orte: [Wortlaut nach „in der Nähe“, Umkreis in Metern, x, z, weitere Punkte ...] in Kartenkoordinaten,
// gesetzt nach den Adressen, Plätzen und Parks der Spielkarte.
const ORTE = [
  // Innenstadt
  ['vom Hauptbahnhof', 380, 405, 616], ['vom Domplatz', 230, -139, -36], ['von der Lambertikirche', 200, 68, -31], ['vom Prinzipalmarkt', 170, -9, 100],
  ['vom Schloss', 420, -983, -178], ['vom Schlossgarten', 380, -1171, -90, -1232, -157], ['vom Theater Münster', 230, 66, -289], ['vom Kiepenkerl', 170, -119, -187],
  ['vom Buddenturm', 230, -337, -421], ['von der Kreuzschanze', 320, -429, -516], ['von der Überwasserkirche', 170, -362, -171], ['vom Aegidiimarkt', 200, -338, 223],
  ['von der Stubengasse', 200, 90, 275], ['vom Servatiiplatz', 220, 426, 259], ['vom Ludgeriplatz', 320, -105, 740], ['vom Gerichtszentrum am Stadtgraben', 230, -723, 124],
  ['von der Raphaelsklinik', 160, 96, 395],
  // rund um die Innenstadt
  ['vom Aasee', 380, -2232, 2205, -2126, 1850, -1919, 1564, -1755, 1410, -1577, 1275, -1476, 1076, -1348, 932, -1194, 770, -1024, 639, -881, 555, -707, 637, -846, 793, -1045, 899, -1235, 1019, -1384, 1188, -1518, 1368, -1677, 1528, -1822, 1702, -1927, 1900, -2041, 2091], ['vom Hafen', 420, 711, 1250], ['vom Cineplex am Hafen', 260, 605, 1321], ['von der Halle Münsterland', 420, 772, 1547],
  ['vom Hansaplatz', 330, 1168, 814], ['von der Herz-Jesu-Kirche', 280, 1435, 768], ['vom Cinema an der Warendorfer Straße', 280, 1021, 50], ['vom Franziskus-Hospital', 380, 1412, 204],
  ['von der Justizvollzugsanstalt an der Gartenstraße', 330, 381, -617], ['vom Pumpenhaus', 260, 569, -1193], ['von der Wache Friesenring', 380, -690, -1341], ['vom Wienburgpark', 480, -97, -1990],
  ['vom Schlosstheater', 280, -946, -967], ['vom Germania-Campus', 330, -1128, -1450], ['vom Südpark', 380, -41, 1488], ['vom Geistmarkt', 300, -405, 1861], ['vom Wasserturm', 320, -546, 1704],
  ['vom Sentmaringer Park', 320, -838, 1859], ['vom Preußenstadion', 520, -178, 3531], ['vom Clemenshospital', 420, -840, 3266],
  // Westen
  ['vom Uniklinikum', 520, -2235, 148, -2024, 98], ['vom Leonardo-Campus', 380, -1834, -1506], ['vom Allwetterzoo', 620, -2650, 1618], ['vom Mühlenhof am Aasee', 380, -2068, 1396], ['vom Haus Rüschhaus', 650, -5282, -2541],
  // Norden und Osten
  ['vom Idenbrockplatz', 480, -1660, -3658], ['vom Sprickmannplatz', 380, -2275, -4052], ['vom Hamannplatz', 480, 1389, -3462], ['von der Speicherstadt', 480, 480, -3640], ['vom Hornbach', 420, 2667, -3897],
  ['vom Waldfriedhof Lauheide', 800, 8311, -4132],
  // Süden
  ['vom Bahnhof Hiltrup', 420, 1632, 6406], ['vom Herz-Jesu-Krankenhaus', 420, 416, 5983], ['von der Wache Patronatsstraße', 320, 685, 6416]
];
const RANG = { trunk: 0, primary: 0, secondary: 0, motorway: 0, tertiary: 1 };
export const TIPP = {
  ORTE, gross: null,
  vorbereiten(strassen) {   // bekannte Straßen: lange Hauptstraßen; Kreis- und Landesstraßen ohne Namen kennt keiner beim Kürzel
    this.gross = []; strassen.forEach((s, si) => {
      const r = RANG[s.k]; if (r === undefined || /^[KL] \d/.test(s.n) || /^(West I|Altendorf|Waltrup|Berl|Nottebrock|Kreuzbauerschaft|Edelbach|Galgheide|Klosterweg|Heumannsweg|Am Berler Kamp|Henriette-Son-Straße)$/.test(s.n)) return; let len = 0;
      for (const l of s.l) for (let i = 1; i + 3 < l.length; i += 2) len += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]);
      if (len >= (r ? 1500 : 600) || /^(Marktallee|Geiststraße|Hüfferstraße|Scharnhorststraße)$/.test(s.n)) this.gross.push([si, r]);
    });
  },
  // X: strassen, abstand(si, x, z), anrede(Name) wie addrPhrase; si = Zielstraße, die der Tipp nie selbst nennt
  satz(X, si, x, z) {
    if (!this.gross) this.vorbereiten(X.strassen); const eigen = X.strassen[si].n, orte = [], str = [];
    for (const [n, um, ...p] of ORTE) {
      if (n.includes(eigen)) continue; let d = 1e9; for (let i = 0; i < p.length; i += 2) d = Math.min(d, Math.hypot(p[i] - x, p[i + 1] - z)); orte.push([d / um, d, n]);
    }
    orte.sort((a, b) => a[0] - b[0]); if (orte[0][0] <= 1) return `Das ist in der Nähe ${orte[0][2]}.`;
    for (const [s, r] of this.gross) if (s !== si && X.strassen[s].n !== eigen) { const d = Math.max(0, X.abstand(s, x, z)); str.push([d + r * 150, d, X.strassen[s].n]); }
    str.sort((a, b) => a[0] - b[0]); const [, ds, name] = str[0], [ap, beugt] = X.anrede(name), f = ap === ' an der ', m = ap === ' am ', nr = /^[AB] \d/.test(name), wo = (f1, m1, s1) => nr ? `${f1} ${name}` : f ? `${f1} ${beugt}` : m ? `${m1} ${beugt}` : `${s1} ${name}`;
    if (ds > 450 && orte[0][0] <= 1.8 && orte[0][1] < ds) return `Das ist in der Nähe ${orte[0][2]}.`;
    if (ds > 900) return `Das ist ziemlich weit draußen, am ehesten noch bei ${wo('der', '', 'der Straße')}.`.replace('bei  ', 'beim ');
    return `Das ist in der Nähe ${wo('von der', 'vom', 'der Straße')}.`;
  }
};
