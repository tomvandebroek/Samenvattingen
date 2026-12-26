/* Oefensituaties: use case diagram (5 verhaaltjes). Coördinaten in pixels. */
(function () {
  const A = (id, x, y, text, passive) => ({ t: 'actor', id, x, y, text, passive });
  const U = (id, x, y, text) => ({ t: 'uc', id, x, y, text });
  const ln = (a, b, kind, o) => Object.assign({ t: 'line', a, b, kind: kind || 'assoc' }, o || {});
  const sys = (x, y, w, h, text) => ({ t: 'sys', x, y, w, h, text });
  const GREN = 'De systeemgrens (rechthoek met de naam van het systeem) toont wat <b>binnen</b> het systeem valt. Actoren staan er altijd <b>buiten</b>.';

  /* 1. Bibliotheek: basis */
  const bib = {
    titel: 'Bibliotheek: de basis',
    alt: 'Use case diagram van een bibliotheek met leden en bibliothecaris',
    story: [
      ['a', 'Een bibliotheek wil een systeem om haar boeken te beheren.'], ' ',
      ['b', 'Een lid kan in de catalogus boeken zoeken en een boek reserveren.'], ' ',
      ['c', 'De bibliothecaris registreert wanneer een lid een boek ontleent en wanneer het terugkomt.']
    ],
    steps: [
      { z: 'a', titel: 'De systeemgrens.', uitleg: GREN, items: [sys(190, 20, 440, 380, 'Library system')] },
      { z: 'b', titel: 'De actor Member.', uitleg: 'Een <b>actor</b> is iemand (of iets) <b>buiten</b> het systeem die met het systeem werkt. Je tekent een poppetje met de <b>rol</b> als naam (Member, niet "Jan"). Een actor die zelf iets <b>start</b> noemen we een <b>actieve</b> actor.', items: [A('mem', 80, 100, 'Member')] },
      { z: 'b', titel: 'Use cases van het lid.', uitleg: 'Een <b>use case</b> is een ovaal met een naam in de vorm <b>werkwoord + zelfstandig naamwoord</b>: <code>Search book</code>, <code>Reserve book</code>. Een <b>association</b> (gewone lijn) verbindt de actor met de use cases die hij kan uitvoeren.', items: [U('u1', 410, 90, 'Search book'), U('u2', 410, 170, 'Reserve book'), ln('mem', 'u1'), ln('mem', 'u2')] },
      { z: 'c', titel: 'De actor Librarian.', uitleg: 'Een tweede rol met andere rechten. Wie de bibliothecaris is, doet er niet toe: het gaat om de <b>rol</b>.', items: [A('lib', 740, 260, 'Librarian')] },
      { z: 'c', titel: 'Use cases van de bibliothecaris.', uitleg: 'Eén zin met twee handelingen geeft <b>twee use cases</b>: <code>Register loan</code> en <code>Register return</code>. Elke actor krijgt een lijn naar zijn eigen use cases. Het lid heeft hier géén lijn naar <code>Register loan</code>: het lid doet het niet zelf.', tip: 'Houd je use cases op het niveau van een zinvolle taak voor de actor, niet op het niveau van elke klik.', items: [U('u3', 410, 270, 'Register loan'), U('u4', 410, 350, 'Register return'), ln('lib', 'u3'), ln('lib', 'u4')] }
    ],
    check: ['Alle use cases staan binnen de systeemgrens, de actoren erbuiten.', 'Use cases beginnen met een werkwoord.', 'De actor Member is niet verbonden met Register loan.']
  };

  /* 2. Webshop: include + passieve actor */
  const shop = {
    titel: 'Webshop: include en passieve actor',
    alt: 'Use case diagram van een webshop met include en een externe betaaldienst',
    story: [
      ['a', 'Een webshop laat bezoekers producten kopen.'], ' ',
      ['b', 'Een klant kan producten bekijken en een bestelling plaatsen.'], ' ',
      ['c', 'Elke bestelling moet altijd betaald worden. Dat gebeurt via een externe betaaldienst, die enkel een betaling uitvoert en zelf nooit iets start.'], ' ',
      ['d', 'Bij elke bestelling controleert het systeem ook altijd de voorraad.'], ' ',
      ['e', 'Een beheerder beheert de producten in de winkel.']
    ],
    steps: [
      { z: 'a', titel: 'Systeemgrens en actor Customer.', uitleg: GREN, items: [sys(190, 20, 480, 420, 'Webshop'), A('cus', 80, 90, 'Customer')] },
      { z: 'b', titel: 'Twee use cases.', uitleg: 'De klant kan <code>Browse products</code> en <code>Place order</code>. Elk met een gewone lijn (association).', items: [U('b1', 400, 80, 'Browse products'), U('b2', 330, 180, 'Place order'), ln('cus', 'b1'), ln('cus', 'b2')] },
      { z: 'c', titel: 'include: verplicht onderdeel.', uitleg: '"Altijd" is het sleutelwoord: <code>Pay order</code> is een <b>include</b> van <code>Place order</code>. Teken een <b>stippellijn met open pijl</b> <b>van de hoofd-use case naar de verplichte</b> met het label <code>«include»</code>. Zonder betalen geen bestelling.', tip: 'include = altijd. De pijl loopt van het geheel naar het stuk dat erbij hoort.', items: [U('b3', 570, 180, 'Pay order'), ln('b2', 'b3', 'include', { label: '«include»' })] },
      { z: 'c', titel: 'Een passieve actor.', uitleg: 'De betaaldienst <b>start niets zelf</b>, hij voert enkel een betaling uit wanneer het systeem erom vraagt. Zo\'n <b>passieve actor</b> zet je meestal aan de <b>rechterkant</b>, verbonden met de use case waar hij aan meewerkt.', items: [A('pay', 790, 130, 'Payment provider', true), ln('pay', 'b3')] },
      { z: 'd', titel: 'Tweede include.', uitleg: 'Ook de voorraadcontrole gebeurt <b>altijd</b>, dus nog een <code>«include»</code> vanuit <code>Place order</code>. Een use case mag meerdere includes hebben. Het is een deel van de bestelling, geen aparte taak van de klant, dus de klant krijgt <b>geen</b> lijn ernaartoe.', items: [U('b4', 330, 290, 'Check stock'), ln('b2', 'b4', 'include', { label: '«include»' })] },
      { z: 'e', titel: 'Tweede actor: Administrator.', uitleg: '<code>Manage products</code> is een <b>beheer-use case</b>: de beheerder past iets aan zodat anderen er later gebruik van kunnen maken.', items: [A('adm', 80, 330, 'Administrator'), U('b5', 400, 380, 'Manage products'), ln('adm', 'b5')] }
    ],
    check: ['Pay order en Check stock zijn includes (stippellijn, pijl naar de verplichte use case).', 'De betaaldienst staat rechts als passieve actor.', 'Alle includes vertrekken bij Place order.']
  };

  /* 3. Fitnessclub: extend */
  const gym = {
    titel: 'Fitnessclub: extend',
    alt: 'Use case diagram van een fitnessclub met een extend voor late annulering',
    story: [
      ['a', 'Een fitnessclub laat leden zich inschrijven voor groepslessen en hun inschrijving annuleren.'], ' ',
      ['b', 'Annuleert een lid minder dan 24 uur voor de les, dan wordt er een annuleringskost aangerekend. Anders niet.'], ' ',
      ['c', 'Een trainer beheert het lesrooster.']
    ],
    steps: [
      { z: 'a', titel: 'Systeemgrens en Member.', uitleg: GREN, items: [sys(190, 20, 520, 360, 'Fitness club system'), A('mem', 80, 120, 'Member')] },
      { z: 'a', titel: 'Twee use cases van het lid.', uitleg: 'Het lid kan <code>Book class</code> en <code>Cancel booking</code>.', items: [U('g1', 360, 90, 'Book class'), U('g2', 360, 200, 'Cancel booking'), ln('mem', 'g1'), ln('mem', 'g2')] },
      { z: 'b', titel: 'extend: soms een extra.', uitleg: '"Enkel als" wijst op een <b>extend</b>. <code>Charge cancellation fee</code> gebeurt <b>niet altijd</b>, maar bovenop <code>Cancel booking</code> als een voorwaarde klopt. De <b>pijl loopt omgekeerd aan include</b>: <b>van het optionele extra naar de hoofd-use case</b>, met <code>«extend»</code>.', tip: 'include = altijd, pijl van het geheel naar het stuk. extend = soms, pijl van het extra naar het geheel.', items: [U('g3', 590, 200, 'Charge cancellation fee|(late cancellation)'), ln('g3', 'g2', 'extend', { label: '«extend»' })] },
      { z: 'b', titel: 'De voorwaarde als notitie.', uitleg: 'Zet de voorwaarde (de "extension condition") in een <b>notitie</b> bij de extend-pijl. Zo ziet de lezer meteen wanneer de extend geldt.', items: [{ t: 'note', id: 'n1', x: 470, y: 275, w: 210, text: 'Voorwaarde: de annulering gebeurt|minder dan 24 uur voor de les' }, ln('n1', 'g3', 'dash')] },
      { z: 'c', titel: 'Actor Trainer en beheer.', uitleg: '<code>Manage class schedule</code> is een <b>beheer-use case</b>. De trainer is een eigen actor met een eigen lijn.', items: [A('tr', 80, 270, 'Trainer'), U('g4', 330, 320, 'Manage class schedule'), ln('tr', 'g4')] }
    ],
    check: ['De extend-pijl wijst naar Cancel booking (niet omgekeerd).', 'De voorwaarde staat ergens bij de extend.', 'Book class en Cancel booking zijn niet door een include verbonden.']
  };

  /* 4. Ziekenhuis: generalisatie van actoren */
  const hosp = {
    titel: 'Ziekenhuis: generalisatie van actoren',
    alt: 'Use case diagram van een ziekenhuis met generalisatie van actoren en een passieve verzekeraar',
    story: [
      ['a', 'In een ziekenhuis is zowel een arts als een receptionist een personeelslid.'], ' ',
      ['b', 'Elk personeelslid kan het dossier van een patiënt bekijken.'], ' ',
      ['c', 'Enkel een arts schrijft voorschriften.'], ' ',
      ['d', 'Enkel een receptionist plant afspraken. Daarbij wordt altijd de dekking bij de ziekteverzekering nagekeken, die enkel antwoordt wanneer het systeem haar iets vraagt.']
    ],
    steps: [
      { z: 'a', titel: 'Een algemene actor.', uitleg: GREN, items: [sys(270, 20, 480, 480, 'Hospital system'), A('staff', 90, 210, 'Staff')] },
      { z: 'a', titel: 'Generalisatie van actoren.', uitleg: 'Een <b>generalisatie</b> tussen actoren toont "is een": een arts <b>is een</b> personeelslid. Teken een <b>volle lijn met holle driehoek</b>, die wijst naar de <b>algemene</b> actor (Staff). De gespecialiseerde actoren erven alles wat Staff kan.', items: [A('doc', 90, 40, 'Doctor'), A('rec', 90, 380, 'Receptionist'), ln('doc', 'staff', 'gen'), ln('rec', 'staff', 'gen')] },
      { z: 'b', titel: 'Use case voor Staff.', uitleg: '<code>View patient file</code> verbind je enkel met <b>Staff</b>. Door de generalisatie kunnen Doctor én Receptionist het ook, zonder dat je extra lijnen moet trekken.', tip: 'Tel je op het examen punten per lijn? Een lijn naar de algemene actor is genoeg.', items: [U('h1', 500, 200, 'View patient file'), ln('staff', 'h1')] },
      { z: 'c', titel: 'Use case voor Doctor.', uitleg: 'Wat enkel een arts doet, verbind je enkel met <b>Doctor</b>.', items: [U('h2', 500, 70, 'Write prescription'), ln('doc', 'h2')] },
      { z: 'd', titel: 'Use case voor Receptionist.', uitleg: 'Idem voor <code>Plan appointment</code>: enkel met <b>Receptionist</b>.', items: [U('h3', 450, 340, 'Plan appointment'), ln('rec', 'h3')] },
      { z: 'd', titel: 'include en passieve actor.', uitleg: 'De dekking wordt <b>altijd</b> nagekeken: een <code>«include»</code> van <code>Plan appointment</code> naar <code>Verify insurance coverage</code>. De verzekeraar start niets zelf, dus een <b>passieve actor</b> aan de rechterkant.', items: [U('h4', 540, 440, 'Verify insurance coverage'), ln('h3', 'h4', 'include', { label: '«include»', lside: 1 }), A('ins', 870, 400, 'Insurance', true), ln('ins', 'h4')] }
    ],
    check: ['De driehoeken van de generalisatie wijzen naar Staff.', 'View patient file is enkel met Staff verbonden.', 'Insurance staat rechts en is verbonden met de ingesloten use case.']
  };

  /* 5. Fietsverhuur: alles samen */
  const bike = {
    titel: 'Fietsverhuur: alles samen',
    alt: 'Use case diagram van een fietsverhuur met include, extend en een passieve actor',
    story: [
      ['a', 'Een fietsverhuurbedrijf wil een systeem. Een klant reserveert online een fiets.'], ' ',
      ['b', 'Aan de balie geeft een medewerker de fiets mee. Daarbij betaalt de klant altijd een waarborg, via een externe betaaldienst die enkel uitvoert wat het systeem vraagt.'], ' ',
      ['c', 'Wanneer de klant de fiets terugbrengt, neemt de medewerker ze terug. Is de fiets beschadigd, dan worden ook de herstelkosten aangerekend.'], ' ',
      ['d', 'De manager beheert het fietsenpark en de prijzen.']
    ],
    steps: [
      { z: 'a', titel: 'Systeem en klant.', uitleg: GREN, items: [sys(230, 20, 560, 540, 'Bike rental system'), A('cus', 90, 70, 'Customer')] },
      { z: 'a', titel: 'Reserveren.', uitleg: 'De klant reserveert zelf online, dus <b>de klant is actor</b> van <code>Reserve bike</code>.', items: [U('r1', 520, 90, 'Reserve bike'), ln('cus', 'r1')] },
      { z: 'b', titel: 'De medewerker.', uitleg: 'Aan de balie werkt de medewerker met het systeem, niet de klant. Dus een actor <b>Employee</b> met <code>Hand over bike</code>. De klant krijgt hier geen lijn.', items: [A('emp', 90, 270, 'Employee'), U('r2', 430, 220, 'Hand over bike'), ln('emp', 'r2')] },
      { z: 'b', titel: 'include en passieve actor.', uitleg: '"Altijd een waarborg": <code>Pay deposit</code> is een <b>include</b>. De betaaldienst start niets zelf: <b>passieve actor</b> rechts.', items: [U('r3', 670, 220, 'Pay deposit'), ln('r2', 'r3', 'include', { label: '«include»' }), A('pp', 880, 180, 'Payment provider', true), ln('pp', 'r3')] },
      { z: 'c', titel: 'Terugbrengen.', uitleg: '<code>Take back bike</code> is een use case van de medewerker.', items: [U('r4', 430, 330, 'Take back bike'), ln('emp', 'r4')] },
      { z: 'c', titel: 'extend: enkel bij schade.', uitleg: '"Is de fiets beschadigd": dat gebeurt <b>soms</b>, dus een <b>extend</b>. De pijl loopt van <code>Charge repair costs</code> naar <code>Take back bike</code>.', items: [U('r5', 670, 330, 'Charge repair costs'), ln('r5', 'r4', 'extend', { label: '«extend»' }), { t: 'note', id: 'n1', x: 595, y: 385, w: 180, text: 'Voorwaarde: fiets is beschadigd' }, ln('n1', 'r5', 'dash')] },
      { z: 'd', titel: 'Beheer door de manager.', uitleg: 'Fietsen en prijzen beheren zijn <b>beheer-use cases</b>. De manager krijgt een eigen actor.', items: [A('man', 90, 450, 'Manager'), U('r6', 430, 450, 'Manage bikes'), U('r7', 430, 520, 'Manage prices'), ln('man', 'r6'), ln('man', 'r7')] }
    ],
    check: ['Customer heeft enkel een lijn naar Reserve bike.', 'Pay deposit is een include, Charge repair costs een extend (pijlen in de juiste richting).', 'Payment provider staat rechts.']
  };

  OEF.add({ id: 'uc', title: '👤 Use case diagram', renderer: 'free',
    intro: 'Wie doet wat met het systeem? Zoek in het verhaaltje <b>actoren</b> (rollen buiten het systeem), <b>use cases</b> (werkwoord + zelfstandig naamwoord), woorden als "altijd" (<b>include</b>) en "soms/enkel als" (<b>extend</b>).',
    situaties: [bib, shop, gym, hosp, bike] });
})();
