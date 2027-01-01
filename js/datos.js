/* Datos: carga de los ficheros, índices, búsqueda y filtros. */
(function (root) {
  'use strict';
  const FUENTES = {
    yo: { c: 'MÍO', n: 'Mis versiones y tunes' },
    ll: { c: 'LL', n: 'La Lola, slow session (PDF de 31 sets)', abc: 'ABC leído del grabado por programa' },
    s: { c: 'S', n: 'Irish Session Tunes, Session 1 a 10', abc: 'ABC literal del libro' },
    tt: { c: 'TT', n: 'Tune Time, Top 30 Session Tunes', abc: 'ABC literal del libro' },
    cd: { c: 'CD', n: 'Craobh Dugan Seisiún Tunebook v4.2', abc: 'ABC leído del grabado por programa', z: 'Craobh Dugan Seisiún Tunebook 4.2, de Comhaltas en Utica (Nueva York); deja copiarlo, usarlo y disfrutarlo; pasado a ABC por Atril en 2026' },
    rb: { c: 'RB', n: 'The Red Book, 2ª edición', abc: 'ABC leído del grabado por programa' },
    /* el aviso de Yarensky va en su idioma porque es la condición que pone para copiar sus tunes */
    nh: { c: 'NHT', n: 'New Hampshire Country Dance Tune Book 5.5', abc: 'ABC leído del grabado por programa', z: 'New Hampshire Country Dance Tune Book 5.5, abc-copyright Peter Yarensky (nhcountrydance.com). You may reproduce this tune freely but please include the entire abc file including all the notes; pasado a ABC por Atril en 2026' },
    /* lic: libros cuyo editor deja copiarlos sin venderlos. z: la nota que lleva el ABC exportado */
    ks: { c: 'KSS', n: 'King Street Sessions Tunebook (Michael D. Long, 2000)', abc: 'ABC literal del libro', z: 'King Street Sessions Tunebook, copyright 2002 Michael D. Long; se puede distribuir, no vender' },
    ki: { c: 'KIS', n: 'Kingston Irish Slow Session Tune Book (Harp of Tara, 2013)', abc: 'ABC leído del grabado por programa', z: 'Kingston Irish Slow Session Tune Book, CCE Harp of Tara, 2013; CC BY-NC 3.0; pasado a ABC por Atril en 2026' },
    fs: { c: 'FSN', n: 'Foinn Seisiún 1, 2 y 3 (Comhaltas Ceoltóirí Éireann, 2007)', abc: 'ABC leído del grabado por programa', z: 'Foinn Seisiún, Comhaltas Ceoltóirí Éireann, 2007; CC BY-NC-SA 3.0; pasado a ABC por Atril en 2026' },
    nd: { c: 'NMD', n: 'Nottingham Music Database (Eric Foxley)', abc: 'ABC de la base de datos', z: 'Nottingham Music Database, de Eric Foxley; ABC de James Allwright y Seymour Shlien, revisado por Jukedeck; GNU GPL 3; adaptado por Atril en 2026' },
    ph: { c: 'PHS', n: "Paul Hardy's Session Tunebook 2026", abc: 'ABC del propio autor', z: "Paul Hardy's Session Tunebook 2026 (pghardy.net); CC BY-NC-SA 4.0; adaptado por Atril en 2026" },
    /* partituras sueltas, para tunes que no tenían ninguna o que no traían acordes: cada una con el permiso de quien la publica y el enlace a su sitio */
    px: { c: 'PHN', n: "Paul Hardy's Xmas Tunebook 2019", abc: 'ABC del propio autor', z: "Paul Hardy's Xmas Tunebook 2019 (pghardy.net); CC BY-NC-SA 3.0; adaptado por Atril en 2026", su: 1 },
    pp: { c: 'PHP', n: "Paul Hardy's Possible Tunebook 2026", abc: 'ABC del propio autor', z: "Paul Hardy's Possible Tunebook 2026 (pghardy.net); CC BY-NC-SA 4.0; adaptado por Atril en 2026", su: 1 },
    /* el aviso de Walsh va entero y en su idioma porque pide que acompañe a cada copia */
    pm: { c: 'PMT', n: 'Pete Mac Tunebook 2023, editado por Paul Hardy', abc: 'ABC del propio autor', z: 'Pete Mac Tunebook 2023, tunes de Pete Mac editados por Paul Hardy (pghardy.net); CC0 1.0, dominio público', su: 1 },
    ps: { c: 'PHC', n: "Paul Hardy's Songs Tunebook 2026", abc: 'ABC del propio autor, sin la letra', z: "Paul Hardy's Songs Tunebook 2026 (pghardy.net); CC BY-NC-SA 4.0; adaptado por Atril en 2026", su: 1 },
    jw: { c: 'JBW', n: 'Tunes de sesión de John B. Walsh (Vancouver, 1994)', abc: 'ABC del propio autor', z: 'Copyright John B. Walsh, January 1994 (ceolas.org). It may be freely used, copied and distributed, as long as this notice is included with the copy. It may not be sold, or used to make hard copies for sale, without express permission of the author', su: 1 },
    /* de Ceolas, solo el índice y el orden de sus sets: no dan permiso para publicar la música */
    ob: { c: 'POB', n: "Paddy O'Brien's Sets (Dave Gabol y John Walsh, Ceolas)", abc: 'solo índice y orden de sus sets' },
    je: { c: 'JCE', n: 'Colección escocesa de John Chambers', abc: 'ABC de John Chambers', z: 'Melodía de dominio público; ABC de John Chambers, sin licencia escrita y sin sus acordes; adaptado por Atril en 2026', su: 1 },
    vm: { c: 'VMP', n: 'Village Music Project (Chris Partington y John Adams)', abc: 'ABC de los voluntarios del proyecto', z: 'Village Music Project (village-music-project.org.uk): melodía de dominio público; su ABC se puede usar citando el proyecto, sin ánimo de lucro; adaptado por Atril en 2026', su: 1 },
    br: { c: 'BZP', n: 'Breizh Partitions (partitions.bzh), música tradicional de Bretaña', abc: 'melodía sacada de los ficheros de la página', su: 1 },
    as: { c: 'AST', n: 'AsturTrad (asturtrad.eu), música tradicional de Asturias', abc: 'ABC de la página', su: 1 },
    ms: { c: 'TMR', n: "The Microphone's Rambles, libros 1 a 3 (Bernie Stocks, Ceolas)", abc: 'solo índice, con quién lo tocaba' },
    fc: { c: 'TFC', n: "The Fiddler's Companion (Andrew Kuntz)", abc: 'ABC citado de la obra, con sus créditos', z: "The Fiddler's Companion, copyright Andrew Kuntz (ibiblio.org/fiddlers); fragmento citado con sus créditos", su: 1 },
    tr: { c: 'ATR', n: 'Transcripciones propias de Atril', abc: 'transcrita para Atril', z: 'Transcripción de quien lleva Atril, cedida al dominio público (CC0 1.0); acordes [Propuesta]', su: 1 },
    bb: { c: 'BBL', n: "Bill Black's Irish Traditional Tune Library", abc: 'ABC de Bill Black', z: "Irish Traditional Tune Library, de Bill Black (capeirish.com/ittl), que pide que se le cite; adaptado por Atril en 2027", su: 1 },
    /* la licencia de esta colección cubre también lo que compusieron sus autores de hoy: por eso lleva tunes recientes con su música */
    sc: { c: 'SCC', n: 'The Séamus Connolly Collection of Irish Music (Boston College, 2016)', abc: 'ABC leído del grabado por programa', z: 'The Séamus Connolly Collection of Irish Music, recogida por Séamus Connolly, Boston College, 2016 y 2020 (doi.org/10.17605/OSF.IO/DRFS8); CC BY-NC 4.0; pasado a ABC por Atril en 2027', su: 1 },
    /* libros de dominio público. dp: año para ordenar, fecha y nombre para la historia */
    on: { c: 'ONM', n: "O'Neill's Music of Ireland (Chicago, 1903)", abc: "dominio público, en ABC del O'Neill's Project", dp: [1903, '1903', "O'Neill's Music of Ireland, de Chicago"] },
    ry: { c: 'RMC', n: "Ryan's Mammoth Collection (Boston, 1883)", abc: 'dominio público, en ABC de voluntarios', dp: [1883, '1883', "Ryan's Mammoth Collection, de Boston"] },
    od: { c: 'DMI', n: "O'Neill's Dance Music of Ireland (Chicago, 1907)", abc: 'dominio público, en ABC de voluntarios', dp: [1907, '1907', "The Dance Music of Ireland, de O'Neill"] },
    ws: { c: 'WSG', n: "O'Neill's Waifs and Strays of Gaelic Melody (Chicago, 1922)", abc: 'dominio público, en ABC de voluntarios', dp: [1922, '1922', "Waifs and Strays of Gaelic Melody, de O'Neill"] },
    of: { c: 'OFP', n: "O'Farrell's Pocket Companion (Londres, 1805-1810)", abc: 'dominio público, en ABC de voluntarios', dp: [1805, '1805-10', "O'Farrell's Pocket Companion, de Londres"] },
    ke: { c: 'KMM', n: "Kerr's Merry Melodies (Glasgow, hacia 1880)", abc: 'dominio público, en ABC de voluntarios', dp: [1880, 'h. 1880', "Kerr's Merry Melodies, de Glasgow"] },
    ko: { c: 'KVR', n: "Köhler's Violin Repository (Edimburgo, 1881-1885)", abc: 'dominio público, en ABC de voluntarios', dp: [1881, '1881-85', "Köhler's Violin Repository, de Edimburgo"] },
    at: { c: 'ATH', n: 'The Athole Collection (Edimburgo, 1884)', abc: 'dominio público, en ABC de voluntarios', dp: [1884, '1884', 'The Athole Collection, de Edimburgo'] },
    nm: { c: 'NMN', n: 'Northumbrian Minstrelsy (Newcastle, 1882)', abc: 'dominio público, en ABC de voluntarios', dp: [1882, '1882', 'Northumbrian Minstrelsy, de Newcastle'] },
    ai: { c: 'AIR', n: "Aird's Airs (Glasgow, hacia 1782-1801)", abc: 'dominio público, en ABC de voluntarios', dp: [1782, 'h. 1782-1801', "Aird's Airs, de Glasgow"] },
    lv: { c: 'LEV', n: 'The Dance Music of Ireland, de R. M. Levey (1858 y 1873)', abc: 'dominio público, leído del facsímil con un programa', dp: [1858, '1858-73', 'The Dance Music of Ireland, de R. M. Levey'], om: 1 },
    hy: { c: 'HON', n: 'The Strathspey, Reel and Hornpipe Tutor, de W. C. Honeyman (Edimburgo, 1898)', abc: 'dominio público, leído del facsímil con un programa', dp: [1898, '1898', 'The Strathspey, Reel and Hornpipe Tutor, de W. C. Honeyman'], om: 1 },
    pt: { c: 'PET', n: 'The Complete Collection of Irish Music, de George Petrie (Londres, 1902-1905)', abc: 'dominio público, leído del facsímil con un programa', dp: [1902, '1902-05', 'The Complete Collection of Irish Music, de George Petrie'], om: 1 },
    jy: { c: 'JOY', n: 'Ancient Irish Music, de P. W. Joyce (Dublín, 1873)', abc: 'dominio público, leído del facsímil con un programa', dp: [1873, '1873', 'Ancient Irish Music, de P. W. Joyce'], om: 1 },
    jo: { c: 'JOF', n: 'Old Irish Folk Music and Songs, de P. W. Joyce (Dublín, 1909)', abc: 'dominio público, leído del facsímil con un programa', dp: [1909, '1909', 'Old Irish Folk Music and Songs, de P. W. Joyce'], om: 1 },
    hb: { c: 'HIB', n: "The Hibernia Collection, de Patrick O'Flannagan (Boston, 1860)", abc: 'dominio público, leído del facsímil con un programa', dp: [1860, '1860', 'The Hibernia Collection, de Boston'], om: 1 },
    sk: { c: 'SKC', n: 'The Skye Collection, de Keith Norman MacDonald (Edimburgo, 1887)', abc: 'dominio público, leído del facsímil con un programa', dp: [1887, '1887', 'The Skye Collection, de Keith Norman MacDonald'], om: 1 },
    gw: { c: 'GOW', n: 'A Complete Repository of Original Scots Tunes, de Niel Gow e hijos (Edimburgo, 1799-1817)', abc: 'dominio público, leído a ojo del facsímil por Claude', dp: [1799, '1799-1817', 'A Complete Repository of Original Scots Tunes, de Niel Gow e hijos'], om: 2 },
    bw: { c: 'ALW', n: 'Alawon fy Ngwlad, tomo 1, de Nicholas Bennett (Newtown, 1896)', abc: 'dominio público, leído a ojo del facsímil por Claude', dp: [1896, '1896', 'Alawon fy Ngwlad, de Nicholas Bennett'], om: 2 },
    hu: { c: 'HUR', n: '100 cantos populares asturianos, de José Hurtado (Bilbao, 1890)', abc: 'dominio público, leído a ojo del facsímil por Claude', dp: [1890, '1890', '100 cantos populares asturianos, de José Hurtado'], om: 2 },
    iz: { c: 'INZ', n: 'Cantos y bailes populares de España, Galicia, de José Inzenga (Madrid, 1888)', abc: 'dominio público, leído a ojo del facsímil por Claude', dp: [1888, '1888', 'Cantos y bailes populares de España, de José Inzenga'], om: 2 },
    ad: { c: 'ADA', n: 'Cantares viejos y nuevos de Galicia, de Marcial del Adalid (Madrid, 1877)', abc: 'dominio público, leído a ojo del facsímil por Claude', dp: [1877, '1877', 'Cantares viejos y nuevos de Galicia, de Marcial del Adalid'], om: 2 },
    bf: { c: 'BFD', n: 'British Folk Database (Adam Deedman y Mathieu Barthet, 2025)', abc: 'ABC de voluntarios, tomado de la base de datos', dp: [1651, '1651-1910', 'la British Folk Database'], lic: 'CC BY-NC 4.0' },
    xm: { c: 'NAV', n: 'Tune Time, Christmas Tune Book', abc: 'ABC literal del libro' },
    co: { c: 'CO', n: 'Concierto, playlist y acordes (versión 3)', abc: 'solo acordes' },
    nc: { c: 'NHC', n: 'New Hampshire Country Dance Chord Book 4.0', abc: 'solo acordes' },
    pc: { c: 'PC', n: 'Pete Cooper, Irish Fiddle Solos', abc: 'solo índice' },
    te: { c: 'TEX', n: 'Tune Explorers Tunebook 1 (Karen Dale, 2024)', abc: 'solo el orden de sus sets' },
    mo: { c: 'IST', n: 'The Irish Session Tunebook (John Mortensen, 2011)', abc: 'solo el orden de sus sets' },
    ca: { c: 'CAN', n: 'Canciones, de cancioneros y otros libros', abc: 'letra y melodía solo de las de dominio público; de las demás, ficha' }
  };
  /* libros de canciones y de lectura: abreviatura, título, qué trae de cada canción */
  const LIB = {
    CL: ['The Irish Songbook, de The Clancy Brothers y Tommy Makem', 'letra, melodía y arreglo para piano y guitarra'], IS: ['Irish Sheet Music With Chords And Bass (PDF)', 'letra, melodía, bajo y acordes'],
    BK: ['Irish Songs, arreglos de Kenneth Baker', 'letra y arreglo para órgano, con acordes', 'Irish Songs (Kenneth Baker)'], AL: ['Traditional Irish Favourites, for keyboard', 'letra y arreglo para teclado, con acordes'],
    BJ: ['Irish Pub Songs for the 5-String Banjo, de Kelly J. Griner', 'letra y tablatura de banjo, con acordes'], PB: ['Irish Pub Songs, de Hal Leonard', 'letra, melodía y acordes; el libro digital no lleva páginas'],
    CD: ['Craobh Dugan Seisiún Tunebook v4.2', 'melodía o letra, con acordes'], KSS: ['King Street Sessions Tunebook', 'melodía con acordes'], RB: ['The Red Book, 2ª edición', 'melodía con acordes'],
    MOF: ['The Minstrelsy of Ireland, de Alfred Moffat, 4ª edición', 'letra, melodía y arreglo para piano, con notas'], WAL: ["Walton's Treasury of Irish Songs and Ballads", 'solo letra'],
    DOV: ['Popular Irish Songs, de Dover (1992)', 'hojas sueltas originales de voz y piano'], LI: ['Little Irish Songbook, de Chronicle Books (1992)', 'letra, melodía y acordes'],
    APP: ['Irish Songs, de Appletree Press (2008)', 'letra, melodía y acordes', 'Irish Songs (Appletree Press)'], HL: ['Irish Songs, de Hal Leonard (2009)', 'letra y acordes de guitarra', 'Irish Songs (Hal Leonard)'],
    BE: ['The Best Irish Songs in the World, de Peter Evans y Paul Honey', 'letra, melodía y arreglo para piano, con acordes'], FAM: ['Famous Irish Songs, de Armin Woods y Stefan Kohl', 'letra, melodía y acordes'],
    SGA: ["Patrick Breathnach, Songs of the Gael, primera serie (Dublín, 1922)", "letra y melodía en sol-fa"],
    SGD: ["Patrick Breathnach, Songs of the Gael, cuarta serie (Dublín, 1922)", "letra y melodía en sol-fa"],
    ISB: ["Alfred Perceval Graves, The Irish Song Book, 2ª edición (1895)", "letra y melodía"],
    GLE: ["T. S. Gleadhill, Songs of the British Isles (hacia 1890)", "letra, melodía y arreglo para piano"],
    SSS: ["The Scottish Students' Song Book (1897)", "letra, melodía y arreglo para piano"],
    GOL: ["The Golden Book of Favorite Songs (Chicago, 1915 y 1923; reimpresión de 1946)", "letra y melodía a cuatro voces"],
    HOW: ["Howe's Songs of Ireland (Boston, hacia 1860)", "letra y melodía"],
    HEA: ["Heart Songs (Boston, 1909)", "letra, melodía y arreglo para piano"],
    HUG: ["Herbert Hughes, Irish Country Songs, tomo I (1909)", "letra y melodía, con arreglo para piano que aquí no está"],
    SHA: ["Cecil J. Sharp, English Folk-Chanteys (1914)", "letra, melodía y arreglo para piano"],
    TER: ["Richard Runciman Terry, The Shanty Book, parte I (1921)", "letra, melodía y arreglo para piano"],
    ONM: ["O'Neill's Music of Ireland (Chicago, 1903)", "solo la melodía, sin acordes"],
    KIS: ["Kingston Irish Slow Session Tune Book (Harp of Tara, 2013)", "melodía con acordes"],
    NAS: ["The Irish National Songster (Nueva York, 1892)", "solo letra"],
    HYL: ["Hyland's Mammoth Hibernian Songster (Chicago, 1901)", "solo letra"],
    LMX: ["John A. Lomax, Cowboy Songs and Other Frontier Ballads (1910)", "solo letra de esta canción"],
    OCO: ["Manus O'Conor, Old-Time Songs and Ballads of Ireland (Nueva York, 1901)", "solo letra"],
    FLY: ["Michael Cassius Dean, Flying Cloud (1922)", "solo letra"],
    PND: ["Louise Pound, American Ballads and Songs (1922)", "solo letra"],
    MCK: ["W. Roy Mackenzie, Ballads and Sea Songs from Nova Scotia (1928)", "solo letra de esta canción"],
    SBG: ["Carl Sandburg, The American Songbag (1927)", "letra y melodía, con arreglo para piano que aquí no está"],
    WHA: ["W. B. Whall, Sea Songs and Shanties (1920)", "letra y melodía"],
    JFS: ["Journal of the Folk-Song Society, tomo I, n.º 5 (1904)", "letra y melodía"],
    TIP: ["It's a Long, Long Way to Tipperary, hoja suelta (Feldman, 1912)", "letra, melodía y arreglo para piano"],
    MMC: ["Mother Machree, hoja suelta (Witmark, 1910)", "letra, melodía y arreglo para piano, con acordes"],
    LAR: ["Little Annie Rooney, hoja suelta (1889)", "letra, melodía y arreglo para piano"],
    MGN: ["Mary's a Grand Old Name, hoja suelta (F. A. Mills, 1905)", "letra, melodía y arreglo para piano"],
    CBS: ["Canadian Boat Song, hoja suelta (Oliver Ditson, Boston)", "letra, melodía y arreglo para piano"],
    EMI: ['The Ernest Newton Community Song Book', 'letra, melodía y arreglo para piano'],
    JOA: ['P. W. Joyce, Ancient Irish Music (1873)', 'melodía con arreglo para piano, y letra en algunas'], JOF: ['P. W. Joyce, Old Irish Folk Music and Songs (1909)', 'letra y melodía, sin acordes'],
    HRD: ['David Herd, The Ancient and Modern Scots Songs (1769)', 'solo letra'], SHI: ['Hugh Shields, Narrative Singing in Ireland (1993)'],
    CRO: ['Tadhg Crowley, How to Play the Irish Uilleann Pipes (1936, reimpreso en 1974)'], SKY: ['Patrick Sky, The Chanter Reed (2003)'],
    SITM: ['Aloys Fleischmann (ed.), Sources of Irish Traditional Music, c. 1600-1855, tomo II', 'melodía de la edición antigua'],
    300: ['Grey Larsen, 300 Gems of Irish Music for All Instruments'], MII: ["Mark Fitzgerald y John O'Flynn (eds.), Music and Identity in Ireland and Beyond (2014)"], MCN: ['Richard Parfitt, Musical Culture and the Spirit of Irish Nationalism, 1848-1972'],
    GTS: ['Susan H. Motherway, The Globalization of Irish Traditional Song Performance (2013)'], OTA: ['Rosemary Day, On the Air: 100 Years of Irish Radio (2026)'],
    BRN: ['Helen Brennan, The Story of Irish Dance (1999; edición digital de Lyons Press, 2022, sin páginas)'], MKR: ['Simon McKerrell, Focus: Scottish Traditional Music (Routledge, 2016)'], EVI: ["Lelia Ruckenstein y James A. O'Malley, Everything Irish (2003)"],
    UKE: ['Irish Ukulele Songbook, de Hal Leonard (2018)', 'letra, melodía y acordes para ukelele; el libro digital no lleva páginas'],
    DGR: ["Paul de Grae, O'Neill Commentary (revisión del 15 de julio de 2026)"], CRE: ['Ceol Rince na hÉireann, de Breandán Breathnach y Jackie Small, tomos I a V, por el índice de Deirdre Sullivan y Paul de Grae (2012)'], SCH: ['Archive of Tunes, índice de libros de Jack Schroevers y Anneke Eijkelboom']
  };
  const ORDEN = ['yo', 'll', 's', 'tt', 'cd', 'rb', 'nh', 'ks', 'ki', 'ph', 'fs', 'px', 'pp', 'ps', 'pm', 'jw', 'sc', 'fc', 'bb', 'tr', 'je', 'br', 'as', 'nd', 'ob', 'ms', 'on', 'ry', 'od', 'ws', 'of', 'ke', 'ko', 'at', 'nm', 'ai', 'lv', 'hy', 'pt', 'jy', 'jo', 'hb', 'sk', 'gw', 'bw', 'hu', 'iz', 'ad', 'bf', 'vm', 'xm', 'co', 'nc', 'pc', 'ca'];
  const TIPOS = {
    reel: 'Reel', jig: 'Jig', 'slip jig': 'Slip jig', hornpipe: 'Hornpipe', polka: 'Polka', slide: 'Slide', waltz: 'Vals', march: 'Marcha',
    air: 'Air', mazurka: 'Mazurka', schottische: 'Schottische', 'two-step': 'Two-step', polska: 'Polska', barndance: 'Barndance', strathspey: 'Strathspey',
    fling: 'Fling', carol: 'Villancico', 'muiñeira': 'Muiñeira', song: 'Canción', dance: 'Danza', 'set dance': 'Set dance', clog: 'Clog', otro: 'Otro'
  };
  const PLURAL = {
    reel: 'Reels', jig: 'Jigs', 'slip jig': 'Slip jigs', hornpipe: 'Hornpipes', polka: 'Polkas', slide: 'Slides', waltz: 'Valses', march: 'Marchas',
    air: 'Airs', mazurka: 'Mazurkas', schottische: 'Schottisches', 'two-step': 'Two-steps', polska: 'Polskas', barndance: 'Barndances', strathspey: 'Strathspeys',
    fling: 'Flings', carol: 'Villancicos', 'muiñeira': 'Muiñeiras', song: 'Canciones', dance: 'Danzas', 'set dance': 'Set dances', clog: 'Clogs', otro: 'Otros'
  };
  const MODOS = { '': 'mayor', m: 'menor', dor: 'dórico', mix: 'mixolidio', phr: 'frigio', lyd: 'lidio', loc: 'locrio' };
  /* tempos por defecto, en pulsos por minuto: [estudio, sesión]. Los de los libros Session 1 a 10; el resto, propuesta */
  const TEMPO = {
    reel: [160, 200], jig: [96, 120], 'slip jig': [93, 116], hornpipe: [118, 148], polka: [112, 140], slide: [106, 132], waltz: [140, 156], mazurka: [144, 162],
    march: [92, 112], air: [60, 76], schottische: [120, 148], 'two-step': [100, 120], polska: [100, 116], barndance: [130, 160], strathspey: [96, 120], fling: [130, 160],
    carol: [84, 104], 'muiñeira': [96, 116], song: [92, 112], dance: [104, 126], 'set dance': [96, 120], clog: [118, 148], otro: [100, 120]
  };
  const D = { listo: false, tunes: [], id: new Map(), fam: new Map(), sets: [], setId: new Map(), programas: [], rejillas: [], comun: {}, rel: new Map(), enSets: new Map(), letra: new Map() };

  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9#]+/g, ' ').trim();
  const RUTAS = [['data/lola.json', 't'], ['data/sesiones-abc.json', 't'], ['data/top30.json', 't'], ['data/cd.json', 't'], ['data/rb.json', 't'], ['data/nh.json', 't'], ['data/navidad.json', 't'], ['data/fichas.json', 't'], ['data/cancionero.json', 't'],
    ['data/sets.json', 'sets'], ['data/programas.json', 'programas'], ['data/rejillas.json', 'rejillas'], ['data/relaciones.json', 'rel'], ['data/kss-datos.json', 'kss'], ['data/orden.json', 'orden'], ['data/comun.json', 'comun']];

  /* estos libros son la mayor parte de la biblioteca: llegan con la página ya abierta */
  const FONDO = ['data/kss.json', 'data/kingston.json', 'data/foinn.json', 'data/nottingham.json', 'data/hardy.json', 'data/sueltas.json', 'data/oneill.json', 'data/ryan.json', 'data/antiguos.json', 'data/cancionero-mas.json', 'data/propuestas.json', 'data/relaciones-antiguos.json', 'data/facetas.json'];

  async function traer(url, sube) {
    const r = await fetch(root.Primero.ver(url)); if (!r.ok) throw new Error(url + ': ' + r.status);
    if (!r.body || !r.body.getReader) { const t = await r.text(); sube(t.length); return JSON.parse(t); }
    const rd = r.body.getReader(), tr = []; let n = 0;
    for (; ;) { const { done, value } = await rd.read(); if (done) break; tr.push(value); n += value.length; sube(value.length); }
    const u = new Uint8Array(n); let p = 0; for (const c of tr) { u.set(c, p); p += c.length; }
    return JSON.parse(new TextDecoder().decode(u));
  }
  const respira = () => root.scheduler && root.scheduler.yield ? root.scheduler.yield() : new Promise(r => setTimeout(r));
  D.cargar = async function (avance) {
    let b = 0; const up = n => { b += n; avance && avance(b); };
    const R = await Promise.all(RUTAS.map(([u]) => traer(u, up))); if (root.I18N) R.forEach(x => root.I18N.datos(x)); /* solo en la edición inglesa: notas y fuentes de los tunes */
    R.forEach((x, i) => { const k = RUTAS[i][1]; if (k === 't') D.tunes.push(...x); else if (k === 'rel') for (const [a, z, s, t] of x) { en(D.rel, a).push({ id: z, s, t }); en(D.rel, z).push({ id: a, s, t }); } else D[k] = x; });
    let t = performance.now(); for (const o of D.tunes) { meter(o); if (performance.now() - t > 12) { await respira(); t = performance.now(); } } /* a trozos, para que la página responda mientras tanto */
    for (const s of D.sets) { D.setId.set(s.id, s); s.t.forEach((t, i) => en(D.enSets, t).push([s.id, i])); }
    for (const c of D.tunes) if (c.b === 'co' && c.mel) { c.f = D.familia(D.id.get(c.mel)); en(D.fam, c.f).push(c.id); }
    ponLetra(); await respira();
    D.listo = true;
  };
  /* de dónde y de qué siglo es cada tune según las fuentes (facetas.json, lo calcula node/facetas.js). Llega con el resto de la biblioteca */
  D.facetas = {};
  D.PAISES = { ie: 'Irlanda', sc: 'Escocia', en: 'Inglaterra', wa: 'Gales', bz: 'Bretaña', as: 'Asturias, León y Galicia', fr: 'Francia', us: 'Estados Unidos', ca: 'Canadá', no: 'Países nórdicos', ot: 'Otros lugares', x: 'Sin dato' };
  D.SIGLOS = { 17: 'Siglo XVII o antes', 18: 'Siglo XVIII', 19: 'Siglo XIX', 20: 'Siglo XX', 21: 'Siglo XXI', 0: 'Sin fecha' };
  D.paises = o => { const v = D.facetas[D.familia(o)]; return v && v[0] ? v[0].split(' ') : ['x']; };
  D.siglo = o => { const v = D.facetas[D.familia(o)]; return String(v && v[1] || 0); };
  /* qué canciones se cantan con la melodía de cada tune */
  const ponLetra = () => { D.letra.clear(); for (const c of D.tunes) if (c.b === 'ca' && c.mel) for (const f of new Set(c.mel.filter(i => D.id.has(i)).map(i => D.familia(D.id.get(i))))) en(D.letra, f).push(c.id); };
  D.completo = false;
  D.cargarFondo = async function () {
    const R = await Promise.all(FONDO.map(u => traer(u, () => { }))), FA = R.pop(), L = R.pop(), PR = R.pop(); if (root.I18N) R.forEach(x => root.I18N.datos(x));
    let t = performance.now(); for (const x of R) for (const o of x) { if (D.id.has(o.id)) continue; D.tunes.push(o); meter(o); if (performance.now() - t > 12) { await respira(); t = performance.now(); } }
    for (const [a, z, s, k] of L) { en(D.rel, a).push({ id: z, s, t: k }); en(D.rel, z).push({ id: a, s, t: k }); }
    D.ponPropuestas(PR); ponLetra(); D.facetas = FA; D.melodias = null; D.completo = true;
  };
  /* tunes ingleses: un apartado propio. Solo se piden al entrar en él, o si hace falta uno suyo, y no se mezclan con los demás: no están en D.tunes, así que no salen en la lista, ni en las cuentas, ni en las parejas */
  D.ingleses = []; D.testigos = {}; D.conIngleses = false; let pidiendo = null;
  D.deIngles = o => !!o && o.gb === 1;
  D.cargarIngleses = () => pidiendo || (pidiendo = Promise.all(['data/ingleses.json', 'data/ingleses-mas.json'].map(u => traer(u, () => { }))).then(async ([L, M]) => {
    if (root.I18N) root.I18N.datos(L); let t = performance.now();
    for (const o of L) { o.gb = 1; if (o.st) o.t = 'Sin título' + o.t.slice(8); if (!D.id.has(o.id)) { D.ingleses.push(o); meter(o); } if (performance.now() - t > 12) { await respira(); t = performance.now(); } }
    for (const [a, z, s] of M.rel) { en(D.rel, a).push({ id: z, s, t: 'v' }); en(D.rel, z).push({ id: a, s, t: 'v' }); }
    D.ponPropuestas(M.ac); D.testigos = M.te; for (const f in M.te) D.orden[f] = new Set(M.te[f].map(x => x[1])).size;
    for (const o of D.ingleses) { const f = D.familia(o); D.facetas[f] = ['en', Math.max(17, Math.floor(((M.te[f] ? M.te[f][0][0] : D.id.get(f).an) - 1) / 100) + 1)]; }
    D.conIngleses = true;
  }).catch(e => { pidiendo = null; throw e; }));
  /* acordes propuestos para las partituras que no los traen (armonia/propone.js). Se escriben en el ABC solo al abrir el tune; `abc0` guarda la música tal como viene */
  D.sinProp = false;
  D.crudo = o => { const c = {}; for (const k in o) if (k !== 'abc') c[k] = o[k]; c.abc = o.abc0 || o.abc; return c; };
  D.ponPropuestas = P => {
    for (const id in P) {
      const o = D.id.get(id); if (!o || !o.abc || o.abc0) continue; const cruda = o.abc; let hecha; o.abc0 = cruda;
      Object.defineProperty(o, 'abc', { enumerable: true, configurable: true, set(v) { Object.defineProperty(o, 'abc', { value: v, writable: true, enumerable: true, configurable: true }); }, get() {
        if (D.sinProp) return cruda; if (hecha !== undefined) return hecha;
        const [n, ...L] = P[id].split(' '); let a = 0; const cab = D.abcCorto({ m: o.m, l: o.l, k: o.k, abc: cruda }), t = Abc.pones(cab, L.map(x => { const m = /^(\d+)(.+)$/.exec(x); return [a += +m[1], m[2]]; }), +n);
        return hecha = t ? t.slice(Abc.splitHeader(t).bodyAt).replace(/\n$/, '') : cruda;
      } });
    }
  };
  D.propuesta = o => !!o && !!o.abc0 && !D.sinProp && o.abc !== o.abc0;
  const en = (m, k) => { let v = m.get(k); if (!v) m.set(k, v = []); return v; };
  /* un mismo autor sale escrito de varias maneras en los libros: aquí se junta para buscar y para contar, sin tocar lo impreso */
  const AUT = [[/carolan/i, "Turlough O'Carolan"], [/finbarr? dwyer/i, 'Finbarr Dwyer'], [/al[ai]s[dt]a?ir fraser/i, 'Alasdair Fraser'], [/se[aá]n ryan/i, 'Seán Ryan'], [/paddy fah?e?y/i, 'Paddy Fahey'], [/brendan mcglinche?y/i, 'Brendan McGlinchey'], [/tommy potts/i, 'Tommy Potts'], [/andy de ?jarlis/i, 'Andy DeJarlis'], [/franci?e (dearg|byrne)|francis .*dearg/i, 'Francie Dearg Byrne'], [/pat (shuldham )?shaw/i, 'Pat Shaw'], [/bob mcquillen/i, 'Bob McQuillen'], [/peter yarensky/i, 'Peter Yarensky']];
  D.autor = c => { const a = AUT.find(([r]) => r.test(c || '')); return a ? a[1] : String(c || '').replace(/^attributed to\s+/i, '').replace(/\s*\([^)]*\)\s*$/, ''); };
  function meter(o) {
    D.id.set(o.id, o);
    const base = o.t.replace(/\s*\([^)]*\)\s*$/, '');
    o._t = norm(o.t); o._x = norm([o.t, o.t0, ...(o.alt || []), o.c, o.c ? D.autor(o.c) : '', o.v].join(' ')); o._o = norm(base).replace(/^(the|an|a) /, '');
    if (!(o.b === 'co' && o.mel)) en(D.fam, D.familia(o)).push(o.id);
  }
  D.familia = o => o.f || o.id;
  /* versión que ha pasado otra persona y que aún no se ha guardado como propia */
  D.ajena = o => o.b === 'yo' && !!root.Guardar && Guardar.compart.tunes.has(o.id) && !Guardar.tunes.has(o.id);
  /* versiones propias: se añaden como una versión más de la familia de su original */
  D.ponMias = function (lista) {
    for (const o of D.tunes.filter(o => o.b === 'yo')) { D.id.delete(o.id); const f = D.fam.get(D.familia(o)); if (f) f.splice(f.indexOf(o.id), 1); }
    D.tunes = D.tunes.filter(o => o.b !== 'yo');
    for (const m of lista) {
      const o = Object.assign({}, m, { b: 'yo' }), org = m.base && D.id.get(m.base);
      if (org) o.f = D.familia(org); if (org && org.le) o.le = org.le;
      try { const R = Abc.parse(D.abc(o)); o.q = Abc.roundLen(R); const ps = R.ev.flatMap(e => e.p); if (org && org.sy && R.ev.filter(e => !e.rest).length === org.sy.length) o.sy = org.sy; o.rg = ps.length ? [Math.min(...ps), Math.max(...ps)] : null; if (R.bars.some(b => b.chords.length)) o.h = 1; } catch (e) { /* se muestra con aviso en su ficha */ }
      D.tunes.push(o); meter(o);
    }
  };
  /* la más común va siempre la primera (node/comun.js dice cuál es y por qué); después, la propia, las demás con partitura y, al final, lo que solo es ficha */
  const puesto = o => { if (o.b === 'yo') return 0.5; const C = D.comun[D.familia(o)], i = C ? C.indexOf(o.id) : -1; return i >= 0 ? i : (o.abc0 || o.abc) && o.b !== 'ca' ? 50 : 100; };
  D.versiones = function (o) { return (D.fam.get(D.familia(o)) || [o.id]).map(i => D.id.get(i)).filter(Boolean).map(v => [puesto(v), v]).sort(([p, a], [q, b]) => p - q || ORDEN.indexOf(a.b) - ORDEN.indexOf(b.b) || (a.vol || 0) - (b.vol || 0) || (a.pg > b.pg ? 1 : -1)).map(x => x[1]); };
  /* solo se puede hablar de «la más común» donde hay tres partituras o más: con dos no hay mayoría */
  D.esComun = o => { const C = D.comun[D.familia(o)]; return !!C && C.length > 2 && !(D.comun._acordes || {})[D.familia(o)] && C.find(i => D.id.has(i) && (D.id.get(i).abc0 || D.id.get(i).abc)) === o.id; };
  D.parecido = (a, b) => { const r = (D.rel.get(a.base || a.id) || []).find(x => x.id === (b.base || b.id)); return r ? r.s : null; };

  /* cuadernos y libros de la British Folk Database */
  D.BFD = {
    PLA: "Playford, The English Dancing Master",
    HA: "Henry Atkinson, manuscrito, Northumberland",
    BRAY: "Thomas Bray, Country Dances",
    PFD: "Playford's Dancing Master, vol. 2",
    TBE: "Thomas Bennet, manuscrito",
    WRI3: "D. Wright, An Extraordinary Collection",
    MAR: "T. Marsden, A Collection of Original Lancashire Hornpipes",
    WAL3: "J. Walsh, Third Book of the Most Celebrated Jiggs",
    WRI: "Wright's Compleat Collection of Celebrated Country Dances",
    KBR: "Kitty Bridges, A Collection of Country Dances",
    WCD: "Walsh, The Compleat Country Dancing Master",
    JJ1: "J. Johnson, Choice Collection, vol. 1",
    JJ2: "J. Johnson, Choice Collection, vol. 2",
    JJ3: "J. Johnson, Choice Collection, vol. 3",
    JJ4: "J. Johnson, Choice Collection, vol. 4",
    JJ5: "J. Johnson, Choice Collection, vol. 5",
    JJ6: "J. Johnson, Choice Collection, vol. 6",
    JJ8: "J. Johnson, Choice Collection, vol. 8",
    RU1: "Rutherford, Country Dances, vol. 1",
    RU2: "Rutherford, Country Dances, vol. 2",
    RUS: "Rutherford, Select Country Dances",
    CAH58: "Cahusac, 24 Country Dances (1758)",
    CAH09: "Cahusac, 24 Country Dances (1809)",
    PRE03: "Preston's 24 Country Dances (1803)",
    PRE01: "Preston's 24 Country Dances (1801)",
    ALX: "Alexander's 50 New Scotch and Irish Reels and Hornpipes",
    SEN: "Humphrey Senhouse, manuscrito, Cumberland",
    THF: "Thompson, The Compleat Tutor for the Fife",
    T92: "Thompson, 24 Country Dances (1792)",
    THO: "Thompson's Compleat Collection of 200 Country Dances",
    ASH: "Manuscrito de Ashover, Derbyshire",
    BAR: "Joseph Barnes, manuscrito, Carlisle",
    COW: "T. Cowper, manuscrito, Westmorland",
    CLK: "William Clarke, manuscrito, Lincoln",
    COO: "Benjamin Cooke, manuscrito",
    BIG: "James Biggins, manuscrito, Leeds",
    RAN: "W. Randall, Country Dances (1776)",
    VWM: "Manuscrito anónimo de la Vaughan Williams Memorial Library",
    YAR: "Yarker, manuscrito, Cumbria",
    DIX: "T. J. Dixon, manuscrito, Lincolnshire",
    JMP: "John Miller, manuscrito para pífano, Perth",
    MIT: "William Mittell, manuscrito, Kent",
    LIT: "William Litten, manuscrito",
    SHR: "Manuscritos de Shropshire",
    BLW: "Bland y Weller, 24 Country Dances (1803)",
    GOU: "Goulding, 24 Country Dances",
    HAR: "R. Harrison, manuscrito, Cumbria",
    SAN: "Thomas Sands, manuscrito, Lincolnshire",
    CAL: "William Calvert, manuscrito, Yorkshire",
    CAR: "Manuscrito anónimo, Carlisle",
    BET: "Matthew Betham, manuscrito, Cumbria",
    TWC: "Thomas Wilson, Companion to the Ball Room",
    SUR: "C. J. Surtees, manuscrito, Durham",
    BLK: "Blackman, A Selection of the Most Favourite Hornpipes",
    STA: "Manuscrito anónimo, Staffordshire",
    COC: "Manuscrito anónimo, Northumberland, colección Cocks",
    BRO: "Familia Browne, manuscritos, Lake District",
    BUT: "John Buttrey, manuscrito, Lincolnshire",
    TAI: "T. Tait, manuscrito, Lincolnshire",
    CLA: "John Clare, manuscritos, Helpston",
    FOX: "C. J. Fox, manuscrito, Yorkshire",
    SAI: "James Sailes, manuscrito, Lincolnshire",
    SPE: "George Spencer, manuscrito, Leeds",
    WIS: "Lionel Winship, manuscrito, Northumberland",
    BUR: "Joshua Burnett, manuscrito, Yorkshire",
    WIN: "Familia Winder, manuscritos, Lancashire",
    IRW: "William Irwin, manuscritos, Lake District",
    DAL: "R. Dalton, manuscrito, Sheffield",
    HOL: "Edward Holmes, manuscrito, Yorkshire",
    BAT: "John Baty, manuscrito, Northumberland",
    LEA: "Lawrence Leadley, manuscrito, Yorkshire",
    LIS: "W. H. Lister, manuscrito, Durham",
    NIC: "John Nichol, manuscrito, Northumberland",
    GRE: "W. T. Green, manuscrito, Morpeth",
    TIL: "William Tildesley, manuscrito, Lancashire",
    WES: "T. Westrop, 120 Country Dances",
    STB: "Henry Stables, manuscrito, Cumbria",
    WAT: "George Watson, manuscrito, Norfolk",
    CRA: "Craig's Empire Collection of Hornpipes",
    KID: "Colección de hornpipes de Frank Kidson",
    MAL: "John Malchair, manuscrito, Oxford",
    MOO: "John Moore, manuscritos, Shropshire",
    URB: "Urbani y Liston, A Selection of Scotch, English, Irish and Foreign Airs",
    TH24: "Thompson, 24 Country Dances",
    ST24: "Straight y Skillern, 24 Country Dances",
    SK24: "Skillern, 24 Country Dances",
    PR24: "Preston, 24 Country Dances",
    BTN: "Button y Whitaker, 24 Country Dances",
    SBG: "Sabine Baring-Gould, manuscritos, Devon y Cornualles",
    HAM: "Hermanos Hammond, manuscritos, Dorset",
    RVW: "Ralph Vaughan Williams, cuadernos de recogida",
    DX2: "Papeles de la familia Dixon, manuscrito, Lincolnshire",
    GIB: "Joshua Gibbons, manuscrito, Lincolnshire",
    GIL: "William Henry Giles, manuscrito, Oxfordshire",
    MOJ: "John W. Moore, manuscrito, Tyneside",
    NUT: "James Nuttall, manuscrito, Lancashire",
    OWE: "Robert Dale Owen, manuscrito de 1826",
    TEN: "Eliza Tennyson, manuscrito, Lincolnshire"
  };
  /* licencia que la página de Breizh Partitions pone en cada partitura */
  D.LICBR = { by: ['CC BY 3.0', 'by/3.0'], 'by-sa': ['CC BY-SA 3.0', 'by-sa/3.0'], 'by-nc-sa': ['CC BY-NC-SA 3.0', 'by-nc-sa/3.0'], dp: ['dominio público', ''] };
  D.libroBfd = o => D.BFD[o.col] || '';
  /* de quién es la edición de una partitura y con qué condiciones: va al pie de todo lo que se descarga */
  D.credito = function (o) {
    if (o && o.b === 'ca') return o.le && o.mu ? [...new Set([...o.mu, ...(o.dl ? [o.dl] : [])].map(x => x[0]))].map(b => b + ': ' + LIB[b][0]).join('; ') + (o.abc ? '; solo letra y melodía, de dominio público' : '; solo la letra, de dominio público') + (!D.conAc(o) ? '' : D.acordesAqui(o) ? '; acordes de Atril [Propuesta]' : '; acordes simplificados') : '';
    if (!o || !o.abc) return ''; if (o.b === 'yo') { const b = o.base && D.id.get(o.base), t = b ? D.credito(b) : ''; return t ? t + '; versión cambiada' : ''; }
    if (D.propuesta(o)) return D.credito(D.crudo(o)) + '; acordes propuestos por programa';
    const F = FUENTES[o.b], de = F.c + ': '; if (o.b === 'vm') return de + D.libroBfd(o) + '; ABC de ' + o.z + '; ' + F.z; if (F.z) return de + F.z + (o.cp ? '; copyright de la obra: ' + o.cp : ''); if (!F.dp && o.b !== 'br' && o.b !== 'as') return de + F.n;
    if (o.b === 'as') return de + 'AsturTrad (asturtrad.eu), n.º ' + o.pg + '; ' + o.z + '; CC BY-NC-SA 4.0; adaptado por Atril en 2026';
    if (o.b === 'br') return de + 'Breizh Partitions (partitions.bzh), n.º ' + o.pg + '; ' + [...new Set([o.z, o.ar].filter(Boolean))].map(x => x + '; ').join('') + D.LICBR[o.li][0] + '; melodía adaptada por Atril en 2026';
    if (o.b === 'bf') return de + 'British Folk Database, de Adam Deedman y Mathieu Barthet (doi.org/10.5281/zenodo.14692025), CC BY-NC 4.0; ' + D.libroBfd(o) + '; ABC de ' + (o.z || 'voluntarios') + '; adaptado por Atril en 2026';
    return de + F.n + (F.om === 2 ? ', dominio público; ABC leído a ojo del facsímil por Claude, un modelo de lenguaje, para Atril en 2026' : F.om ? ', dominio público; ABC leído del facsímil con un programa por Atril en 2026' : ', dominio público; ABC de ' + (o.z || 'voluntarios')) + (o.b === 'on' ? ", O'Neill's Project, GNU GPL 2 o posterior; adaptado por Atril en 2026" : o.b === 'ws' ? ', GNU GPL; adaptado por Atril en 2026' : '');
  };
  D.creditos = L => [...new Set(L.map(D.credito).filter(Boolean))];
  /* de dónde salen los acordes de una canción: del libro que los trae, o puestos aquí cuando solo trae la melodía */
  D.acordesAqui = o => !!o.ap || o.mu.every(x => /^(SITM|MOF|JOA|JOF)$/.test(x[0]));
  /* las letras de Walton's van sin música y sin acordes, como en el libro */
  D.conAc = (o, le) => !!o.abc || (le || o.le || []).some(e => e.some(p => p.slice(1).some(l => /\[/.test(l))));
  D.deAcordes = function (o) {
    if (!o || o.b !== 'ca' || !o.mu || !D.conAc(o)) return ''; if (D.acordesAqui(o)) return o.ap && /^(CD|KSS|KIS|MMC)$/.test(o.mu[0][0]) ? 'Acordes puestos aquí [Propuesta], no los del libro.' : 'Acordes puestos aquí [Propuesta]: el libro trae la melodía sin cifrar.';
    return 'Acordes a partir de ' + o.mu.filter(x => !/^(SITM|MOF|JOA|JOF)$/.test(x[0])).map(x => '[' + D.citaLib(x) + ']').join(', ') + ', simplificados.';
  };

  /* texto ABC completo */
  D.abc = function (o, x) {
    x = x || 1; const h = ['X:' + x, 'T:' + o.t]; for (const a of o.alt || []) h.push('T:' + a);
    if (D.propuesta(o)) h.push('N:Acordes propuestos por programa [Propuesta]; no son de la fuente');
    if (o.c) h.push('C:' + o.c); if (o.or) h.push('O:' + o.or.join(', ')); if (o.fu) h.push('S:' + o.fu.join('; ')); if (o.src) h.push('S:' + o.src.replace(/\n/g, ' ')); if (o.nt) h.push('N:' + o.nt); if (o.cp) h.push('N:Copyright ' + o.cp); if (o.b !== 'yo') h.push('B:' + D.cita(o)); if (o.b === 'll') for (const a of o.n || []) h.push('N:' + a); if (o.b === 'ca' && o.abc) h.push('N:' + D.deAcordes(o)); if (o.r && o.r !== 'otro') h.push('R:' + o.r); if (o.b === 'on') h.push('Z:' + (o.z ? o.z + ', ' : '') + "O'Neill's Project, 1997-2000, GNU GPL 2 o posterior; adaptado por Atril en 2026"); else { if (o.z) h.push('Z:' + o.z + (o.b === 'ws' ? ', GNU GPL; adaptado por Atril en 2026' : '')); if (FUENTES[o.b] && FUENTES[o.b].z) h.push('Z:' + FUENTES[o.b].z); if (o.b === 'vm') h.push('S:' + D.libroBfd(o) + ', ' + o.an); if (o.b === 'br') h.push('Z:Breizh Partitions (partitions.bzh), ' + [o.ar ? 'arreglo de ' + o.ar : '', D.LICBR[o.li][0]].filter(Boolean).join(', ') + '; melodía adaptada por Atril en 2026'); if (o.b === 'as') { if (o.gr || o.rp) h.push('S:' + (o.gr || o.rp)); h.push('Z:AsturTrad (asturtrad.eu), CC BY-NC-SA 4.0; adaptado por Atril en 2026'); } if (o.b === 'bf') { h.push('S:' + D.libroBfd(o) + ', ' + o.an); h.push('Z:British Folk Database, de Adam Deedman y Mathieu Barthet, 2025, CC BY-NC 4.0; adaptado por Atril en 2026'); h.push('F:https://doi.org/10.5281/zenodo.14692025'); } if (o.u) h.push('F:' + o.u); }
    h.push('M:' + (o.m || '4/4'), 'L:' + (o.l || '1/8'), ...(o.tp ? ['Q:1/4=' + o.tp] : []), 'K:' + (o.k || 'C'));
    const t = h.join('\n') + '\n' + (o.abc || '') + '\n'; if (!o.sy) return t;
    /* con su letra: la primera estrofa bajo las notas y las demás al final */
    return Abc.words(t, o.sy).trimEnd() + '\n' + o.le.slice(1).map(D.estrofa).map(e => e.map(l => 'W:' + l).join('\n')).join('\nW:\n') + '\n';
  };
  D.esCan = o => o.b === 'ca' || !!o.le;
  /* una estrofa sin acordes, renglón a renglón */
  D.sinAc = l => l.replace(/\[[^\]]*\]/g, '').replace(/ {2,}/g, ' ').trim();
  D.estrofa = e => e.flatMap(p => p[0] === 2 ? ['(Estribillo)'] : p.slice(1).map(D.sinAc));
  /* cabecera mínima: la que se dibuja y se reproduce */
  D.abcCorto = o => `X:1\nM:${o.m || '4/4'}\nL:${o.l || '1/8'}\nK:${o.k || 'C'}\n${o.abc || ''}\n`;

  const PAG = o => o.pg ? (o.b === 'nd' ? ' ' : o.b === 'jw' || o.b === 'ms' || o.b === 'br' || o.b === 'as' || o.b === 'bb' ? ' n.º ' : ' p. ') + o.pg : '';
  D.clave = o => o.b === 's' ? 'S' + o.vol : o.b === 'fs' ? 'FSN' + o.vol : o.b === 'ms' ? 'TMR' + o.vol : FUENTES[o.b].c;
  D.cita = function (o) {
    if (o.b === 'yo') { const b = o.base && D.id.get(o.base); return b ? 'versión propia de ' + D.corta(b) : 'tune propio'; } if (o.b === 'co') return 'Concierto, n.º ' + o.pg;
    if (o.b === 'cd') { const s = (D.enSets.get(o.id) || []).find(x => D.setId.get(x[0]).b === 'cd'); return 'CD ' + (s ? 'set «' + D.setId.get(s[0]).n + '», ' : '') + 'p. ' + o.pg; }
    if (o.b === 'll') return 'LL set #' + o.set + ', p. ' + o.pg; const F = FUENTES[o.b]; if (o.b === 'bf' || o.b === 'vm') return F.c + ' ' + o.an + (o.pg ? ', ' + o.pg : ''); if (F && F.dp) return F.c + (o.vol ? ' vol. ' + o.vol + (o.pg ? ',' : '') : '') + (!o.pg ? '' : (/^(on|od|ws|ai|pt|jo|hu|iz|ad)$/.test(o.b) ? ' n.º ' : ' p. ') + o.pg);
    if (o.b === 'ca') return o.li.map(D.citaLib).join('; ');
    return D.clave(o) + PAG(o);
  };
  D.citaLib = ([b, p]) => /^(SITM|ONM|TER)$/.test(b) ? b + ' n.º ' + p : p ? b + ' p. ' + p : b;
  D.urlNmd = o => { const n = String(o.pg || '').replace(/ \d+$/, ''); return 'https://abc.sourceforge.net/NMD/nmd/' + ({ hornpipes: 'hpps', 'slip jigs': 'slip', Christmas: 'xmas' }[n] || n.toLowerCase().replace('reels ', 'reels')) + '.txt'; };
  D.corta = o => o.b === 'ca' ? D.citaLib(o.li[0]) + (o.li.length > 1 ? ' y ' + (o.li.length - 1) + ' más' : '') : o.b === 'yo' ? 'versión propia' : o.b === 'co' ? 'Concierto, n.º ' + o.pg : FUENTES[o.b].dp || o.b === 'vm' ? D.cita(o) : D.clave(o) + PAG(o);
  D.citaSet = s => s.b === 'yo' ? 'set propio' : s.b === 'ph' ? 'Paul Hardy, Sets Tunebook' : s.b === 'ms' ? 'TMR' + s.vol + ' n.º ' + s.pg : (s.b === 's' ? 'S' + s.vol : s.b === 'fs' ? 'FSN' + s.vol : FUENTES[s.b].c) + (s.b === 'cd' || s.b === 'ki' ? ' set «' + s.n + '»,' : '') + ' p. ' + s.pg;
  D.tono = function (k) { if (!k) return ''; const x = Abc.parseKey(k); return x.ok ? x.tonic + ' ' + MODOS[x.mode] : k; };
  D.tipo = r => TIPOS[r] || r || '';
  D.pulso = m => Abc.beatLen(m) === 3 ? 'negras con puntillo' : 'negras';
  /* en cuántos libros sale: los de más vienen contados, para que la lista no cambie de orden al llegar el resto */
  D.pop = f => { if (D.orden && D.orden[f]) return D.orden[f]; const s = new Set(); for (const i of D.fam.get(f) || []) { const o = D.id.get(i); if (o && o.b === 'ca') { for (const [b] of o.li) s.add(b); } else if (o && o.b !== 'yo' && o.b !== 'll') s.add(o.b === 'tt' ? 's' : o.b === 'od' || o.b === 'ws' ? 'on' : o.b); } if (D.kss && D.kss[f]) s.add('ks'); return s.size; };

  /* ---------- búsqueda ---------- */
  D.buscar = function (f) {
    const q = norm(f.q), pal = q ? q.split(' ') : [], out = [];
    /* las fichas del cancionero solo salen si se buscan o se piden */
    const conCanciones = pal.length || (f.tipos && f.tipos.has('song')) || (f.fuentes && f.fuentes.has('ca')) || (f.marcas && [...f.marcas].some(m => m !== 'abc'));
    for (const o of f.ing ? D.ingleses : D.tunes) {
      if (o.b === 'ca' && !conCanciones) continue;
      if (f.tipos && f.tipos.size && !f.tipos.has(o.r)) continue;
      if (f.tonos && f.tonos.size && !f.tonos.has(o.k || '')) continue;
      if (f.fuentes && f.fuentes.size && !f.fuentes.has(o.b)) continue;
      if (f.niveles && f.niveles.size && !f.niveles.has(String(o.ni))) continue;
      if (f.paises && f.paises.size && !D.paises(o).some(x => f.paises.has(x))) continue;
      if (f.siglos && f.siglos.size && !f.siglos.has(D.siglo(o))) continue;
      if (f.marcas && f.marcas.size && !pasa(o, f.marcas, f.estado)) continue;
      let p = 0;
      if (pal.length) {
        const x = o._x + ' ' + (f.enSet ? '' : nombresSet(o));
        if (!pal.every(w => x.includes(w))) continue;
        p = o._o.startsWith(q) || o._t.startsWith(q) ? 3 : o._t.includes(q) ? 2 : o._x.includes(q) ? 1.5 : pal.every(w => o._x.includes(w)) ? 1 : 0.3;
      }
      out.push([o, p]);
    }
    let filas;
    if (f.agrupar !== false) {
      const g = new Map();
      for (const [o, p] of out) { const k = D.familia(o); let r = g.get(k); if (!r) g.set(k, r = { f: k, rep: null, p: 0, n: 0 }); r.n++; if (p > r.p) r.p = p; if (!r.rep || rango(o, p) < rango(r.rep, r.rp)) { r.rep = o; r.rp = p; } }
      filas = [...g.values()];
      for (const r of filas) r.n = D.versiones(r.rep).length;
    } else filas = out.map(([o, p]) => ({ f: D.familia(o), rep: o, p, n: 1 }));
    const nombre = (a, b) => (a.rep._o < b.rep._o ? -1 : a.rep._o > b.rep._o ? 1 : 0);
    const cmp = { titulo: nombre, tipo: (a, b) => (a.rep.r < b.rep.r ? -1 : a.rep.r > b.rep.r ? 1 : nombre(a, b)), tono: (a, b) => ((a.rep.k || 'z') < (b.rep.k || 'z') ? -1 : (a.rep.k || 'z') > (b.rep.k || 'z') ? 1 : nombre(a, b)), libros: (a, b) => b.pop - a.pop || nombre(a, b), pagina: (a, b) => ORDEN.indexOf(a.rep.b) - ORDEN.indexOf(b.rep.b) || (a.rep.vol || 0) - (b.rep.vol || 0) || (+a.rep.pg || 0) - (+b.rep.pg || 0) || (a.rep.id < b.rep.id ? -1 : 1) }[f.orden || 'titulo'] || nombre;
    if (f.orden === 'libros') for (const r of filas) r.pop = D.pop(r.f);
    filas.sort((a, b) => (pal.length ? b.p - a.p : 0) || cmp(a, b));
    return filas;
  };
  /* la versión que representa a cada tune en la lista: la propia si la hay y, si no, la más común */
  const rango = (o, p) => { const C = D.comun[D.familia(o)], i = C ? C.indexOf(o.id) : -1; return (o.b === 'yo' ? -1 : i >= 0 ? i / 100 : 1 + ORDEN.indexOf(o.b) + ((o.abc0 || o.abc) ? 0 : 60)) - (p >= 2 ? 0.005 : 0); };
  const nombresSet = o => o._s || (o._s = (D.enSets.get(o.id) || []).map(([s]) => norm(D.setId.get(s).n)).join(' '));
  function pasa(o, m, est) {
    for (const k of m) {
      if (k === 'acordes' && !(o.h || o.g || o.nc)) return false;
      if (k === 'abc' && !(o.abc0 || o.abc)) return false;
      if (k === 'whistle' && !o.wh) return false;
      if (k === 'fav' && !est.fav[D.familia(o)]) return false;
      if (k === 'aprendo' && est.est[D.familia(o)] !== 1) return false;
      if (k === 'se' && est.est[D.familia(o)] !== 2) return false;
      if (k === 'comunes' && D.pop(D.familia(o)) < 3) return false;
      if (k === 'avisos' && !(o.w || o.n)) return false;
    }
    return true;
  }

  /* ---------- búsqueda por notas ---------- */
  D.melodias = D.melodiasIng = null;
  D.prepararMelodias = async function (avance, ing) {
    const cual = ing ? 'melodiasIng' : 'melodias'; if (D[cual]) return D[cual];
    const out = [], L = (ing ? D.ingleses : D.tunes).filter(o => o.abc0 || o.abc).map(D.crudo); let t = performance.now();
    for (let i = 0; i < L.length; i++) {
      const R = Abc.parse(D.abcCorto(L[i])), ps = []; let u = null;
      for (const e of R.ev) if (!e.rest) { const p = Math.max(...e.p); if (!(u && u.tie && u.v === p)) ps.push(p); u = { v: p, tie: e.tie }; }
      out.push({ id: L[i].id, p: ps });
      if (performance.now() - t > 24) { avance && avance(i / L.length); await new Promise(r => setTimeout(r)); t = performance.now(); }
    }
    return D[cual] = out;
  };
  /* distancia de edición entre los intervalos de la consulta y el mejor tramo de cada melodía */
  D.porNotas = function (ps, ing) {
    const q = []; for (let i = 1; i < ps.length; i++) q.push(ps[i] - ps[i - 1]);
    const m = q.length; if (m < 3) return [];
    const max = m < 6 ? 0 : m < 10 ? 1 : 2, best = new Map();
    for (const { id, p } of ing ? D.melodiasIng : D.melodias) {
      let prev = new Uint8Array(m + 1), cur = new Uint8Array(m + 1), mn = 99, at = 0;
      for (let i = 0; i <= m; i++) prev[i] = i;
      for (let j = 1; j < p.length; j++) {
        const d = p[j] - p[j - 1]; cur[0] = 0;
        for (let i = 1; i <= m; i++) { const c = prev[i - 1] + (Math.abs(q[i - 1] - d) % 12 === 0 ? (q[i - 1] === d ? 0 : 0.0) : 1); cur[i] = Math.min(c, prev[i] + 1, cur[i - 1] + 1); }
        if (cur[m] < mn) { mn = cur[m]; at = j; }
        const z = prev; prev = cur; cur = z;
      }
      if (mn <= max) { const o = D.id.get(id), f = D.familia(o), s = mn * 1000 + Math.min(at, 900); const b = best.get(f); if (!b || s < b.s) best.set(f, { f, rep: o, s, err: mn, at, n: D.versiones(o).length }); }
    }
    return [...best.values()].sort((a, b) => a.s - b.s).slice(0, 60);
  };

  /* duración de una vuelta en segundos */
  /* cuántas vueltas se ponen al añadir a un set: una canción, tantas como estrofas */
  D.vueltas = o => o && o.le && o.sy ? o.le.length : 3;
  D.vuelta = (o, bpm) => { if (!o.q) return null; const b = Abc.beatLen(o.m); return o.q / b * 60 / bpm; };
  /* un tune con tempo impreso (♩ por minuto) usa el suyo; en los compases ternarios el pulso es la negra con puntillo */
  /* un reel o un hornpipe escrito en 2/4 con semicorcheas lleva el mismo paso con la mitad de negras por minuto */
  D.mitad = o => /^2\/4/.test(o.m || '') && /^(reel|hornpipe|clog|strathspey|fling)$/.test(o.r) ? 0.5 : 1;
  D.tempo = (o, cual, pref) => { if (o.bp) return o.bp; if (o.tp) return o.tp * 2 / Abc.beatLen(o.m); const r = (pref && pref[o.r]) || TEMPO[o.r] || TEMPO.otro; return Math.round(r[cual === 'estudio' ? 0 : 1] * D.mitad(o)); };
  D.marcas = o => (TEMPO[o.r] || TEMPO.otro).map(x => Math.round(x * D.mitad(o)));
  D.FUENTES = FUENTES; D.LIB = LIB; D.TIPOS = TIPOS; D.PLURAL = PLURAL; D.TEMPO = TEMPO; D.MODOS = MODOS; D.ORDEN = ORDEN; D.norm = norm; D.en = en;
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.Datos = D;
})(typeof self !== 'undefined' ? self : this);
