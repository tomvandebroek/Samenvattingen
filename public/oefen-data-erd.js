/* Oefensituaties: ERD (StarUML-stijl met PK, AK, genummerde FK, NNA/NA en kraaienpoten). */
(function () {
  const E = (id, x, y, name, cols, w) => ({ t: 'erd', id, x, y, name, cols, w: w || 200 });
  const R = (a, b, ca, cb, num, o) => Object.assign({ t: 'line', a, b, erd: true, ca, cb, num: String(num), kind: 'assoc' }, o || {});
  const NOT = 'Een <b>kraaienpoot</b> (drie streepjes) staat aan de <b>veel-kant</b>. Het bolletje of streepje ernaast zegt of het <b>0</b> (optioneel) of <b>1</b> (verplicht) is.';

  /* 1. Sportclub */
  const club = {
    titel: 'Sportfederatie: clubs en leden (1-op-veel)',
    alt: 'ERD met Club en Member in een 1-op-veel relatie',
    story: [
      ['a', 'Een sportfederatie houdt gegevens bij van clubs en hun leden.'], ' ',
      ['b', 'Een club heeft een naam, die uniek is, en een stad.'], ' ',
      ['c', 'Een lid heeft een lidnummer (uniek), een naam, een voornaam en een leeftijd.'], ' ',
      ['d', 'Elk lid hoort bij precies één club. Een club kan veel leden hebben, of nog geen.']
    ],
    steps: [
      { z: 'b', titel: 'Stap 1: de entiteit Club en haar attributen.', uitleg: 'Een <b>entiteit</b> is een soort ding waarover je gegevens bewaart. Naam in <b>enkelvoud</b> met <b>hoofdletter</b>. Attributen in <b>camelCase</b> met kleine letter, met <b>één waarde per record</b>.', items: [E('club', 60, 60, 'Club', [['name'], ['city']])] },
      { z: 'b', titel: 'Stap 2 en 3: PK, AK en NNA/NA.', uitleg: 'Elke entiteit krijgt een <b>PK</b> (primary key), bovenaan: uniek, zonder betekenis, nooit leeg. Voor kernentiteiten meestal een <b>surrogate key</b> (<code>clubId</code>). De <b>AK</b> (alternate key) is wat uit de opgave uniek is (<code>name</code>). <b>NNA</b> = mag niet leeg, <b>NA</b> = mag leeg.', items: [E('club', 60, 60, 'Club', [['clubId', 'PK', true], ['name', 'AK NNA'], ['city', 'NNA']])] },
      { z: 'c', titel: 'Stap 1: de entiteit Member.', uitleg: 'Een tweede entiteit. <b>Let op:</b> staat er "leeftijd" in de opgave, bewaar dan <code>dateOfBirth</code>: een leeftijd verandert elk jaar, een geboortedatum niet.', items: [E('member', 430, 20, 'Member', [['memberNumber'], ['surName'], ['firstName'], ['dateOfBirth', '', true]], 230)] },
      { z: 'c', titel: 'Stap 2 en 3: sleutels en NNA.', uitleg: '<code>memberId</code> wordt de surrogate <b>PK</b>, <code>memberNumber</code> de <b>AK</b> (uniek in de opgave). Alle attributen zijn <b>NNA</b>.', items: [E('member', 430, 20, 'Member', [['memberId', 'PK', true], ['memberNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA'], ['dateOfBirth', 'NNA']], 230)] },
      { z: 'd', titel: 'Stap 4 en 6: de relatie en de FK.', uitleg: 'Een lid hoort bij <b>één</b> club, een club heeft <b>veel</b> leden: een <b>1-op-veel relatie</b>. De <b>FK</b> staat altijd aan de <b>veel-kant</b>, krijgt het <b>nummer van de relatie</b> (<code>FK1</code>) en bevat de volledige PK van de 1-kant. "Precies één club" betekent <b>1..1</b> aan de 1-kant, dus de FK is <b>NNA</b>. ' + NOT, tip: 'Beschrijving, altijd in twee richtingen: "Een lid heeft 1 club. Een club heeft 0 of meer leden."', items: [E('member', 430, 20, 'Member', [['memberId', 'PK'], ['memberNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA'], ['dateOfBirth', 'NNA'], ['clubId', 'FK1 NNA', true]], 230), R('club', 'member', '1..1', '0..*', 1)] }
    ],
    check: ['De FK clubId staat bij Member (veel-kant) en heeft nummer 1, zoals de relatie.', 'Elke entiteit heeft een PK bovenaan en een AK waar dat past.', 'Je bewaart dateOfBirth in plaats van leeftijd.']
  };

  /* 2. Boekhandel: veel-op-veel */
  const books = {
    titel: 'Boekhandel: veel-op-veel',
    alt: 'ERD met Book, Author en de associatie-entiteit BookAuthor',
    story: [
      ['a', 'Een boekhandel wil bijhouden welke boeken er zijn en wie ze geschreven heeft.'], ' ',
      ['b', 'Een boek heeft een ISBN (uniek), een titel en een prijs.'], ' ',
      ['c', 'Een auteur heeft een naam en een geboortedatum.'], ' ',
      ['d', 'Een boek kan door meerdere auteurs geschreven zijn, en een auteur kan meerdere boeken schrijven.'], ' ',
      ['e', 'Per boek bewaren we ook in welke volgorde de auteurs op de kaft staan.']
    ],
    steps: [
      { z: 'b', titel: 'Kernentiteit Book.', uitleg: '<code>bookId</code> is de surrogate <b>PK</b>, <code>isbn</code> de <b>AK</b> (uniek uit de opgave).', items: [E('book', 30, 30, 'Book', [['bookId', 'PK'], ['isbn', 'AK NNA'], ['title', 'NNA'], ['price', 'NNA']])] },
      { z: 'c', titel: 'Kernentiteit Author.', uitleg: 'Een auteur heeft geen echt uniek attribuut in de opgave. Een AK is dan niet verplicht. Zeker bij namen: twee auteurs kunnen dezelfde naam hebben.', items: [E('author', 540, 30, 'Author', [['authorId', 'PK'], ['name', 'NNA'], ['dateOfBirth', 'NNA']])] },
      { z: 'd', titel: 'Stap 5: veel-op-veel oplossen.', uitleg: 'Een boek heeft veel auteurs <b>en</b> een auteur veel boeken: een <b>veel-op-veel</b> relatie. Die kan een databank niet rechtstreeks. Je plaatst er een <b>associatie-entiteit</b> tussen: <code>BookAuthor</code>. Die heeft <b>twee relaties</b> (1 en 2), elk <b>1-op-veel</b>, met de FK\'s in de associatie-entiteit. Samen vormen die FK\'s de <b>samengestelde PK</b>.', tip: 'Een associatie-entiteit heeft altijd twee keer een 1..1 aan de 1-kant. Haar FK\'s zijn dus altijd NNA.', items: [E('ba', 285, 250, 'BookAuthor', [['bookId', 'PK FK1', true], ['authorId', 'PK FK2', true]]), R('book', 'ba', '1..1', '0..*', 1), R('author', 'ba', '1..1', '0..*', 2)] },
      { z: 'e', titel: 'Attribuut op de associatie.', uitleg: 'De <b>volgorde</b> hoort bij de combinatie van boek en auteur, niet bij het boek of de auteur alleen. Dus komt <code>authorOrder</code> in de <b>associatie-entiteit</b>.', items: [E('ba', 285, 250, 'BookAuthor', [['bookId', 'PK FK1'], ['authorId', 'PK FK2'], ['authorOrder', 'NNA', true]])] }
    ],
    check: ['Er is geen directe lijn tussen Book en Author.', 'BookAuthor heeft twee FK\'s (FK1 en FK2) die samen de PK vormen.', 'authorOrder staat in BookAuthor.']
  };

  /* 3. Cursus-inschrijving */
  const enr = {
    titel: 'Hogeschool: inschrijvingen met punten',
    alt: 'ERD met Teacher, Course, Student en Enrollment',
    story: [
      ['a', 'Een hogeschool bewaart docenten, cursussen en studenten.'], ' ',
      ['b', 'Een cursus heeft een code (uniek), een naam en studiepunten. Elke cursus wordt gegeven door precies één docent. Een docent heeft een naam en kan meerdere cursussen geven.'], ' ',
      ['c', 'Een student heeft een studentennummer (uniek), een naam en een geboortedatum.'], ' ',
      ['d', 'Studenten schrijven zich in voor cursussen. We bewaren wanneer ze zich inschreven en welk punt ze behaalden, dat er pas na de examens is.']
    ],
    steps: [
      { z: 'b', titel: 'Docent en cursus met relatie 1.', uitleg: '<b>Eén</b> docent per cursus, <b>veel</b> cursussen per docent: de FK <code>teacherId</code> komt bij <b>Course</b> (veel-kant), nummer <b>1</b>, <b>NNA</b>. Studiepunten zijn <code>credits</code>.', items: [E('teacher', 30, 40, 'Teacher', [['teacherId', 'PK'], ['name', 'NNA']], 180), E('course', 320, 40, 'Course', [['courseId', 'PK'], ['code', 'AK NNA'], ['name', 'NNA'], ['credits', 'NNA'], ['teacherId', 'FK1 NNA']]), R('teacher', 'course', '1..1', '0..*', 1)] },
      { z: 'c', titel: 'De entiteit Student.', uitleg: 'Weer een kernentiteit met surrogate key en AK (<code>studentNumber</code>).', items: [E('student', 620, 250, 'Student', [['studentId', 'PK'], ['studentNumber', 'AK NNA'], ['name', 'NNA'], ['dateOfBirth', 'NNA']])] },
      { z: 'd', titel: 'Student en Course: veel-op-veel.', uitleg: 'Een student volgt meerdere cursussen, een cursus heeft meerdere studenten. Los dat op met de associatie-entiteit <b>Enrollment</b> en twee relaties (2 en 3).', items: [E('enr', 320, 250, 'Enrollment', [['studentId', 'PK FK2', true], ['courseId', 'PK FK3', true]]), R('student', 'enr', '1..1', '0..*', 2), R('course', 'enr', '1..1', '0..*', 3)] },
      { z: 'd', titel: 'Attributen van de inschrijving.', uitleg: '<code>enrollmentDate</code> en <code>grade</code> horen bij de <b>combinatie</b> student + cursus, dus in Enrollment. De <code>grade</code> is er pas na de examens, dus <b>NA</b> (mag leeg).', items: [E('enr', 320, 250, 'Enrollment', [['studentId', 'PK FK2'], ['courseId', 'PK FK3'], ['enrollmentDate', 'NNA', true], ['grade', 'NA', true]])] }
    ],
    check: ['Teacher—Course is relatie 1 met FK1 in Course.', 'Enrollment heeft twee FK\'s die samen de PK zijn.', 'grade is NA, enrollmentDate is NNA.']
  };

  /* 4. Videoclub */
  const video = {
    titel: 'Videoclub: films, leden en verhuur',
    alt: 'ERD met Movie, Language, Category, Member en Rental',
    story: [
      ['a', 'Een videoclub bewaart haar films en leden.'], ' ',
      ['b', 'Een film heeft een titel (uniek), een inhoud en een releasedatum, en hoort bij één taal (code en naam, zoals EN - English) en één categorie. Taal en categorie bewaren we apart, anders staan dezelfde woorden vele keren herhaald.'], ' ',
      ['c', 'Een lid heeft een lidnummer (uniek), een naam, een voornaam en een geslacht.'], ' ',
      ['d', 'Leden huren films en we bewaren de huurdatum. Eenzelfde lid kan eenzelfde film meerdere keren huren.']
    ],
    steps: [
      { z: 'b', titel: 'De entiteit Movie.', uitleg: 'Eerst enkel de eigen gegevens van een film. Taal en categorie komen er via relaties bij.', items: [E('movie', 320, 120, 'Movie', [['movieId', 'PK'], ['title', 'AK NNA'], ['content', 'NA'], ['releaseDate', 'NNA']])] },
      { z: 'b', titel: 'Taal en categorie als aparte entiteiten.', uitleg: '"Taal" en "categorie" worden elk een <b>entiteit</b> met een 1-op-veel relatie naar Movie (relatie 1 en 2). Alle films die dezelfde taal gebruiken verwijzen naar dezelfde rij: geen herhaling. De FK\'s komen in <b>Movie</b>.', items: [E('lang', 30, 30, 'Language', [['languageId', 'PK'], ['code', 'AK NNA'], ['name', 'NNA']], 180), E('cat', 30, 240, 'Category', [['categoryId', 'PK'], ['name', 'AK NNA']], 180), E('movie', 320, 120, 'Movie', [['movieId', 'PK'], ['title', 'AK NNA'], ['content', 'NA'], ['releaseDate', 'NNA'], ['languageId', 'FK1 NNA', true], ['categoryId', 'FK2 NNA', true]]), R('lang', 'movie', '1..1', '0..*', 1), R('cat', 'movie', '1..1', '0..*', 2)] },
      { z: 'c', titel: 'De entiteit Member.', uitleg: 'Een geslacht (<code>gender</code>) is een gewoon attribuut.', items: [E('mem', 620, 360, 'Member', [['memberId', 'PK'], ['memberNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA'], ['gender', 'NNA']])] },
      { z: 'd', titel: 'Rental: associatie-entiteit met eigen PK.', uitleg: 'Een lid kan <b>dezelfde film meermaals</b> huren. Dan is de combinatie lid + film niet uniek, dus kan ze geen PK zijn. Rental krijgt daarom een eigen surrogate key <code>rentalId</code>, plus twee FK\'s (relatie 3 en 4) en het attribuut <code>rentalDate</code>.', tip: 'Samengestelde PK (twee FK\'s) enkel als de combinatie echt maar één keer kan voorkomen.', items: [E('rent', 620, 100, 'Rental', [['rentalId', 'PK'], ['rentalDate', 'NNA'], ['memberId', 'FK3 NNA'], ['movieId', 'FK4 NNA']], 190), R('mem', 'rent', '1..1', '0..*', 3), R('movie', 'rent', '1..1', '0..*', 4)] }
    ],
    check: ['Er zijn vier relaties met nummers 1 tot en met 4 en de FK\'s dragen dezelfde nummers.', 'Rental heeft een eigen PK (rentalId).', 'Taal en categorie zijn aparte entiteiten.']
  };

  /* 5. Werknemers: optioneel en recursief */
  const emp = {
    titel: 'Bedrijf: optionele en recursieve relatie',
    alt: 'ERD met Department en Employee, een optionele relatie en een recursieve relatie',
    story: [
      ['a', 'Een bedrijf bewaart haar werknemers en afdelingen.'], ' ',
      ['b', 'Een afdeling heeft een naam, die uniek is. Een werknemer heeft een personeelsnummer (uniek), een naam en een voornaam.'], ' ',
      ['c', 'Een werknemer werkt op één afdeling, maar een nieuwe werknemer heeft soms nog geen afdeling.'], ' ',
      ['d', 'Elke werknemer heeft hoogstens één directe chef, en die chef is zelf ook een werknemer.']
    ],
    steps: [
      { z: 'b', titel: 'Department.', uitleg: 'Een kernentiteit met surrogate PK en de unieke naam als AK.', items: [E('dep', 40, 100, 'Department', [['departmentId', 'PK'], ['name', 'AK NNA']], 190)] },
      { z: 'b', titel: 'Employee.', uitleg: 'Weer een kernentiteit met <code>employeeNumber</code> als AK.', items: [E('emp', 400, 70, 'Employee', [['employeeId', 'PK'], ['employeeNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA']], 220)] },
      { z: 'c', titel: 'Een optionele relatie (0..1).', uitleg: '"Soms nog geen afdeling": een werknemer mag zonder afdeling bestaan. Dus aan de 1-kant staat <b>0..1</b> (bolletje) en de FK <code>departmentId</code> is <b>NA</b> (mag leeg). Een <b>0..1</b> betekent altijd dat de hele FK <b>NA</b> is, een <b>1..1</b> dat ze <b>NNA</b> is.', items: [E('emp', 400, 70, 'Employee', [['employeeId', 'PK'], ['employeeNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA'], ['departmentId', 'FK1 NA', true], ['managerId', 'FK2 NA']], 220), R('dep', 'emp', '0..1', '0..*', 1)] },
      { z: 'd', titel: 'Een recursieve relatie.', uitleg: 'Een entiteit die naar <b>zichzelf</b> verwijst: de lijn vertrekt en eindigt bij <b>Employee</b>. Relatie <b>2</b> met FK <code>managerId</code>. Die verwijst naar de <code>employeeId</code> van een <b>andere</b> werknemer, en is <b>NA</b>, want de baas heeft zelf geen chef. Let op: geef de FK een duidelijke naam, want <code>employeeId</code> bestaat al.', tip: 'Aan de 1-kant staat de chef (0..1), aan de veel-kant de werknemers die rapporteren (0..*).', items: [E('emp', 400, 70, 'Employee', [['employeeId', 'PK'], ['employeeNumber', 'AK NNA'], ['surName', 'NNA'], ['firstName', 'NNA'], ['departmentId', 'FK1 NA'], ['managerId', 'FK2 NA', true]], 220), R('emp', 'emp', '0..1', '0..*', 2)] }
    ],
    check: ['Beide FK\'s zijn NA, want beide relaties zijn optioneel.', 'De recursieve relatie heeft een eigen nummer (2) en een eigen FK (managerId).', 'De FK\'s staan in Employee, de veel-kant.']
  };

  OEF.add({ id: 'erd', title: '🗄️ ERD', renderer: 'free',
    intro: 'Volg het <b>6-stappenplan</b>: kernentiteiten en attributen, datatypes en NA/NNA, PK en AK, 1-op-veel relaties met genummerde FK, veel-op-veel via een associatie-entiteit, optionaliteit. Op het examen teken je dit in StarUML.',
    situaties: [club, books, enr, video, emp] });
})();
