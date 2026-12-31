/* ─────────────────────────────────────────────────────────────
   LA MÚSICA DE CADA LIBRO · los datos

   Una lista por libro y, para los que no tienen la suya, una por
   género. Así ningún libro se queda sin playlist.

   Aquí van SOLO nombres: título y artista. Quien comprueba que cada
   canción existe es api/_musica.js, contra el catálogo de Apple, antes
   de enseñarla. Lo que no aparece, no se pinta.

   Tercer dato opcional: el video de YouTube, cuando ya está buscado a
   mano. Con él la lista suena entera sin tener cuenta en ningún sitio.
   ───────────────────────────────────────────────────────────── */

/** «París era una Fiesta» → «paris-era-una-fiesta» */
export const slugDe = (texto) => String(texto ?? '')
  .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* título | autor | de qué va la música | canciones «título ~ artista» */
const LIBROS = [
  ['París era una Fiesta', 'Ernest Hemingway', 'El París de los años veinte: cabaret, jazz y cafés con lluvia en la ventana.', [
    "J'ai deux amours ~ Joséphine Baker ~ _h6GWWX6MQQ", 'Gymnopédie No. 1 ~ Erik Satie ~ eMnxjdGTK4w', "Let's Misbehave ~ Irving Aaronson ~ fQY_RIUBeK0",
    'Minor Swing ~ Django Reinhardt ~ WEZwBhlWacM', 'Parlez-moi d’amour ~ Lucienne Boyer ~ rIAQWr34De0', 'Petite Fleur ~ Sidney Bechet ~ 4Ll32BOsGbw',
    'April in Paris ~ Ella Fitzgerald ~ 3y6pwIPJMS0', 'La vie en rose ~ Édith Piaf ~ sDS5-gMj8hw']],
  ['El Arte de la Guerra', 'Sun Tzu', 'Tambores, calma y estrategia.', [
    'The Eternal Vow ~ Tan Dun', 'Night Fight ~ Tan Dun', 'Mars, the Bringer of War ~ Holst', 'Battle Without Honor or Humanity ~ Tomoyasu Hotei',
    'Time ~ Hans Zimmer', 'Matsuri ~ Kitaro', 'Eye of the Tiger ~ Survivor']],
  ['La Casa de los Espíritus', 'Isabel Allende', 'Chile, la memoria de una familia y los que se quedaron en la casa.', [
    'Gracias a la vida ~ Violeta Parra', 'Volver a los 17 ~ Violeta Parra', 'Te recuerdo Amanda ~ Víctor Jara', 'Alfonsina y el mar ~ Mercedes Sosa',
    'Luchín ~ Víctor Jara', 'Todo cambia ~ Mercedes Sosa', 'Run Run se fue pa’l Norte ~ Violeta Parra', 'La llorona ~ Chavela Vargas']],
  ['Noches Blancas', 'Fiódor Dostoievski', 'San Petersburgo sin noche y un amor de cuatro días.', [
    'Vocalise ~ Rachmaninoff', 'The Seasons June Barcarolle ~ Tchaikovsky', 'Clair de Lune ~ Debussy', 'Nocturne No. 2 in E-Flat Major ~ Chopin',
    'Waltz No. 2 ~ Shostakovich', 'None but the Lonely Heart ~ Tchaikovsky', 'Moon River ~ Audrey Hepburn']],
  ['El Psicoanalista', 'John Katzenbach', 'Quince días, un reloj y alguien que te conoce demasiado.', [
    'Lux Aeterna ~ Clint Mansell', 'Every Breath You Take ~ The Police', 'Angel ~ Massive Attack', 'Climbing Up the Walls ~ Radiohead',
    'Hand Covers Bruise ~ Trent Reznor', 'Paint It Black ~ The Rolling Stones', 'In the Air Tonight ~ Phil Collins']],
  ['Jaque al Psicoanalista', 'John Katzenbach', 'El juego empieza otra vez, y ya conoces las reglas.', [
    'Teardrop ~ Massive Attack', 'Running Up That Hill ~ Kate Bush', 'Lux Aeterna ~ Clint Mansell', 'Exit Music ~ Radiohead',
    'One Way or Another ~ Blondie', 'Seven Nation Army ~ The White Stripes', 'Roads ~ Portishead']],
  ['La Importancia de Llamarse Ernesto', 'Oscar Wilde', 'Té, sándwiches de pepino y mentiras muy bien vestidas.', [
    'Salut d’amour ~ Elgar', 'Anything Goes ~ Cole Porter', 'Mad Dogs and Englishmen ~ Noël Coward', 'The Blue Danube ~ Johann Strauss',
    'Dedicated Follower of Fashion ~ The Kinks', "You're the Top ~ Cole Porter", 'Pizzicato Polka ~ Strauss']],
  ['Mi Historia', 'Michelle Obama', 'Del sur de Chicago a la Casa Blanca, con el soul que sonaba en casa.', [
    'Signed, Sealed, Delivered ~ Stevie Wonder', 'A Change Is Gonna Come ~ Sam Cooke', 'Respect ~ Aretha Franklin', 'Golden ~ Jill Scott',
    'Higher Ground ~ Stevie Wonder', 'Move On Up ~ Curtis Mayfield', 'At Last ~ Etta James', 'Superwoman ~ Alicia Keys']],
  ['Los Cuatro Acuerdos', 'Miguel Ruiz', 'Para leer despacio y soltar.', [
    'Orinoco Flow ~ Enya', 'Hoppípolla ~ Sigur Rós', 'Here Comes the Sun ~ The Beatles', 'Gracias a la vida ~ Mercedes Sosa',
    'Three Little Birds ~ Bob Marley', 'Ong Namo ~ Snatam Kaur', 'Weightless ~ Marconi Union']],
  ['La Conjura de los Necios', 'John K. Toole', 'Nueva Orleans, sus bandas y un señor con gorra verde.', [
    'When the Saints Go Marching In ~ Louis Armstrong', 'Basin Street Blues ~ Louis Armstrong', 'Tipitina ~ Professor Longhair', 'Iko Iko ~ The Dixie Cups',
    'Walking to New Orleans ~ Fats Domino', 'Such a Night ~ Dr. John', 'Do You Know What It Means to Miss New Orleans ~ Billie Holiday', 'Blueberry Hill ~ Fats Domino']],
  ['Bartleby el Escribiente', 'Herman Melville', 'Una oficina gris, una ventana a un muro y preferir no hacerlo.', [
    'Gnossienne No. 1 ~ Erik Satie', 'Eleanor Rigby ~ The Beatles', 'Metamorphosis One ~ Philip Glass', 'No Surprises ~ Radiohead',
    'The Sound of Silence ~ Simon & Garfunkel', 'I Am a Rock ~ Simon & Garfunkel', 'Mad World ~ Gary Jules']],
  ['Maleficio', 'Stephen King', 'Una feria, una maldición y la cuenta atrás en la báscula.', [
    'Bad Moon Rising ~ Creedence Clearwater Revival', 'I Put a Spell on You ~ Screamin’ Jay Hawkins', 'Season of the Witch ~ Donovan', 'Gypsy ~ Fleetwood Mac',
    'People Are Strange ~ The Doors', 'Tubular Bells ~ Mike Oldfield', 'Pet Sematary ~ Ramones', '(Don’t Fear) The Reaper ~ Blue Öyster Cult']],
  ['Poemas', 'Edgar Allan Poe', 'Cuervos, amores perdidos y una vela a punto de apagarse.', [
    'Danse Macabre ~ Saint-Saëns', 'Moonlight Sonata ~ Beethoven', 'Annabel Lee ~ Radio Futura', 'Lullaby ~ The Cure',
    'The Raven ~ The Alan Parsons Project', 'Marche funèbre ~ Chopin', 'Bela Lugosi’s Dead ~ Bauhaus']],
  ['Cuentos Completos Vol. I', 'Edgar Allan Poe', 'Para leer con la luz baja y la puerta cerrada.', [
    'Danse Macabre ~ Saint-Saëns', 'The Tell-Tale Heart ~ The Alan Parsons Project', 'Toccata and Fugue in D Minor ~ Bach', 'A Forest ~ The Cure',
    'Red Right Hand ~ Nick Cave', 'In the Hall of the Mountain King ~ Grieg', 'Suspiria ~ Goblin']],
  ['Cuentos Completos Vol. II', 'Edgar Allan Poe', 'Más pasillos oscuros, más corazones bajo el suelo.', [
    'The Cask of Amontillado ~ The Alan Parsons Project', 'Night on Bald Mountain ~ Mussorgsky', 'Spellbound ~ Siouxsie and the Banshees', 'Gnossienne No. 3 ~ Erik Satie',
    'Lux Aeterna ~ Clint Mansell', 'Moonlight Sonata ~ Beethoven', 'This Is Halloween ~ Danny Elfman']],
  ['El Laberinto de los Espíritus', 'Carlos Ruiz Zafón', 'Barcelona entre la niebla y un cementerio lleno de libros.', [
    'Asturias ~ Albéniz', 'El Emigrante ~ Juanito Valderrama', 'Mediterráneo ~ Joan Manuel Serrat', 'Barcelona ~ Freddie Mercury',
    'Gran Vals ~ Tárrega', 'Recuerdos de la Alhambra ~ Tárrega', 'El cant dels ocells ~ Pau Casals', 'Paraules d’amor ~ Joan Manuel Serrat']],
  ['El Diablo en la Botella', 'R. L. Stevenson', 'Hawái, un deseo y un trato con trampa.', [
    'Over the Rainbow ~ Israel Kamakawiwoʻole', 'Aloha Oe ~ Elvis Presley', 'Sympathy for the Devil ~ The Rolling Stones', 'Cross Road Blues ~ Robert Johnson',
    'The Devil Went Down to Georgia ~ Charlie Daniels', 'Genie in a Bottle ~ Christina Aguilera', 'Hawaiian War Chant ~ Tommy Dorsey']],
  ['El Conde de Montecristo', 'Alexandre Dumas', 'El mar de Marsella, una celda y una venganza servida muy despacio.', [
    'La mer ~ Charles Trenet', 'Casta Diva ~ Maria Callas', 'La Gazza Ladra Overture ~ Rossini', 'Symphonie fantastique March to the Scaffold ~ Berlioz',
    'Lacrimosa ~ Mozart', 'Cry Me a River ~ Julie London', 'Non, je ne regrette rien ~ Édith Piaf', 'Viva la Vida ~ Coldplay']],
  ['Kioto', 'Yasunari Kawabata', 'Cerezos, kimonos y dos hermanas que se encuentran.', [
    'Rain ~ Ryuichi Sakamoto', 'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto', 'Haru no Umi ~ Michio Miyagi', 'Energy Flow ~ Ryuichi Sakamoto',
    'One Summer’s Day ~ Joe Hisaishi', 'Silk Road ~ Kitaro', 'The Path of the Wind ~ Joe Hisaishi']],
  ['La Librera de Tokio', 'Nanako Hanada', 'Tokio de noche, desconocidos y un libro para cada uno.', [
    'Plastic Love ~ Mariya Takeuchi', 'Mayonaka no Door Stay With Me ~ Miki Matsubara', 'Ride on Time ~ Tatsuro Yamashita', 'First Love ~ Hikaru Utada',
    'Sukiyaki ~ Kyu Sakamoto', 'Aruarian Dance ~ Nujabes', '4:00 A.M. ~ Taeko Onuki']],
  ['El Correo del Crepúsculo', 'Hiyoko Kurisu', 'Cartas que llegan a quien ya no está.', [
    'Always With Me ~ Youmi Kimura', 'Please Mr. Postman ~ The Marvelettes', 'Merry-Go-Round of Life ~ Joe Hisaishi', 'Aqua ~ Ryuichi Sakamoto',
    'River Flows in You ~ Yiruma', 'Nada Sousou ~ Rimi Natsukawa', 'Tears in Heaven ~ Eric Clapton']],
  ['Un Último Instante Contigo', 'Naoko Higashi', 'Volver un momento, en un objeto cualquiera, junto a quien quisiste.', [
    'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto', 'Kiss the Rain ~ Yiruma', 'See You Again ~ Wiz Khalifa', 'Fix You ~ Coldplay',
    'Lemon ~ Kenshi Yonezu', 'One Summer’s Day ~ Joe Hisaishi', 'Supermarket Flowers ~ Ed Sheeran']],
  ['La Vorágine', 'José Eustasio Rivera', 'Del llano a la selva, con arpa, currulao y el corazón jugado al azar.', [
    'Ay mi llanura ~ Arnulfo Briceño', 'Alma llanera ~ Juan Vicente Torrealba', 'Pescador, lucero y río ~ Silva y Villalba', 'El pescador ~ Totó la Momposina',
    'La piragua ~ Gabriel Romero', 'Aguacero ~ Totó la Momposina', 'Somos Pacífico ~ ChocQuibTown', 'Caballo viejo ~ Simón Díaz']],
  ['Cometierra', 'Dolores Reyes', 'La tierra que habla y las que faltan.', [
    'Canción sin miedo ~ Vivir Quintana', 'Como la cigarra ~ Mercedes Sosa', 'Eras ~ Juana Molina', 'Todo cambia ~ Mercedes Sosa',
    'No me arrepiento de este amor ~ Gilda', 'Fuiste ~ Gilda', 'Un día ~ Juana Molina']],
  ['Salvo mi Corazón Todo Está Bien', 'Abad Faciolince', 'Un cura cinéfilo de Medellín, ópera a todo volumen y un corazón demasiado grande.', [
    'Nessun dorma ~ Luciano Pavarotti', 'Casta Diva ~ Maria Callas', 'La forza del destino Overture ~ Verdi', 'Che gelida manina ~ Luciano Pavarotti',
    'Volver ~ Carlos Gardel', 'Voi che sapete ~ Mozart', 'Love Theme Cinema Paradiso ~ Ennio Morricone']],
  ['La Senda del Perdedor', 'Charles Bukowski', 'Los Ángeles, la Depresión y crecer a golpes.', [
    'Brother, Can You Spare a Dime? ~ Bing Crosby', 'Symphony No. 5 Adagietto ~ Mahler', 'Tom Traubert’s Blues ~ Tom Waits', 'Hurt ~ Johnny Cash',
    'California Dreamin’ ~ The Mamas & The Papas', 'Born to Lose ~ Ray Charles', 'Gloomy Sunday ~ Billie Holiday']],
  ['Into the Water', 'Paula Hawkins', 'Un río, un pueblo y todo lo que se quedó en el fondo.', [
    'Take Me to the River ~ Al Green', 'Where the Wild Roses Grow ~ Nick Cave', 'River ~ Joni Mitchell', 'Pyramid Song ~ Radiohead',
    'Never Let Me Go ~ Florence + the Machine', 'What the Water Gave Me ~ Florence + the Machine', 'Shallows ~ Daughter']],
  ['Madam CJ Walker', 'Varios', 'La primera millonaria hecha a sí misma, con el blues y el jazz de Harlem.', [
    'St. Louis Blues ~ Bessie Smith', 'Take the "A" Train ~ Duke Ellington', 'Feeling Good ~ Nina Simone', "Ain't Misbehavin' ~ Fats Waller",
    'Maple Leaf Rag ~ Scott Joplin', 'Four Women ~ Nina Simone', 'I’m Every Woman ~ Chaka Khan']],
  ['Frankenstein', 'Mary Shelley', 'Una noche de tormenta en Ginebra y alguien que solo quería compañía.', [
    'Lacrimosa ~ Mozart', 'Moonlight Sonata ~ Beethoven', 'Der Erlkönig ~ Schubert', 'Night on Bald Mountain ~ Mussorgsky',
    'Creep ~ Radiohead', 'Monster Mash ~ Bobby "Boris" Pickett', 'Winter ~ Vivaldi', 'Mad World ~ Gary Jules']],
  ['Sueño de una Noche de Verano', 'William Shakespeare', 'Hadas, enredos y un bosque donde nadie quiere a quien debe.', [
    'A Midsummer Night’s Dream Wedding March ~ Mendelssohn', 'A Midsummer Night’s Dream Scherzo ~ Mendelssohn', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky', 'Summertime ~ Ella Fitzgerald',
    'Clair de Lune ~ Debussy', 'Kiss Me ~ Sixpence None the Richer', 'Dreams ~ The Cranberries']],
  ['Iacocca', 'David Abodaher', 'Detroit, motores y Motown.', [
    'Mustang Sally ~ Wilson Pickett', 'My Girl ~ The Temptations', 'Dancing in the Street ~ Martha Reeves', "Ain't No Mountain High Enough ~ Marvin Gaye",
    'Little Red Corvette ~ Prince', 'Drive My Car ~ The Beatles', 'Life Is a Highway ~ Tom Cochrane', 'Takin’ Care of Business ~ Bachman-Turner Overdrive']],
  ['Cómo Trabajar con Gente Complicada', 'Ryan Leak', 'Para respirar hondo antes de la siguiente reunión.', [
    'Respect ~ Aretha Franklin', '9 to 5 ~ Dolly Parton', 'Under Pressure ~ Queen', 'We Can Work It Out ~ The Beatles',
    'Lean on Me ~ Bill Withers', 'Don’t Worry Be Happy ~ Bobby McFerrin', 'Shake It Off ~ Taylor Swift']],
  ['El Dios de las Pequeñas Cosas', 'Arundhati Roy', 'Kerala, el río, dos gemelos y Sonrisas y Lágrimas en el cine.', [
    'Morning Love ~ Ravi Shankar', 'My Favorite Things ~ Julie Andrews', 'Ruby Tuesday ~ The Rolling Stones', 'Raga Jog ~ Ravi Shankar',
    'Climb Ev’ry Mountain ~ Peggy Wood', 'Prabhujee ~ Ravi Shankar', 'Handle with Care ~ Traveling Wilburys']],
  ['Antología de Terror', 'H.P. Lovecraft', 'Lo que duerme bajo el mar y no conviene despertar.', [
    'The Call of Ktulu ~ Metallica', 'Atmosphères ~ Ligeti', 'Tubular Bells ~ Mike Oldfield', 'A Forest ~ The Cure',
    'Neptune, the Mystic ~ Holst', 'Black Sabbath ~ Black Sabbath', 'Halloween Theme ~ John Carpenter']],
  ['Mitología Griega', 'Varios', 'Dioses con mal carácter, héroes y un viaje de vuelta larguísimo.', [
    'Zorba’s Dance ~ Mikis Theodorakis', 'Conquest of Paradise ~ Vangelis', 'Chariots of Fire ~ Vangelis', 'Never on Sunday ~ Melina Mercouri',
    'Venus ~ Bananarama', 'Go the Distance ~ Michael Bolton', 'Cassandra ~ ABBA', 'Achilles Last Stand ~ Led Zeppelin']],
  ['Mitología Romana', 'Varios', 'Lobas, legiones y dioses con otro nombre.', [
    'Pines of the Appian Way ~ Respighi', 'Now We Are Free ~ Hans Zimmer', 'Mars, the Bringer of War ~ Holst', 'Jupiter, the Bringer of Jollity ~ Holst',
    'Arrivederci Roma ~ Dean Martin', 'Cupid ~ Sam Cooke', 'Viva la Vida ~ Coldplay']],
  ['Mitología Egipcia', 'Varios', 'Arena, balanzas y un barco que cruza la noche.', [
    'Triumphal March Aida ~ Verdi', 'Walk Like an Egyptian ~ The Bangles', 'Egyptian Fantasy ~ Sidney Bechet', 'Enta Omri ~ Umm Kulthum',
    'Kashmir ~ Led Zeppelin', 'Nights in Tunisia ~ Dizzy Gillespie', 'Tamally Maak ~ Amr Diab']],
  ['Ana Karenina', 'León Tolstoi', 'Bailes, trenes, nieve y un amor que lo cuesta todo.', [
    'Waltz of the Flowers ~ Tchaikovsky', 'Swan Lake ~ Tchaikovsky', 'Piano Concerto No. 2 in C Minor ~ Rachmaninoff', 'Waltz No. 2 ~ Shostakovich',
    'Lara’s Theme ~ Maurice Jarre', 'Winter ~ Vivaldi', 'Back to Black ~ Amy Winehouse', 'None but the Lonely Heart ~ Tchaikovsky']],
  ['Diccionario del Diablo', 'Ambrose Bierce', 'Definiciones con veneno y una sonrisa torcida.', [
    'Sympathy for the Devil ~ The Rolling Stones', 'Mephisto Waltz No. 1 ~ Liszt', 'Friend of the Devil ~ Grateful Dead', 'Everybody Knows ~ Leonard Cohen',
    'Devil Got My Woman ~ Skip James', 'Always Look on the Bright Side of Life ~ Monty Python', 'It Ain’t Necessarily So ~ Ella Fitzgerald']],
  ['Moby Dick', 'Herman Melville', 'Sal, viento y una obsesión blanca.', [
    'Wellerman ~ Nathan Evans', 'La mer ~ Debussy', 'Moby Dick ~ Led Zeppelin', 'Beyond the Sea ~ Bobby Darin',
    'Four Sea Interludes ~ Britten', 'Drunken Sailor ~ The Irish Rovers', 'Sloop John B ~ The Beach Boys', 'The Wreck of the Edmund Fitzgerald ~ Gordon Lightfoot']],
  ['El Príncipe', 'Nicolás Maquiavelo', 'Florencia, poder y sonrisas que no son de fiar.', [
    'Everybody Wants to Rule the World ~ Tears for Fears', 'Toccata L’Orfeo ~ Monteverdi', 'Viva la Vida ~ Coldplay', 'Royals ~ Lorde',
    'Speak Softly Love ~ Andy Williams', 'Primavera ~ Vivaldi', 'The Winner Takes It All ~ ABBA']],
  ['Notre-Dame de París', 'Victor Hugo', 'Las campanas, la plaza y una catedral que late.', [
    'Belle ~ Garou', 'Le temps des cathédrales ~ Bruno Pelletier', 'La cathédrale engloutie ~ Debussy', 'Sous le ciel de Paris ~ Édith Piaf',
    'Toccata Symphony No. 5 ~ Widor', 'Out There ~ Tom Hulse', 'Carmen Habanera ~ Bizet']],
  ['Las Hijas de Tara', 'Laura Gallego', 'La selva que crece sobre las ciudades y las máquinas que quedan.', [
    'The Legend of Ashitaka ~ Joe Hisaishi', 'Nausicaä of the Valley of the Wind ~ Joe Hisaishi', 'Zombie ~ The Cranberries', 'Colors of the Wind ~ Judy Kuhn',
    'Earth Song ~ Michael Jackson', 'Radioactive ~ Imagine Dragons', 'Big Yellow Taxi ~ Joni Mitchell']],
  ['Todos los Hombres del Rey', 'Laura Gallego', 'Castillos, intrigas y reinos que se tambalean.', [
    'Greensleeves ~ Loreena McKennitt', 'The Mummers’ Dance ~ Loreena McKennitt', 'Concerning Hobbits ~ Howard Shore', 'Game of Thrones ~ Ramin Djawadi',
    'Viva la Vida ~ Coldplay', 'Royals ~ Lorde', 'Scarborough Fair ~ Simon & Garfunkel']],
  ['Fairy Oak Vol. 1 – Flox de los Colores', 'Elisabetta Gnone', 'Un pueblo junto al mar, dos gemelas brujas y un hada muy pequeña.', [
    'Fairy Tale ~ Loreena McKennitt', 'Merry-Go-Round of Life ~ Joe Hisaishi', 'Concerning Hobbits ~ Howard Shore', 'Only Time ~ Enya',
    'The Path of the Wind ~ Joe Hisaishi', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky', 'A Town with an Ocean View ~ Joe Hisaishi', 'Colors of the Wind ~ Judy Kuhn']],
  ['Fairy Oak Vol. 2 – Los Hechiceros Días', 'Elisabetta Gnone', 'Fiestas, viento fuerte y magia de la buena.', [
    'The Mummers’ Dance ~ Loreena McKennitt', 'A Town with an Ocean View ~ Joe Hisaishi', 'Hedwig’s Theme ~ John Williams', 'Caribbean Blue ~ Enya',
    'Bibbidi-Bobbidi-Boo ~ Verna Felton', 'Morning Mood ~ Grieg', 'Always With Me ~ Youmi Kimura']],
  ['Fairy Oak Vol. 3 – Adiós Fairy Oak', 'Elisabetta Gnone', 'Las despedidas que se hacen mirando al mar.', [
    'May It Be ~ Enya', 'Into the West ~ Annie Lennox', 'Always With Me ~ Youmi Kimura', 'Scarborough Fair ~ Simon & Garfunkel',
    'The Swan ~ Saint-Saëns', 'When She Loved Me ~ Sarah McLachlan', 'Over the Rainbow ~ Judy Garland']],
  ['Las Ciudades Invisibles', 'Italo Calvino', 'Marco Polo cuenta ciudades que quizá sean todas Venecia.', [
    'Music for Airports 1/1 ~ Brian Eno', 'Le onde ~ Ludovico Einaudi', 'Silk Road ~ Kitaro', 'Barcarolle ~ Offenbach',
    'Nuvole Bianche ~ Ludovico Einaudi', 'Desert Rose ~ Sting', 'Venezia ~ Francesco Guccini']],
  ['Sapiens: De Animales a Dioses', 'Yuval Noah Harari', 'De la sabana al cohete en una sola lista.', [
    'Also sprach Zarathustra ~ Richard Strauss', 'Circle of Life ~ Carmen Twillie', 'The Rite of Spring ~ Stravinsky', 'We Didn’t Start the Fire ~ Billy Joel',
    'Space Oddity ~ David Bowie', 'Human ~ The Killers', 'What a Wonderful World ~ Louis Armstrong']],
  ['Pensar Rápido Pensar Despacio', 'Daniel Kahneman', 'Una rápida, una lenta.', [
    'Flight of the Bumblebee ~ Rimsky-Korsakov', 'Gymnopédie No. 1 ~ Erik Satie', 'Goldberg Variations Aria ~ Glenn Gould', 'Take Five ~ Dave Brubeck',
    'Music for Airports 1/1 ~ Brian Eno', 'Don’t Stop Me Now ~ Queen', 'So What ~ Miles Davis']],
  ['La Chica del Tren', 'Paula Hawkins', 'La ventanilla, la misma casa cada mañana y una noche en blanco.', [
    'Different Trains ~ Steve Reich', 'Midnight Train to Georgia ~ Gladys Knight', 'Runaway Train ~ Soul Asylum', 'Glory Box ~ Portishead',
    'Somebody That I Used to Know ~ Gotye', 'Train in Vain ~ The Clash', 'Teardrop ~ Massive Attack']],
  ['Cómo Mandar a la Mierda de Forma Educada', 'Alba Cardalda', 'Poner límites con ritmo.', [
    'These Boots Are Made for Walkin’ ~ Nancy Sinatra', 'I Will Survive ~ Gloria Gaynor', 'No ~ Meghan Trainor', 'Respect ~ Aretha Franklin',
    'A quién le importa ~ Alaska y Dinarama', 'Since U Been Gone ~ Kelly Clarkson', 'New Rules ~ Dua Lipa', 'You Don’t Own Me ~ Lesley Gore']],
  ['Divina Comedia: Infierno', 'Dante Alighieri', 'Nueve círculos hacia abajo.', [
    'Dies Irae Requiem ~ Verdi', 'Dante Sonata ~ Liszt', 'Highway to Hell ~ AC/DC', 'O Fortuna ~ Carl Orff',
    'Night on Bald Mountain ~ Mussorgsky', 'Francesca da Rimini ~ Tchaikovsky', 'Ring of Fire ~ Johnny Cash']],
  ['Divina Comedia: Purgatorio', 'Dante Alighieri', 'La montaña que se sube cantando.', [
    'Miserere ~ Allegri', 'Spiegel im Spiegel ~ Arvo Pärt', 'Stairway to Heaven ~ Led Zeppelin', 'Agnus Dei ~ Samuel Barber',
    'Hallelujah ~ Leonard Cohen', 'Knockin’ on Heaven’s Door ~ Bob Dylan', 'O vis aeternitatis ~ Hildegard von Bingen']],
  ['Divina Comedia: Paraíso', 'Dante Alighieri', 'Luz, y después más luz.', [
    'In Paradisum ~ Fauré', 'Ave Maria ~ Schubert', 'Jesu, Joy of Man’s Desiring ~ Bach', 'Lux Aeterna ~ Morten Lauridsen',
    'Heaven ~ Talking Heads', 'Spem in alium ~ Thomas Tallis', 'Gabriel’s Oboe ~ Ennio Morricone']],
  ['Harry Potter y la Piedra Filosofal', 'J.K. Rowling', 'Una carta, un andén y la primera nieve en el castillo.', [
    'Hedwig’s Theme ~ John Williams', 'Harry’s Wondrous World ~ John Williams', 'Diagon Alley and the Gringotts Vault ~ John Williams', 'Leaving Hogwarts ~ John Williams',
    'Magic Works ~ The Weird Sisters', 'Dance of the Sugar Plum Fairy ~ Tchaikovsky', 'The Sorcerer’s Apprentice ~ Dukas']],
  ['Hechizada', 'Elisa S. Amore', 'El bosque, un desconocido que nadie más ve y un amor prohibido.', [
    'Bella’s Lullaby ~ Carter Burwell', 'A Thousand Years ~ Christina Perri', 'My Immortal ~ Evanescence', 'Decode ~ Paramore',
    'I Put a Spell on You ~ Annie Lennox', 'Wicked Game ~ Chris Isaak', 'Lovely ~ Billie Eilish']],
  ['El Gato que Amaba los Libros', 'Sosuke Natsukawa', 'Una librería vieja, un gato que habla y tres laberintos.', [
    'The Lovecats ~ The Cure', 'Aruarian Dance ~ Nujabes', 'Merry-Go-Round of Life ~ Joe Hisaishi', 'Everybody Wants to Be a Cat ~ Scatman Crothers',
    'The Path of the Wind ~ Joe Hisaishi', 'Memory ~ Elaine Paige', 'Paperback Writer ~ The Beatles']],
  ['El Laberinto de la Rosa', 'Titania Hardie', 'Un secreto isabelino, una llave y un jardín.', [
    'Flow My Tears ~ John Dowland', 'Greensleeves ~ Loreena McKennitt', 'Kiss from a Rose ~ Seal', 'The Lark Ascending ~ Vaughan Williams',
    'Come Again ~ John Dowland', 'La vie en rose ~ Édith Piaf', 'Desert Rose ~ Sting']],
  ['La Historia Interminable', 'Michael Ende', 'Un desván, un libro robado y un dragón blanco.', [
    'The NeverEnding Story ~ Limahl', 'Bastian’s Happy Flight ~ Klaus Doldinger', 'Dance Magic Dance ~ David Bowie', 'Pure Imagination ~ Gene Wilder',
    'Somewhere Only We Know ~ Keane', 'Hedwig’s Theme ~ John Williams', 'Over the Rainbow ~ Judy Garland']],
  ['Historia y Nomeolvides', 'Jairo Aníbal Niño', 'Colombia, ternura y poemas con olor a recreo.', [
    'La tierra del olvido ~ Carlos Vives', 'Colombia tierra querida ~ Lucho Bermúdez', 'El camino de la vida ~ Héctor Ochoa', 'Soy colombiano ~ Garzón y Collazos',
    'San Pedro en El Espinal ~ Garzón y Collazos', 'Pueblito viejo ~ Garzón y Collazos', 'La gota fría ~ Carlos Vives']],
  ['Manual del Guerrero de la Luz', 'Paulo Coelho', 'Para seguir andando cuando pesa.', [
    'Gita ~ Raul Seixas', 'Titanium ~ David Guetta', 'Color Esperanza ~ Diego Torres', 'The Climb ~ Miley Cyrus',
    'Conquest of Paradise ~ Vangelis', 'Heroes ~ David Bowie', 'Eye of the Tiger ~ Survivor']],
  ['La Prueba del Cielo', 'Eben Alexander', 'Un viaje muy lejos y muy quieto.', [
    'Spiegel im Spiegel ~ Arvo Pärt', 'Svefn-g-englar ~ Sigur Rós', 'Stairway to Heaven ~ Led Zeppelin', 'An Ending (Ascent) ~ Brian Eno',
    'Tears in Heaven ~ Eric Clapton', 'In Paradisum ~ Fauré', 'Nuvole Bianche ~ Ludovico Einaudi']],
  ['Canción de Navidad', 'Charles Dickens', 'Tres fantasmas, nieve en Londres y una mesa que vuelve a llenarse.', [
    'God Rest Ye Merry Gentlemen ~ Bing Crosby', 'Carol of the Bells ~ Mykola Leontovych', 'Have Yourself a Merry Little Christmas ~ Judy Garland', 'The Christmas Song ~ Nat King Cole',
    'Fairytale of New York ~ The Pogues', 'In the Bleak Midwinter ~ King’s College Choir', 'Silent Night ~ Ella Fitzgerald', 'Auld Lang Syne ~ Guy Lombardo']],
];

const GENEROS = [
  ['Autobiografía', 'Vidas contadas en primera persona.', [
    'My Way ~ Frank Sinatra', 'Gracias a la vida ~ Mercedes Sosa', 'Non, je ne regrette rien ~ Édith Piaf', 'Unwritten ~ Natasha Bedingfield', 'Landslide ~ Fleetwood Mac', 'Forever Young ~ Bob Dylan', 'Feeling Good ~ Nina Simone']],
  ['Aventura', 'Mapas, barcos y salir corriendo.', [
    'Raiders March ~ John Williams', "He's a Pirate ~ Klaus Badelt", 'Immigrant Song ~ Led Zeppelin', 'Africa ~ Toto', 'On Top of the World ~ Imagine Dragons', 'The Magnificent Seven ~ Elmer Bernstein', 'Born to Be Wild ~ Steppenwolf']],
  ['Ciencia ficción', 'Naves, futuros y silencio alrededor.', [
    'Space Oddity ~ David Bowie', 'Main Titles Blade Runner ~ Vangelis', 'Cornfield Chase ~ Hans Zimmer', 'Around the World ~ Daft Punk', 'Rocket Man ~ Elton John', 'Also sprach Zarathustra ~ Richard Strauss', 'Subterranean Homesick Alien ~ Radiohead']],
  ['Clásico universal', 'Lo que podía sonar en la habitación de al lado.', [
    'Clair de Lune ~ Debussy', 'Moonlight Sonata ~ Beethoven', 'Nocturne No. 2 in E-Flat Major ~ Chopin', 'Gymnopédie No. 1 ~ Erik Satie', 'Winter ~ Vivaldi', 'Liebestraum No. 3 ~ Liszt', 'The Swan ~ Saint-Saëns']],
  ['Ensayo / Filosofía', 'Para pensar sin que nadie interrumpa.', [
    'Goldberg Variations Aria ~ Glenn Gould', 'Music for Airports 1/1 ~ Brian Eno', 'Spiegel im Spiegel ~ Arvo Pärt', 'So What ~ Miles Davis', 'Peace Piece ~ Bill Evans', 'Avril 14th ~ Aphex Twin', 'Metamorphosis One ~ Philip Glass']],
  ['Fantasía', 'Reinos, bosques y puertas que no estaban ayer.', [
    'Concerning Hobbits ~ Howard Shore', 'May It Be ~ Enya', 'The Mummers’ Dance ~ Loreena McKennitt', 'Merry-Go-Round of Life ~ Joe Hisaishi', 'Hedwig’s Theme ~ John Williams', 'Game of Thrones ~ Ramin Djawadi', 'The NeverEnding Story ~ Limahl']],
  ['Fantasía / Juvenil', 'Magia, amigos y corazones a mil.', [
    'Hedwig’s Theme ~ John Williams', 'A Thousand Years ~ Christina Perri', 'Merry-Go-Round of Life ~ Joe Hisaishi', 'Safe & Sound ~ Taylor Swift', 'Demons ~ Imagine Dragons', 'Somewhere Only We Know ~ Keane', 'Enchanted ~ Taylor Swift']],
  ['Historia / Mitología', 'Imperios, dioses y batallas antiguas.', [
    'Now We Are Free ~ Hans Zimmer', 'Conquest of Paradise ~ Vangelis', 'Mars, the Bringer of War ~ Holst', 'Ride of the Valkyries ~ Wagner', 'Zorba’s Dance ~ Mikis Theodorakis', 'Pines of the Appian Way ~ Respighi', 'The Rite of Spring ~ Stravinsky']],
  ['Humor', 'Para reírse por dentro en el bus.', [
    'Always Look on the Bright Side of Life ~ Monty Python', 'The Pink Panther Theme ~ Henry Mancini', 'Don’t Worry Be Happy ~ Bobby McFerrin', 'Mr. Blue Sky ~ Electric Light Orchestra', 'Yakety Sax ~ Boots Randolph', 'La cucaracha ~ Louis Armstrong', 'I’m a Believer ~ The Monkees']],
  ['Infantil', 'Para leer en pijama.', [
    'Pure Imagination ~ Gene Wilder', 'Over the Rainbow ~ Israel Kamakawiwoʻole', 'You’ve Got a Friend in Me ~ Randy Newman', 'My Neighbor Totoro ~ Joe Hisaishi', 'Manuelita la tortuga ~ María Elena Walsh', 'Peter and the Wolf ~ Prokofiev', 'Rainbow Connection ~ Kermit']],
  ['Latinoamérica', 'De los Andes al Caribe, con la ventana abierta.', [
    'Gracias a la vida ~ Violeta Parra', 'La tierra del olvido ~ Carlos Vives', 'Alfonsina y el mar ~ Mercedes Sosa', 'Chan Chan ~ Buena Vista Social Club', 'El pescador ~ Totó la Momposina', 'Libertango ~ Astor Piazzolla', 'Caballo viejo ~ Simón Díaz', 'La flor de la canela ~ Chabuca Granda']],
  ['No ficción / Desarrollo', 'Fondo tranquilo para subrayar.', [
    'Here Comes the Sun ~ The Beatles', 'Nuvole Bianche ~ Ludovico Einaudi', 'Weightless ~ Marconi Union', 'Lovely Day ~ Bill Withers', 'Avril 14th ~ Aphex Twin', 'River Flows in You ~ Yiruma', 'Three Little Birds ~ Bob Marley']],
  ['Novela contemporánea', 'Canciones que ya parecen un capítulo.', [
    'Fast Car ~ Tracy Chapman', 'Holocene ~ Bon Iver', 'Fade Into You ~ Mazzy Star', 'Skinny Love ~ Bon Iver', 'Both Sides Now ~ Joni Mitchell', 'Mystery of Love ~ Sufjan Stevens', 'Dreams ~ Fleetwood Mac']],
  ['Novela gráfica / Cómic', 'Viñetas con volumen.', [
    'Tank! ~ Seatbelts', 'Sunflower ~ Post Malone', 'Feel Good Inc. ~ Gorillaz', 'Batman Theme ~ Danny Elfman', 'Take On Me ~ a-ha', 'Aruarian Dance ~ Nujabes', 'Battle Without Honor or Humanity ~ Tomoyasu Hotei']],
  ['Novela histórica', 'Velas, cartas y otro siglo.', [
    'Greensleeves ~ Loreena McKennitt', 'Sarabande ~ Handel', 'Dawn ~ Jean-Yves Thibaudet', 'Lara’s Theme ~ Maurice Jarre', 'Asturias ~ Albéniz', 'Schindler’s List ~ John Williams', 'The Lark Ascending ~ Vaughan Williams']],
  ['Oriente / Espiritualidad', 'Té, lluvia y una página cada vez.', [
    'Merry Christmas Mr. Lawrence ~ Ryuichi Sakamoto', 'One Summer’s Day ~ Joe Hisaishi', 'Silk Road ~ Kitaro', 'Energy Flow ~ Ryuichi Sakamoto', 'Ong Namo ~ Snatam Kaur', 'Morning Love ~ Ravi Shankar', 'River Flows in You ~ Yiruma']],
  ['Poesía / Teatro', 'Palabras que ya venían con música.', [
    'Suzanne ~ Leonard Cohen', 'Paraules d’amor ~ Joan Manuel Serrat', 'Te recuerdo Amanda ~ Víctor Jara', 'Clair de Lune ~ Debussy', 'Ojalá ~ Silvio Rodríguez', 'Cantares ~ Joan Manuel Serrat', 'Romeo and Juliet ~ Dire Straits']],
  ['Romance', 'Para el momento en que por fin se dan la mano.', [
    'At Last ~ Etta James', 'Lover ~ Taylor Swift', 'Dawn ~ Jean-Yves Thibaudet', 'Kiss Me ~ Sixpence None the Richer', 'Perfect ~ Ed Sheeran', 'La vie en rose ~ Édith Piaf', 'Until I Found You ~ Stephen Sanchez', 'Can’t Help Falling in Love ~ Elvis Presley']],
  ['Terror / Misterio', 'Mejor con la luz del pasillo encendida.', [
    'Tubular Bells ~ Mike Oldfield', 'Red Right Hand ~ Nick Cave', 'Danse Macabre ~ Saint-Saëns', 'Lullaby ~ The Cure', 'Halloween Theme ~ John Carpenter', 'People Are Strange ~ The Doors', 'Season of the Witch ~ Donovan']],
  ['Thriller', 'Alguien sabe algo que tú no.', [
    'Lux Aeterna ~ Clint Mansell', 'Every Breath You Take ~ The Police', 'Teardrop ~ Massive Attack', 'Hand Covers Bruise ~ Trent Reznor', 'In the Air Tonight ~ Phil Collins', 'Glory Box ~ Portishead', 'Seven Nation Army ~ The White Stripes']],
];

const canciones = (lista) => lista.map((c) => {
  const [t, a, yt] = c.split(' ~ ');
  return yt ? { t, a, yt } : { t, a };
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
