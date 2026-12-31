/* ─────────────────────────────────────────────────────────────
   LA MÚSICA DE CADA LIBRO · los datos

   Una lista por libro y, para los que no tienen la suya, una por
   género. Así ningún libro se queda sin playlist.

   Cada canción es «título ~ artista ~ número ~ video»:

     · el NÚMERO es el suyo en el catálogo de Apple, y es la prueba de
       que existe. Se buscaron todas el 31-dic-2026; una canción nueva
       sin su número no se añade.
     · el VIDEO de YouTube es opcional. Con él la lista suena entera en
       su página, sin cuenta en ningún sitio.
   ───────────────────────────────────────────────────────────── */

/** «París era una Fiesta» → «paris-era-una-fiesta» */
export const slugDe = (texto) => String(texto ?? '')
  .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* título | autor | de qué va la música | canciones */
const LIBROS = [
  ['París era una Fiesta', 'Ernest Hemingway', 'El París de los años veinte: cabaret, jazz y cafés con lluvia en la ventana.', [
    "J'ai deux amours ~ Joséphine Baker ~ 422627218 ~ _h6GWWX6MQQ", 'Gymnopédie No. 1 ~ Erik Satie ~ 847718927 ~ eMnxjdGTK4w', "Let's Misbehave ~ Irving Aaronson ~ 322999764 ~ fQY_RIUBeK0",
    'Minor Swing ~ Django Reinhardt ~ 425025651 ~ WEZwBhlWacM', 'Parlez-moi d’amour ~ Lucienne Boyer ~ 1326232593 ~ rIAQWr34De0', 'Petite Fleur ~ Sidney Bechet ~ 494444176 ~ 4Ll32BOsGbw',
    'April in Paris ~ Ella Fitzgerald ~ 1759464979 ~ 3y6pwIPJMS0', 'La vie en rose ~ Édith Piaf ~ 726378511 ~ sDS5-gMj8hw']],
  ['El Arte de la Guerra', 'Sun Tzu', 'Tambores, calma y estrategia.', [
    'The Eternal Vow ~ Tan Dun ~ 445343887', 'Night Fight ~ Tan Dun ~ 1035012030', 'Mars, the Bringer of War ~ Holst ~ 283371994', 'Battle Without Honor or Humanity ~ Tomoyasu Hotei ~ 1443754981',
    'Time ~ Hans Zimmer ~ 380350246', 'Matsuri ~ Kitaro ~ 341229357', 'Eye of the Tiger ~ Survivor ~ 254685026']],
  ['La Casa de los Espíritus', 'Isabel Allende', 'Chile, la memoria de una familia y los que se quedaron en la casa.', [
    'Gracias a la vida ~ Violeta Parra ~ 1054693770', 'Volver a los 17 ~ Violeta Parra ~ 1054693773', 'Te recuerdo Amanda ~ Víctor Jara ~ 890614682', 'Alfonsina y el mar ~ Mercedes Sosa ~ 992104647',
    'Luchín ~ Víctor Jara ~ 890614677', 'Todo cambia ~ Mercedes Sosa ~ 779330720', 'Run Run se fue pa’l Norte ~ Violeta Parra ~ 1600028815', 'La llorona ~ Chavela Vargas ~ 1147227174']],
  ['Noches Blancas', 'Fiódor Dostoievski', 'San Petersburgo sin noche y un amor de cuatro días.', [
    'Vocalise ~ Rachmaninoff ~ 159368893', 'The Seasons June Barcarolle ~ Tchaikovsky ~ 1804841673', 'Clair de Lune ~ Debussy ~ 1660118795', 'Nocturne No. 2 in E-Flat Major ~ Chopin ~ 594180660',
    'Waltz No. 2 ~ Shostakovich ~ 1826022257', 'None but the Lonely Heart ~ Tchaikovsky ~ 1534702004', 'Moon River ~ Audrey Hepburn ~ 1892575638']],
  ['El Psicoanalista', 'John Katzenbach', 'Quince días, un reloj y alguien que te conoce demasiado.', [
    'Lux Aeterna ~ Clint Mansell ~ 41228839', 'Every Breath You Take ~ The Police ~ 1440882897', 'Angel ~ Massive Attack ~ 724466660', 'Climbing Up the Walls ~ Radiohead ~ 1097861841',
    'Hand Covers Bruise ~ Trent Reznor ~ 395740925', 'Paint It Black ~ The Rolling Stones ~ 1440745782', 'In the Air Tonight ~ Phil Collins ~ 1076779225']],
  ['Jaque al Psicoanalista', 'John Katzenbach', 'El juego empieza otra vez, y ya conoces las reglas.', [
    'Teardrop ~ Massive Attack ~ 724466700', 'Running Up That Hill ~ Kate Bush ~ 1675560578', 'Lux Aeterna ~ Clint Mansell ~ 41228839', 'Exit Music ~ Radiohead ~ 1097861833',
    'One Way or Another ~ Blondie ~ 1440929996', 'Seven Nation Army ~ The White Stripes ~ 1533513537', 'Roads ~ Portishead ~ 1440653203']],
  ['La Importancia de Llamarse Ernesto', 'Oscar Wilde', 'Té, sándwiches de pepino y mentiras muy bien vestidas.', [
    'Salut d’amour ~ Elgar ~ 346950656', 'Anything Goes ~ Cole Porter ~ 1827900114', 'Mad Dogs and Englishmen ~ Noël Coward ~ 639952691', 'The Blue Danube ~ Johann Strauss ~ 269412836',
    'Dedicated Follower of Fashion ~ The Kinks ~ 1436263035', "You're the Top ~ Cole Porter ~ 1661062401", 'Pizzicato Polka ~ Strauss ~ 1220420293']],
  ['Mi Historia', 'Michelle Obama', 'Del sur de Chicago a la Casa Blanca, con el soul que sonaba en casa.', [
    'Signed, Sealed, Delivered ~ Stevie Wonder ~ 1469582277', 'A Change Is Gonna Come ~ Sam Cooke ~ 1440495265', 'Respect ~ Aretha Franklin ~ 937107838', 'Golden ~ Jill Scott ~ 1452857331',
    'Higher Ground ~ Stevie Wonder ~ 1440807404', 'Move On Up ~ Curtis Mayfield ~ 29168235', 'At Last ~ Etta James ~ 1440839443', 'Superwoman ~ Alicia Keys ~ 294461791']],
  ['Los Cuatro Acuerdos', 'Miguel Ruiz', 'Para leer despacio y soltar.', [
    'Orinoco Flow ~ Enya ~ 305695424', 'Hoppípolla ~ Sigur Rós ~ 1447488851', 'Here Comes the Sun ~ The Beatles ~ 1441164589', 'Gracias a la vida ~ Mercedes Sosa ~ 992104648',
    'Three Little Birds ~ Bob Marley ~ 1469575900', 'Ong Namo ~ Snatam Kaur ~ 157278692', 'Weightless ~ Marconi Union ~ 571977598']],
  ['La Conjura de los Necios', 'John K. Toole', 'Nueva Orleans, sus bandas y un señor con gorra verde.', [
    'When the Saints Go Marching In ~ Louis Armstrong ~ 1632109961', 'Basin Street Blues ~ Louis Armstrong ~ 1426744224', 'Tipitina ~ Professor Longhair ~ 1453598720', 'Iko Iko ~ The Dixie Cups ~ 589315437',
    'Walking to New Orleans ~ Fats Domino ~ 1473646567', 'Such a Night ~ Dr. John ~ 1443654032', 'Do You Know What It Means to Miss New Orleans ~ Billie Holiday ~ 339549690', 'Blueberry Hill ~ Fats Domino ~ 1396312106']],
  ['Bartleby el Escribiente', 'Herman Melville', 'Una oficina gris, una ventana a un muro y preferir no hacerlo.', [
    'Gnossienne No. 1 ~ Erik Satie ~ 1793344522', 'Eleanor Rigby ~ The Beatles ~ 1642995456', 'Metamorphosis One ~ Philip Glass ~ 267427345', 'No Surprises ~ Radiohead ~ 1097861842',
    'The Sound of Silence ~ Simon & Garfunkel ~ 1463664862', 'I Am a Rock ~ Simon & Garfunkel ~ 192480546', 'Mad World ~ Gary Jules ~ 1829564210']],
  ['Maleficio', 'Stephen King', 'Una feria, una maldición y la cuenta atrás en la báscula.', [
    'Bad Moon Rising ~ Creedence Clearwater Revival ~ 1440955834', 'I Put a Spell on You ~ Screamin’ Jay Hawkins ~ 192698767', 'Season of the Witch ~ Donovan ~ 197974180', 'Gypsy ~ Fleetwood Mac ~ 1111749675',
    'People Are Strange ~ The Doors ~ 1622362932', 'Tubular Bells ~ Mike Oldfield ~ 1679420890', 'Pet Sematary ~ Ramones ~ 853504132', '(Don’t Fear) The Reaper ~ Blue Öyster Cult ~ 170587451']],
  ['Poemas', 'Edgar Allan Poe', 'Cuervos, amores perdidos y una vela a punto de apagarse.', [
    'Danse Macabre ~ Saint-Saëns ~ 98828027', 'Moonlight Sonata ~ Beethoven ~ 1790455481', 'Annabel Lee ~ Radio Futura ~ 283081542', 'Lullaby ~ The Cure ~ 1475934065',
    'The Raven ~ The Alan Parsons Project ~ 1434894450', 'Marche funèbre ~ Chopin ~ 677600127', 'Bela Lugosi’s Dead ~ Bauhaus ~ 1434914008']],
  ['Cuentos Completos Vol. I', 'Edgar Allan Poe', 'Para leer con la luz baja y la puerta cerrada.', [
    'Danse Macabre ~ Saint-Saëns ~ 98828027', 'The Tell-Tale Heart ~ The Alan Parsons Project ~ 6837056883', 'Toccata and Fugue in D Minor ~ Bach ~ 389168607', 'A Forest ~ The Cure ~ 1475933884',
    'Red Right Hand ~ Nick Cave ~ 1435811833', 'In the Hall of the Mountain King ~ Grieg ~ 547246591', 'Suspiria ~ Goblin ~ 385900860']],
  ['Cuentos Completos Vol. II', 'Edgar Allan Poe', 'Más pasillos oscuros, más corazones bajo el suelo.', [
    'The Cask of Amontillado ~ The Alan Parsons Project ~ 6837056884', 'Night on Bald Mountain ~ Mussorgsky ~ 1653478121', 'Spellbound ~ Siouxsie and the Banshees ~ 1450959089', 'Gnossienne No. 3 ~ Erik Satie ~ 1793344524',
    'Lux Aeterna ~ Clint Mansell ~ 41228839', 'Moonlight Sonata ~ Beethoven ~ 1790455481', 'This Is Halloween ~ Danny Elfman ~ 1440662847']],
  ['El Laberinto de los Espíritus', 'Carlos Ruiz Zafón', 'Barcelona entre la niebla y un cementerio lleno de libros.', [
    'Asturias ~ Albéniz ~ 1361664224', 'El Emigrante ~ Juanito Valderrama ~ 287446668', 'Mediterráneo ~ Joan Manuel Serrat ~ 266185625', 'Barcelona ~ Freddie Mercury ~ 6781081193',
    'Gran Vals ~ Tárrega ~ 1752630246', 'Recuerdos de la Alhambra ~ Tárrega ~ 1361663977', 'El cant dels ocells ~ Pau Casals ~ 930271541', 'Paraules d’amor ~ Joan Manuel Serrat ~ 266189217']],
  ['El Diablo en la Botella', 'R. L. Stevenson', 'Hawái, un deseo y un trato con trampa.', [
    'Over the Rainbow ~ Israel Kamakawiwoʻole ~ 6920394', 'Aloha Oe ~ Elvis Presley ~ 949550087', 'Sympathy for the Devil ~ The Rolling Stones ~ 1500643398', 'Cross Road Blues ~ Robert Johnson ~ 217292849',
    'The Devil Went Down to Georgia ~ Charlie Daniels ~ 206130413', 'Genie in a Bottle ~ Christina Aguilera ~ 1308542773', 'Hawaiian War Chant ~ Tommy Dorsey ~ 486084444']],
  ['El Conde de Montecristo', 'Alexandre Dumas', 'El mar de Marsella, una celda y una venganza servida muy despacio.', [
    'La mer ~ Charles Trenet ~ 692276390', 'Casta Diva ~ Maria Callas ~ 1775801115', 'La Gazza Ladra Overture ~ Rossini ~ 1452543466', 'Symphonie fantastique March to the Scaffold ~ Berlioz ~ 1764324983',
    'Lacrimosa ~ Mozart ~ 1165778427', 'Cry Me a River ~ Julie London ~ 716358233', 'Non, je ne regrette rien ~ Édith Piaf ~ 726380514', 'Viva la Vida ~ Coldplay ~ 1122773680']],
  ['Kioto', 'Yasunari Kawabata', 'Cerezos, kimonos y dos hermanas que se encuentran.', [
    'Rain ~ Ryuichi Sakamoto ~ 1488023159', 'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto ~ 1594654460', 'Haru no Umi ~ Michio Miyagi ~ 1332970769', 'Energy Flow ~ Ryuichi Sakamoto ~ 1717831052',
    'One Summer’s Day ~ Joe Hisaishi ~ 1498699302', 'Silk Road ~ Kitaro ~ 155824775', 'The Path of the Wind ~ Joe Hisaishi ~ 1680459909']],
  ['La Librera de Tokio', 'Nanako Hanada', 'Tokio de noche, desconocidos y un libro para cada uno.', [
    'Flyday Chinatown ~ Yasuha ~ 1642318351', 'Mayonaka no Door Stay With Me ~ Miki Matsubara ~ 1858846444', 'Rydeen ~ Yellow Magic Orchestra ~ 1291838926', 'First Love ~ Hikaru Utada ~ 1445055008',
    'Sukiyaki ~ Kyu Sakamoto ~ 704731865', 'Aruarian Dance ~ Nujabes ~ 1721843001', '4:00 A.M. ~ Taeko Onuki ~ 1828644915']],
  ['El Correo del Crepúsculo', 'Hiyoko Kurisu', 'Cartas que llegan a quien ya no está.', [
    'Carrying You ~ Joe Hisaishi ~ 1680459624', 'Please Mr. Postman ~ The Marvelettes ~ 1444133527', 'Merry-Go-Round of Life ~ Joe Hisaishi ~ 1498699387', 'Aqua ~ Ryuichi Sakamoto ~ 1753124438',
    'Una mattina ~ Ludovico Einaudi ~ 1559739764', 'Nada Sousou ~ Rimi Natsukawa ~ 1467728465', 'Tears in Heaven ~ Eric Clapton ~ 1648144423']],
  ['Un Último Instante Contigo', 'Naoko Higashi', 'Volver un momento, en un objeto cualquiera, junto a quien quisiste.', [
    'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto ~ 1594654460', 'I Giorni ~ Ludovico Einaudi ~ 1526309558', 'See You Again ~ Wiz Khalifa ~ 966411602', 'Fix You ~ Coldplay ~ 1123076826',
    'Lemon ~ Kenshi Yonezu ~ 1537460612', 'One Summer’s Day ~ Joe Hisaishi ~ 1498699302', 'Supermarket Flowers ~ Ed Sheeran ~ 1193701511']],
  ['La Vorágine', 'José Eustasio Rivera', 'Del llano a la selva, con arpa, currulao y el corazón jugado al azar.', [
    'Ay mi llanura ~ Arnulfo Briceño ~ 1730602172', 'Alma llanera ~ Juan Vicente Torrealba ~ 939069521', 'Pescador, lucero y río ~ Silva y Villalba ~ 1326371931', 'El pescador ~ Totó la Momposina ~ 1653541294',
    'La piragua ~ Gabriel Romero ~ 1706898637', 'Aguacero ~ Totó la Momposina ~ 6807170836', 'Somos Pacífico ~ ChocQuibTown ~ 334646479', 'Caballo viejo ~ Simón Díaz ~ 825404181']],
  ['Cometierra', 'Dolores Reyes', 'La tierra que habla y las que faltan.', [
    'Canción sin miedo ~ Vivir Quintana ~ 1535868139', 'Como la cigarra ~ Mercedes Sosa ~ 1858095837', 'Eras ~ Juana Molina ~ 1531564648', 'Todo cambia ~ Mercedes Sosa ~ 779330720',
    'No me arrepiento de este amor ~ Gilda ~ 305925136', 'Fuiste ~ Gilda ~ 305925059', 'Un día ~ Juana Molina ~ 848158340']],
  ['Salvo mi Corazón Todo Está Bien', 'Abad Faciolince', 'Un cura cinéfilo de Medellín, ópera a todo volumen y un corazón demasiado grande.', [
    'Nessun dorma ~ Luciano Pavarotti ~ 410215790', 'Casta Diva ~ Maria Callas ~ 1775801115', 'La forza del destino Overture ~ Verdi ~ 1452558397', 'Che gelida manina ~ Luciano Pavarotti ~ 282842285',
    'Volver ~ Carlos Gardel ~ 689435154', 'Voi che sapete ~ Mozart ~ 691418184', 'Love Theme Cinema Paradiso ~ Ennio Morricone ~ 830673242']],
  ['La Senda del Perdedor', 'Charles Bukowski', 'Los Ángeles, la Depresión y crecer a golpes.', [
    'Brother, Can You Spare a Dime? ~ Bing Crosby ~ 201257689', 'Symphony No. 5 Adagietto ~ Mahler ~ 406137348', 'Tom Traubert’s Blues ~ Tom Waits ~ 1485074802', 'Hurt ~ Johnny Cash ~ 1452875626',
    'California Dreamin’ ~ The Mamas & The Papas ~ 1440796325', 'Born to Lose ~ Ray Charles ~ 6790533850', 'Gloomy Sunday ~ Billie Holiday ~ 169710404']],
  ['Into the Water', 'Paula Hawkins', 'Un río, un pueblo y todo lo que se quedó en el fondo.', [
    'Take Me to the River ~ Al Green ~ 1157614028', 'Where the Wild Roses Grow ~ Nick Cave ~ 1439539305', 'River ~ Joni Mitchell ~ 1492263130', 'Pyramid Song ~ Radiohead ~ 1097864572',
    'Never Let Me Go ~ Florence + the Machine ~ 1440808364', 'What the Water Gave Me ~ Florence + the Machine ~ 1701619544']],
  ['Madam CJ Walker', 'Varios', 'La primera millonaria hecha a sí misma, con el blues y el jazz de Harlem.', [
    'St. Louis Blues ~ Bessie Smith ~ 1870803284', 'Take the "A" Train ~ Duke Ellington ~ 999653097', 'Feeling Good ~ Nina Simone ~ 1445668114', "Ain't Misbehavin' ~ Fats Waller ~ 828864253",
    'Maple Leaf Rag ~ Scott Joplin ~ 1213701755', 'Four Women ~ Nina Simone ~ 1469552031', 'I’m Every Woman ~ Chaka Khan ~ 281615481']],
  ['Frankenstein', 'Mary Shelley', 'Una noche de tormenta en Ginebra y alguien que solo quería compañía.', [
    'Lacrimosa ~ Mozart ~ 1165778427', 'Moonlight Sonata ~ Beethoven ~ 1790455481', 'Der Erlkönig ~ Schubert ~ 282366961', 'Night on Bald Mountain ~ Mussorgsky ~ 1653478121',
    'Creep ~ Radiohead ~ 1679849823', 'Monster Mash ~ Bobby "Boris" Pickett ~ 82125202', 'El invierno de Vivaldi ~ Itzhak Perlman ~ 693711984', 'Mad World ~ Gary Jules ~ 1829564210']],
  ['Sueño de una Noche de Verano', 'William Shakespeare', 'Hadas, enredos y un bosque donde nadie quiere a quien debe.', [
    'A Midsummer Night’s Dream Wedding March ~ Mendelssohn ~ 372113627', 'A Midsummer Night’s Dream Scherzo ~ Mendelssohn ~ 1699003179', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky ~ 1500977791', 'Summertime ~ Ella Fitzgerald ~ 1434902513',
    'Clair de Lune ~ Debussy ~ 1660118795', 'Kiss Me ~ Sixpence None the Richer ~ 1163449957', 'Dreams ~ The Cranberries ~ 6765559422']],
  ['Iacocca', 'David Abodaher', 'Detroit, motores y Motown.', [
    'Mustang Sally ~ Wilson Pickett ~ 302112136', 'My Girl ~ The Temptations ~ 1423301921', 'Dancing in the Street ~ Martha Reeves ~ 18398827', "Ain't No Mountain High Enough ~ Marvin Gaye ~ 1442021830",
    'Little Red Corvette ~ Prince ~ 1616033931', 'Drive My Car ~ The Beatles ~ 1441164364', 'Life Is a Highway ~ Tom Cochrane ~ 724389622', 'Takin’ Care of Business ~ Bachman-Turner Overdrive ~ 1434872823']],
  ['Cómo Trabajar con Gente Complicada', 'Ryan Leak', 'Para respirar hondo antes de la siguiente reunión.', [
    'Respect ~ Aretha Franklin ~ 937107838', '9 to 5 ~ Dolly Parton ~ 282883590', 'Under Pressure ~ Queen ~ 1255089803', 'We Can Work It Out ~ The Beatles ~ 1441133719',
    'Lean on Me ~ Bill Withers ~ 391725484', 'Don’t Worry Be Happy ~ Bobby McFerrin ~ 724862378', 'Shake It Off ~ Taylor Swift ~ 1708309002']],
  ['El Dios de las Pequeñas Cosas', 'Arundhati Roy', 'Kerala, el río, dos gemelos y Sonrisas y Lágrimas en el cine.', [
    'Morning Love ~ Ravi Shankar ~ 693526841', 'My Favorite Things ~ Julie Andrews ~ 1550188248', 'Ruby Tuesday ~ The Rolling Stones ~ 1440765600', 'Raga Jog ~ Ravi Shankar ~ 724481942',
    'Climb Ev’ry Mountain ~ Peggy Wood ~ 1550173402', 'Prabhujee ~ Ravi Shankar ~ 1494037313', 'Handle with Care ~ Traveling Wilburys ~ 1871184066']],
  ['Antología de Terror', 'H.P. Lovecraft', 'Lo que duerme bajo el mar y no conviene despertar.', [
    'The Call of Ktulu ~ Metallica ~ 1545196686', 'Atmosphères ~ Ligeti ~ 666520651', 'Tubular Bells ~ Mike Oldfield ~ 1679420890', 'A Forest ~ The Cure ~ 1475933884',
    'Neptune, the Mystic ~ Holst ~ 898756509', 'Black Sabbath ~ Black Sabbath ~ 168393217', 'Halloween Theme ~ John Carpenter ~ 1426559304']],
  ['Mitología Griega', 'Varios', 'Dioses con mal carácter, héroes y un viaje de vuelta larguísimo.', [
    'Zorba’s Dance ~ Mikis Theodorakis ~ 1842603707', 'Conquest of Paradise ~ Vangelis ~ 207999311', 'Chariots of Fire ~ Vangelis ~ 1453157093', 'Never on Sunday ~ Melina Mercouri ~ 550846673',
    'Venus ~ Bananarama ~ 1299157681', 'Go the Distance ~ Michael Bolton ~ 1759402470', 'Cassandra ~ ABBA ~ 1440817516', 'Achilles Last Stand ~ Led Zeppelin ~ 1052497467']],
  ['Mitología Romana', 'Varios', 'Lobas, legiones y dioses con otro nombre.', [
    'Pines of the Appian Way ~ Respighi ~ 1452545150', 'Now We Are Free ~ Hans Zimmer ~ 1440563274', 'Mars, the Bringer of War ~ Holst ~ 283371994', 'Jupiter, the Bringer of Jollity ~ Holst ~ 898756486',
    'Arrivederci Roma ~ Dean Martin ~ 1440816377', 'Cupid ~ Sam Cooke ~ 1088173098', 'Viva la Vida ~ Coldplay ~ 1122773680']],
  ['Mitología Egipcia', 'Varios', 'Arena, balanzas y un barco que cruza la noche.', [
    'Triumphal March Aida ~ Verdi ~ 375454022', 'Walk Like an Egyptian ~ The Bangles ~ 200008030', 'Egyptian Fantasy ~ Sidney Bechet ~ 202952983', 'Misirlou ~ Dick Dale ~ 3634219',
    'Kashmir ~ Led Zeppelin ~ 580708059', 'A Night in Tunisia ~ Dizzy Gillespie ~ 1434895586', 'Tamally Maak ~ Amr Diab ~ 880940097']],
  ['Ana Karenina', 'León Tolstoi', 'Bailes, trenes, nieve y un amor que lo cuesta todo.', [
    'Waltz of the Flowers ~ Tchaikovsky ~ 390393679', 'Swan Lake ~ Tchaikovsky ~ 1595163231', 'Piano Concerto No. 2 in C Minor ~ Rachmaninoff ~ 1199073765', 'Waltz No. 2 ~ Shostakovich ~ 1826022257',
    'Lara’s Theme ~ Maurice Jarre ~ 356892024', 'El invierno de Vivaldi ~ Itzhak Perlman ~ 693711984', 'Back to Black ~ Amy Winehouse ~ 6796405639', 'None but the Lonely Heart ~ Tchaikovsky ~ 1534702004']],
  ['Diccionario del Diablo', 'Ambrose Bierce', 'Definiciones con veneno y una sonrisa torcida.', [
    'Sympathy for the Devil ~ The Rolling Stones ~ 1500643398', 'Mephisto Waltz No. 1 ~ Liszt ~ 250967466', 'Friend of the Devil ~ Grateful Dead ~ 664831838', 'Everybody Knows ~ Leonard Cohen ~ 511065881',
    'Devil Got My Woman ~ Skip James ~ 711977276', 'Always Look on the Bright Side of Life ~ Monty Python ~ 1443100831', 'It Ain’t Necessarily So ~ Ella Fitzgerald ~ 1434905140']],
  ['Moby Dick', 'Herman Melville', 'Sal, viento y una obsesión blanca.', [
    'Wellerman ~ Nathan Evans ~ 1550191532', 'La mer ~ Debussy ~ 262761080', 'Moby Dick ~ Led Zeppelin ~ 580708478', 'Beyond the Sea ~ Bobby Darin ~ 30394555',
    'Four Sea Interludes ~ Britten ~ 1791083183', 'Drunken Sailor ~ The Irish Rovers ~ 506970422', 'Sloop John B ~ The Beach Boys ~ 1440852174', 'The Wreck of the Edmund Fitzgerald ~ Gordon Lightfoot ~ 321976504']],
  ['El Príncipe', 'Nicolás Maquiavelo', 'Florencia, poder y sonrisas que no son de fiar.', [
    'Everybody Wants to Rule the World ~ Tears for Fears ~ 1440813515', 'Toccata L’Orfeo ~ Monteverdi ~ 996012012', 'Viva la Vida ~ Coldplay ~ 1122773680', 'Royals ~ Lorde ~ 1594982922',
    'Speak Softly Love ~ Andy Williams ~ 186234609', 'La primavera de Vivaldi ~ Itzhak Perlman ~ 693711975', 'The Winner Takes It All ~ ABBA ~ 1440823959']],
  ['Notre-Dame de París', 'Victor Hugo', 'Las campanas, la plaza y una catedral que late.', [
    'Belle ~ Garou ~ 344385516', 'Le temps des cathédrales ~ Bruno Pelletier ~ 1598673126', 'La cathédrale engloutie ~ Debussy ~ 256831522', 'Sous le ciel de Paris ~ Édith Piaf ~ 1556291297',
    'Toccata Symphony No. 5 ~ Widor ~ 520614531', 'Hymne à l’amour ~ Édith Piaf ~ 1317914828', 'Carmen Habanera ~ Bizet ~ 29572789']],
  ['Las Hijas de Tara', 'Laura Gallego', 'La selva que crece sobre las ciudades y las máquinas que quedan.', [
    'The Legend of Ashitaka ~ Joe Hisaishi ~ 1498699599', 'Nausicaä of the Valley of the Wind ~ Joe Hisaishi ~ 1263826306', 'Zombie ~ The Cranberries ~ 1828830887', 'Colors of the Wind ~ Judy Kuhn ~ 1440780118',
    'Earth Song ~ Michael Jackson ~ 310505593', 'Radioactive ~ Imagine Dragons ~ 1698582846', 'Big Yellow Taxi ~ Joni Mitchell ~ 1492312808']],
  ['Todos los Hombres del Rey', 'Laura Gallego', 'Castillos, intrigas y reinos que se tambalean.', [
    'Fantasia on Greensleeves ~ Vaughan Williams ~ 1452609401', 'Book of Days ~ Enya ~ 1442845528', 'Concerning Hobbits ~ Howard Shore ~ 323714096', 'Game of Thrones ~ Ramin Djawadi ~ 1440800348',
    'Viva la Vida ~ Coldplay ~ 1122773680', 'Royals ~ Lorde ~ 1594982922', 'Scarborough Fair ~ Simon & Garfunkel ~ 1467438670']],
  ['Fairy Oak Vol. 1 – Flox de los Colores', 'Elisabetta Gnone', 'Un pueblo junto al mar, dos gemelas brujas y un hada muy pequeña.', [
    'Fairytale ~ Enya ~ 160990646', 'Merry-Go-Round of Life ~ Joe Hisaishi ~ 1498699387', 'Concerning Hobbits ~ Howard Shore ~ 323714096', 'Only Time ~ Enya ~ 96216872',
    'The Path of the Wind ~ Joe Hisaishi ~ 1680459909', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky ~ 1500977791', 'A Town with an Ocean View ~ Joe Hisaishi ~ 1680459426', 'Colors of the Wind ~ Judy Kuhn ~ 1440780118']],
  ['Fairy Oak Vol. 2 – Los Hechiceros Días', 'Elisabetta Gnone', 'Fiestas, viento fuerte y magia de la buena.', [
    'Book of Days ~ Enya ~ 1442845528', 'A Town with an Ocean View ~ Joe Hisaishi ~ 1680459426', 'Hedwig’s Theme ~ John Williams ~ 89285956', 'Caribbean Blue ~ Enya ~ 1507198415',
    'Bibbidi-Bobbidi-Boo ~ Verna Felton ~ 1440670284', 'Morning Mood ~ Grieg ~ 1519983529', 'Carrying You ~ Joe Hisaishi ~ 1680459624']],
  ['Fairy Oak Vol. 3 – Adiós Fairy Oak', 'Elisabetta Gnone', 'Las despedidas que se hacen mirando al mar.', [
    'May It Be ~ Enya ~ 323714152', 'Into the West ~ Annie Lennox ~ 3991442', 'Carrying You ~ Joe Hisaishi ~ 1680459624', 'Scarborough Fair ~ Simon & Garfunkel ~ 1467438670',
    'The Swan ~ Saint-Saëns ~ 674822571', 'When She Loved Me ~ Sarah McLachlan ~ 1443190731', 'Over the Rainbow ~ Judy Garland ~ 1455918432']],
  ['Las Ciudades Invisibles', 'Italo Calvino', 'Marco Polo cuenta ciudades que quizá sean todas Venecia.', [
    'Music for Airports 1/1 ~ Brian Eno ~ 724436237', 'Le onde ~ Ludovico Einaudi ~ 1526309318', 'Silk Road ~ Kitaro ~ 155824775', 'Com’è triste Venezia ~ Charles Aznavour ~ 1771899921',
    'Nuvole Bianche ~ Ludovico Einaudi ~ 1750814487', 'Desert Rose ~ Sting ~ 1440863652', 'Venezia ~ Francesco Guccini ~ 1442971843']],
  ['Sapiens: De Animales a Dioses', 'Yuval Noah Harari', 'De la sabana al cohete en una sola lista.', [
    'Also sprach Zarathustra ~ Richard Strauss ~ 1485420892', 'Circle of Life ~ Carmen Twillie ~ 1440669790', 'The Rite of Spring ~ Stravinsky ~ 881240693', 'We Didn’t Start the Fire ~ Billy Joel ~ 158816462',
    'Space Oddity ~ David Bowie ~ 1676421247', 'Human ~ The Killers ~ 1440864350', 'What a Wonderful World ~ Louis Armstrong ~ 1440787254']],
  ['Pensar Rápido Pensar Despacio', 'Daniel Kahneman', 'Una rápida, una lenta.', [
    'Flight of the Bumblebee ~ Rimsky-Korsakov ~ 394025930', 'Gymnopédie No. 1 ~ Erik Satie ~ 847718927', 'Goldberg Variations Aria ~ Glenn Gould ~ 594521563', 'Take Five ~ Dave Brubeck ~ 157427932',
    'Music for Airports 1/1 ~ Brian Eno ~ 724436237', 'Don’t Stop Me Now ~ Queen ~ 6781079518', 'So What ~ Miles Davis ~ 268443097']],
  ['La Chica del Tren', 'Paula Hawkins', 'La ventanilla, la misma casa cada mañana y una noche en blanco.', [
    'Different Trains ~ Steve Reich ~ 1640292420', 'Midnight Train to Georgia ~ Gladys Knight ~ 943204009', 'Runaway Train ~ Soul Asylum ~ 394943368', 'Glory Box ~ Portishead ~ 1440653206',
    'Somebody That I Used to Know ~ Gotye ~ 1444087098', 'Train in Vain ~ The Clash ~ 267986466', 'Teardrop ~ Massive Attack ~ 724466700']],
  ['Cómo Mandar a la Mierda de Forma Educada', 'Alba Cardalda', 'Poner límites con ritmo.', [
    'These Boots Are Made for Walkin’ ~ Nancy Sinatra ~ 1576574977', 'I Will Survive ~ Gloria Gaynor ~ 1443818368', 'No ~ Meghan Trainor ~ 1523121058', 'Respect ~ Aretha Franklin ~ 937107838',
    'A quién le importa ~ Alaska y Dinarama ~ 726347452', 'Since U Been Gone ~ Kelly Clarkson ~ 275765380', 'New Rules ~ Dua Lipa ~ 1295360421', 'You Don’t Own Me ~ Lesley Gore ~ 1440922017']],
  ['Divina Comedia: Infierno', 'Dante Alighieri', 'Nueve círculos hacia abajo.', [
    'Dies Irae Requiem ~ Verdi ~ 350312709', 'Totentanz ~ Liszt ~ 1452578938', 'Highway to Hell ~ AC/DC ~ 574044008', 'O Fortuna ~ Carl Orff ~ 6812939042',
    'Night on Bald Mountain ~ Mussorgsky ~ 1653478121', 'Francesca da Rimini ~ Tchaikovsky ~ 1161905513', 'Ring of Fire ~ Johnny Cash ~ 251002253']],
  ['Divina Comedia: Purgatorio', 'Dante Alighieri', 'La montaña que se sube cantando.', [
    'Miserere ~ Allegri ~ 1452563781', 'Spiegel im Spiegel ~ Arvo Pärt ~ 356926261', 'Stairway to Heaven ~ Led Zeppelin ~ 580708180', 'Agnus Dei ~ Samuel Barber ~ 374552657',
    'Hallelujah ~ Leonard Cohen ~ 192678693', 'Knockin’ on Heaven’s Door ~ Bob Dylan ~ 157451710', 'O vis aeternitatis ~ Hildegard von Bingen ~ 1543281446']],
  ['Divina Comedia: Paraíso', 'Dante Alighieri', 'Luz, y después más luz.', [
    'In Paradisum ~ Fauré ~ 254021339', 'Ave Maria ~ Schubert ~ 981171715', 'Jesu, Joy of Man’s Desiring ~ Bach ~ 512172863', 'Lux Aeterna ~ Morten Lauridsen ~ 1438806769',
    'Heaven ~ Talking Heads ~ 20833669', 'Spem in alium ~ Thomas Tallis ~ 192528181', 'Gabriel’s Oboe ~ Ennio Morricone ~ 1440831026']],
  ['Harry Potter y la Piedra Filosofal', 'J.K. Rowling', 'Una carta, un andén y la primera nieve en el castillo.', [
    'Hedwig’s Theme ~ John Williams ~ 89285956', 'Harry’s Wondrous World ~ John Williams ~ 89284559', 'Diagon Alley and the Gringotts Vault ~ John Williams ~ 89284850', 'Leaving Hogwarts ~ John Williams ~ 89285919',
    'Double Trouble ~ John Williams ~ 13545483', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky ~ 1500977791', 'The Sorcerer’s Apprentice ~ Dukas ~ 1439048966']],
  ['Hechizada', 'Elisa S. Amore', 'El bosque, un desconocido que nadie más ve y un amor prohibido.', [
    'Bella’s Lullaby ~ Carter Burwell ~ 610711812', 'A Thousand Years ~ Christina Perri ~ 467980724', 'My Immortal ~ Evanescence ~ 1440666126', 'Decode ~ Paramore ~ 294342487',
    'I Put a Spell on You ~ Annie Lennox ~ 1440854173', 'Wicked Game ~ Chris Isaak ~ 6785859394', 'Lovely ~ Billie Eilish ~ 1369380479']],
  ['El Gato que Amaba los Libros', 'Sosuke Natsukawa', 'Una librería vieja, un gato que habla y tres laberintos.', [
    'The Lovecats ~ The Cure ~ 1452098210', 'Aruarian Dance ~ Nujabes ~ 1721843001', 'Merry-Go-Round of Life ~ Joe Hisaishi ~ 1498699387', 'Everybody Wants to Be a Cat ~ Scatman Crothers ~ 1440669863',
    'The Path of the Wind ~ Joe Hisaishi ~ 1680459909', 'Memory ~ Elaine Paige ~ 680871088', 'Paperback Writer ~ The Beatles ~ 1440833899']],
  ['El Laberinto de la Rosa', 'Titania Hardie', 'Un secreto isabelino, una llave y un jardín.', [
    'Flow My Tears ~ John Dowland ~ 1596648965', 'Fantasia on Greensleeves ~ Vaughan Williams ~ 1452609401', 'Kiss from a Rose ~ Seal ~ 30475379', 'The Lark Ascending ~ Vaughan Williams ~ 1436241421',
    'Come Again ~ John Dowland ~ 331364502', 'La vie en rose ~ Édith Piaf ~ 726378511', 'Desert Rose ~ Sting ~ 1440863652']],
  ['La Historia Interminable', 'Michael Ende', 'Un desván, un libro robado y un dragón blanco.', [
    'The NeverEnding Story ~ Limahl ~ 691264357', 'Bastian’s Happy Flight ~ Klaus Doldinger ~ 691264365', 'Dance Magic Dance ~ David Bowie ~ 1440880363', 'Pure Imagination ~ Gene Wilder ~ 1440841512',
    'Somewhere Only We Know ~ Keane ~ 1443262883', 'Hedwig’s Theme ~ John Williams ~ 89285956', 'Over the Rainbow ~ Judy Garland ~ 1455918432']],
  ['Historia y Nomeolvides', 'Jairo Aníbal Niño', 'Colombia, ternura y poemas con olor a recreo.', [
    'La tierra del olvido ~ Carlos Vives ~ 1543817535', 'Colombia tierra querida ~ Lucho Bermúdez ~ 1413619322', 'El camino de la vida ~ Héctor Ochoa ~ 1739138683', 'Soy colombiano ~ Garzón y Collazos ~ 1742084501',
    'Los guaduales ~ Garzón y Collazos ~ 1041098234', 'Pueblito viejo ~ Garzón y Collazos ~ 1739312861', 'La gota fría ~ Carlos Vives ~ 1543991935']],
  ['Manual del Guerrero de la Luz', 'Paulo Coelho', 'Para seguir andando cuando pesa.', [
    'Gita ~ Raul Seixas ~ 1442585632', 'Titanium ~ David Guetta ~ 1581632203', 'Color Esperanza ~ Diego Torres ~ 254000385', 'The Climb ~ Miley Cyrus ~ 1440632860',
    'Conquest of Paradise ~ Vangelis ~ 207999311', 'Heroes ~ David Bowie ~ 1347894092', 'Eye of the Tiger ~ Survivor ~ 254685026']],
  ['La Prueba del Cielo', 'Eben Alexander', 'Un viaje muy lejos y muy quieto.', [
    'Spiegel im Spiegel ~ Arvo Pärt ~ 356926261', 'Svefn-g-englar ~ Sigur Rós ~ 1447442935', 'Stairway to Heaven ~ Led Zeppelin ~ 580708180', 'An Ending (Ascent) ~ Brian Eno ~ 714861225',
    'Tears in Heaven ~ Eric Clapton ~ 1648144423', 'In Paradisum ~ Fauré ~ 254021339', 'Nuvole Bianche ~ Ludovico Einaudi ~ 1750814487']],
  ['Canción de Navidad', 'Charles Dickens', 'Tres fantasmas, nieve en Londres y una mesa que vuelve a llenarse.', [
    'God Rest Ye Merry Gentlemen ~ Bing Crosby ~ 1434776913', 'Carol of the Bells ~ Mykola Leontovych ~ 1539295270', 'Have Yourself a Merry Little Christmas ~ Judy Garland ~ 1434927132', 'The Christmas Song ~ Nat King Cole ~ 1435551062',
    'Fairytale of New York ~ The Pogues ~ 189233734', 'In the Bleak Midwinter ~ King’s College Choir ~ 928688302', 'Silent Night ~ Ella Fitzgerald ~ 1471083716', 'Auld Lang Syne ~ Guy Lombardo ~ 716322867']],
];

const GENEROS = [
  ['Autobiografía', 'Vidas contadas en primera persona.', [
    'My Way ~ Frank Sinatra ~ 1475517693', 'Gracias a la vida ~ Mercedes Sosa ~ 992104648', 'Non, je ne regrette rien ~ Édith Piaf ~ 726380514', 'Unwritten ~ Natasha Bedingfield ~ 430514893', 'Landslide ~ Fleetwood Mac ~ 1308648844', 'Forever Young ~ Bob Dylan ~ 834450830', 'Feeling Good ~ Nina Simone ~ 1445668114']],
  ['Aventura', 'Mapas, barcos y salir corriendo.', [
    'Raiders March ~ John Williams ~ 1400941657', "He's a Pirate ~ Klaus Badelt ~ 1440650203", 'Immigrant Song ~ Led Zeppelin ~ 580708280', 'Africa ~ Toto ~ 185717604', 'On Top of the World ~ Imagine Dragons ~ 1641823784', 'The Magnificent Seven ~ Elmer Bernstein ~ 1146428475', 'Born to Be Wild ~ Steppenwolf ~ 1440860171']],
  ['Ciencia ficción', 'Naves, futuros y silencio alrededor.', [
    'Space Oddity ~ David Bowie ~ 1676421247', 'Main Titles Blade Runner ~ Vangelis ~ 73327205', 'Cornfield Chase ~ Hans Zimmer ~ 1533984393', 'Around the World ~ Daft Punk ~ 696886431', 'Rocket Man ~ Elton John ~ 1440910931', 'Also sprach Zarathustra ~ Richard Strauss ~ 1485420892', 'Subterranean Homesick Alien ~ Radiohead ~ 1097861832']],
  ['Clásico universal', 'Lo que podía sonar en la habitación de al lado.', [
    'Clair de Lune ~ Debussy ~ 1660118795', 'Moonlight Sonata ~ Beethoven ~ 1790455481', 'Nocturne No. 2 in E-Flat Major ~ Chopin ~ 594180660', 'Gymnopédie No. 1 ~ Erik Satie ~ 847718927', 'El invierno de Vivaldi ~ Itzhak Perlman ~ 693711984', 'Liebestraum No. 3 ~ Liszt ~ 429349230', 'The Swan ~ Saint-Saëns ~ 674822571']],
  ['Ensayo / Filosofía', 'Para pensar sin que nadie interrumpa.', [
    'Goldberg Variations Aria ~ Glenn Gould ~ 594521563', 'Music for Airports 1/1 ~ Brian Eno ~ 724436237', 'Spiegel im Spiegel ~ Arvo Pärt ~ 356926261', 'So What ~ Miles Davis ~ 268443097', 'Peace Piece ~ Bill Evans ~ 1440926603', 'Avril 14th ~ Aphex Twin ~ 282559791', 'Metamorphosis One ~ Philip Glass ~ 267427345']],
  ['Fantasía', 'Reinos, bosques y puertas que no estaban ayer.', [
    'Concerning Hobbits ~ Howard Shore ~ 323714096', 'May It Be ~ Enya ~ 323714152', 'Book of Days ~ Enya ~ 1442845528', 'Merry-Go-Round of Life ~ Joe Hisaishi ~ 1498699387', 'Hedwig’s Theme ~ John Williams ~ 89285956', 'Game of Thrones ~ Ramin Djawadi ~ 1440800348', 'The NeverEnding Story ~ Limahl ~ 691264357']],
  ['Fantasía / Juvenil', 'Magia, amistades y el corazón a mil.', [
    'Hedwig’s Theme ~ John Williams ~ 89285956', 'A Thousand Years ~ Christina Perri ~ 467980724', 'Merry-Go-Round of Life ~ Joe Hisaishi ~ 1498699387', 'Safe & Sound ~ Taylor Swift ~ 1676966710', 'Demons ~ Imagine Dragons ~ 1698582839', 'Somewhere Only We Know ~ Keane ~ 1443262883', 'Enchanted ~ Taylor Swift ~ 1440920614']],
  ['Historia / Mitología', 'Imperios, dioses y batallas antiguas.', [
    'Now We Are Free ~ Hans Zimmer ~ 1440563274', 'Conquest of Paradise ~ Vangelis ~ 207999311', 'Mars, the Bringer of War ~ Holst ~ 283371994', 'Ride of the Valkyries ~ Wagner ~ 1500977773', 'Zorba’s Dance ~ Mikis Theodorakis ~ 1842603707', 'Pines of the Appian Way ~ Respighi ~ 1452545150', 'The Rite of Spring ~ Stravinsky ~ 881240693']],
  ['Humor', 'Para reírse por dentro en el bus.', [
    'Always Look on the Bright Side of Life ~ Monty Python ~ 1443100831', 'The Pink Panther Theme ~ Henry Mancini ~ 298379571', 'Don’t Worry Be Happy ~ Bobby McFerrin ~ 724862378', 'Mr. Blue Sky ~ Electric Light Orchestra ~ 196426738', 'Yakety Sax ~ Boots Randolph ~ 265493928', 'La cucaracha ~ Louis Armstrong ~ 1632108661', 'I’m a Believer ~ The Monkees ~ 176080628']],
  ['Infantil', 'Para leer en pijama.', [
    'Pure Imagination ~ Gene Wilder ~ 1440841512', 'Over the Rainbow ~ Israel Kamakawiwoʻole ~ 6920394', 'You’ve Got a Friend in Me ~ Randy Newman ~ 1452873021', 'My Neighbor Totoro ~ Joe Hisaishi ~ 1680460241', 'Manuelita la tortuga ~ María Elena Walsh ~ 321622646', 'Peter and the Wolf ~ Prokofiev ~ 1878356496', 'Rainbow Connection ~ Kermit ~ 1440805962']],
  ['Latinoamérica', 'De los Andes al Caribe, con la ventana abierta.', [
    'Gracias a la vida ~ Violeta Parra ~ 1054693770', 'La tierra del olvido ~ Carlos Vives ~ 1543817535', 'Alfonsina y el mar ~ Mercedes Sosa ~ 992104647', 'Chan Chan ~ Buena Vista Social Club ~ 1716598344', 'El pescador ~ Totó la Momposina ~ 1653541294', 'Libertango ~ Astor Piazzolla ~ 376141820', 'Caballo viejo ~ Simón Díaz ~ 825404181', 'La flor de la canela ~ Chabuca Granda ~ 1441649535']],
  ['No ficción / Desarrollo', 'Fondo tranquilo para subrayar.', [
    'Here Comes the Sun ~ The Beatles ~ 1441164589', 'Nuvole Bianche ~ Ludovico Einaudi ~ 1750814487', 'Weightless ~ Marconi Union ~ 571977598', 'Lovely Day ~ Bill Withers ~ 391725492', 'Avril 14th ~ Aphex Twin ~ 282559791', 'Una mattina ~ Ludovico Einaudi ~ 1559739764', 'Three Little Birds ~ Bob Marley ~ 1469575900']],
  ['Novela contemporánea', 'Canciones que ya parecen un capítulo.', [
    'Fast Car ~ Tracy Chapman ~ 79565507', 'To Build a Home ~ The Cinematic Orchestra ~ 1270810262', 'Fade Into You ~ Mazzy Star ~ 1440848810', 'Skinny Love ~ Bon Iver ~ 947059829', 'Both Sides Now ~ Joni Mitchell ~ 74769301', 'Mystery of Love ~ Sufjan Stevens ~ 1794842581', 'Dreams ~ Fleetwood Mac ~ 202272624']],
  ['Novela gráfica / Cómic', 'Viñetas con volumen.', [
    'Tank! ~ Seatbelts ~ 1521453384', 'Sunflower ~ Post Malone ~ 1445949267', 'Feel Good Inc. ~ Gorillaz ~ 850571371', 'Batman Theme ~ Danny Elfman ~ 41229142', 'Take On Me ~ a-ha ~ 380907765', 'Aruarian Dance ~ Nujabes ~ 1721843001', 'Battle Without Honor or Humanity ~ Tomoyasu Hotei ~ 1443754981']],
  ['Novela histórica', 'Velas, cartas y otro siglo.', [
    'Fantasia on Greensleeves ~ Vaughan Williams ~ 1452609401', 'Sarabande ~ Handel ~ 210992896', 'Dawn ~ Jean-Yves Thibaudet ~ 1440777843', 'Lara’s Theme ~ Maurice Jarre ~ 356892024', 'Asturias ~ Albéniz ~ 1361664224', 'Schindler’s List ~ John Williams ~ 1440502971', 'The Lark Ascending ~ Vaughan Williams ~ 1436241421']],
  ['Oriente / Espiritualidad', 'Té, lluvia y una página cada vez.', [
    'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto ~ 1594654460', 'One Summer’s Day ~ Joe Hisaishi ~ 1498699302', 'Silk Road ~ Kitaro ~ 155824775', 'Energy Flow ~ Ryuichi Sakamoto ~ 1717831052', 'Ong Namo ~ Snatam Kaur ~ 157278692', 'Morning Love ~ Ravi Shankar ~ 693526841', 'Una mattina ~ Ludovico Einaudi ~ 1559739764']],
  ['Poesía / Teatro', 'Palabras que ya venían con música.', [
    'Suzanne ~ Leonard Cohen ~ 1826864089', 'Paraules d’amor ~ Joan Manuel Serrat ~ 266189217', 'Te recuerdo Amanda ~ Víctor Jara ~ 890614682', 'Clair de Lune ~ Debussy ~ 1660118795', 'Ojalá ~ Silvio Rodríguez ~ 589348950', 'Cantares ~ Joan Manuel Serrat ~ 280270563', 'Yolanda ~ Pablo Milanés ~ 1454735349']],
  ['Romance', 'Para el momento en que por fin se dan la mano.', [
    'At Last ~ Etta James ~ 1440839443', 'Lover ~ Taylor Swift ~ 1468058173', 'Dawn ~ Jean-Yves Thibaudet ~ 1440777843', 'Kiss Me ~ Sixpence None the Richer ~ 1163449957', 'Perfect ~ Ed Sheeran ~ 1193701400', 'La vie en rose ~ Édith Piaf ~ 726378511', 'Until I Found You ~ Stephen Sanchez ~ 1581702085', 'Can’t Help Falling in Love ~ Elvis Presley ~ 217635636']],
  ['Terror / Misterio', 'Mejor con la luz del pasillo encendida.', [
    'Tubular Bells ~ Mike Oldfield ~ 1679420890', 'Red Right Hand ~ Nick Cave ~ 1435811833', 'Danse Macabre ~ Saint-Saëns ~ 98828027', 'Lullaby ~ The Cure ~ 1475934065', 'Halloween Theme ~ John Carpenter ~ 1426559304', 'People Are Strange ~ The Doors ~ 1622362932', 'Season of the Witch ~ Donovan ~ 197974180']],
  ['Thriller', 'Alguien sabe algo que tú no.', [
    'Lux Aeterna ~ Clint Mansell ~ 41228839', 'Every Breath You Take ~ The Police ~ 1440882897', 'Teardrop ~ Massive Attack ~ 724466700', 'Hand Covers Bruise ~ Trent Reznor ~ 395740925', 'In the Air Tonight ~ Phil Collins ~ 1076779225', 'Glory Box ~ Portishead ~ 1440653206', 'Seven Nation Army ~ The White Stripes ~ 1533513537']],
];

const canciones = (lista) => lista.map((c) => {
  const [t, a, id, yt] = c.split(' ~ ');
  return { t, a, id: Number(id), ...(yt ? { yt } : {}) };
});

/** slug → { slug, titulo, autor, nota, canciones }. Libros y géneros juntos. */
export const PLAYLISTS = Object.fromEntries([
  ...LIBROS.map(([titulo, autor, nota, c]) => ({ slug: slugDe(titulo), titulo, autor, nota, canciones: canciones(c) })),
  ...GENEROS.map(([genero, nota, c]) => ({ slug: `leer-${slugDe(genero)}`, genero, titulo: genero, autor: '', nota, canciones: canciones(c) })),
].map((p) => [p.slug, p]));

/** La de su libro o, si no tiene, la de su género. Siempre hay una. */
export const playlistPara = ({ title = '', author = '', genre = '' } = {}) => {
  const suya = PLAYLISTS[slugDe(title)];
  /* Mismo título y otro autor es otro libro: «Poemas» hay muchos. */
  if (suya && !suya.genero && mismoAutor(suya.autor, author)) return suya;
  return PLAYLISTS[`leer-${slugDe(genre)}`] || PLAYLISTS['leer-novela-contemporanea'];
};

const mismoAutor = (a, b) => {
  const de = (s) => slugDe(s).split('-').filter((p) => p.length > 2);
  const otro = new Set(de(b));
  return !otro.size || de(a).some((p) => otro.has(p));
};
