/* Oefensituaties: class diagram (5 verhaaltjes). */
(function () {
  const C = (id, x, y, name, o) => Object.assign({ t: 'cls', id, x, y, name }, o || {});
  const ln = (a, b, kind, o) => Object.assign({ t: 'line', a, b, kind }, o || {});

  /* 1. Student: klasse, attributen, operaties, enum */
  const stu = {
    titel: 'Student: attributen, operaties en enum',
    alt: 'Class diagram van Student met attributen, een afgeleid attribuut, operaties en een enumeration Gender',
    story: [
      ['a', 'Een school wil haar studenten bijhouden.'], ' ',
      ['b', 'Een student heeft een studentennummer, een voornaam, een achternaam en een geboortedatum. Die gegevens zijn privé.'], ' ',
      ['c', 'De leeftijd wordt altijd berekend uit de geboortedatum en niet apart bewaard.'], ' ',
      ['d', 'Je kan van buitenaf de volledige naam en de leeftijd opvragen, en de achternaam wijzigen.'], ' ',
      ['e', 'Het geslacht is een van een vaste lijst: male, female of other.']
    ],
    steps: [
      { z: 'a', titel: 'De klasse.', uitleg: 'Een <b>klasse</b> is een blauwdruk, getekend als rechthoek met de naam bovenaan in <b>hoofdletter en enkelvoud</b>. Daaronder komen later twee vakjes: attributen en operaties.', items: [C('s', 60, 50, 'Student', { w: 290 })] },
      { z: 'b', titel: 'Attributen met zichtbaarheid en type.', uitleg: 'Het <b>attributenvak</b>. Elk attribuut: <b>zichtbaarheid</b> (<code>-</code> private, <code>+</code> public, <code>#</code> protected), naam, <code>:</code> en type. Gegevens die "privé" zijn, krijgen <code>-</code> (encapsulation).', items: [C('s', 60, 50, 'Student', { w: 290, attrs: ['- studentNumber : String', '- firstName : String', '- lastName : String', '- dateOfBirth : Date'] })] },
      { z: 'c', titel: 'Afgeleid attribuut.', uitleg: 'Een <b>afgeleid attribuut</b> begint met een <b>schuine streep</b>: <code>/ age</code>. Het wordt berekend en niet bewaard. In Java is het geen veld, maar een <b>methode</b> (<code>getAge()</code>).', items: [C('s', 60, 50, 'Student', { w: 290, attrs: ['- studentNumber : String', '- firstName : String', '- lastName : String', '- dateOfBirth : Date', '/ age : int'] })] },
      { z: 'd', titel: 'Operaties.', uitleg: 'Het <b>operatievak</b>: methodes met parameters en returntype. Wat van buitenaf bruikbaar moet zijn is <code>+</code> (public). Zo blijven de attributen privé en pas je ze enkel aan via methodes.', items: [C('s', 60, 50, 'Student', { w: 290, attrs: ['- studentNumber : String', '- firstName : String', '- lastName : String', '- dateOfBirth : Date', '/ age : int'], ops: ['+ getFullName() : String', '+ getAge() : int', '+ setLastName(name : String) : void'] })] },
      { z: 'e', titel: 'Enumeration.', uitleg: 'Een <b>enumeration</b> is een vaste lijst waarden (stereotype <code>«enumeration»</code>). Ze wordt gebruikt als <b>type</b> van een attribuut en is <b>niet verbonden</b> met een lijn. Dus <code>- gender : Gender</code> in Student.', items: [C('s', 60, 50, 'Student', { w: 290, attrs: ['- studentNumber : String', '- firstName : String', '- lastName : String', '- dateOfBirth : Date', '- gender : Gender', '/ age : int'], ops: ['+ getFullName() : String', '+ getAge() : int', '+ setLastName(name : String) : void'] }), C('g', 470, 80, 'Gender', { w: 150, stereo: '«enumeration»', attrs: ['male', 'female', 'other'] })] }
    ],
    check: ['Alle attributen privé (-), de methodes publiek (+).', '/ age staat als afgeleid attribuut.', 'Gender is een enumeration zonder lijn naar Student.']
  };

  /* 2. Universiteit: associaties */
  const uni = {
    titel: 'Universiteit: associaties en association class',
    alt: 'Class diagram met Student, Course, Enrollment als association class, Teacher en een recursieve association',
    story: [
      ['a', 'Een universiteit bewaart studenten en cursussen.'], ' ',
      ['b', 'Een student kan nul of meer cursussen volgen, en een cursus kan nul of meer studenten hebben.'], ' ',
      ['c', 'Voor elke combinatie van student en cursus bewaren we de inschrijfdatum en het behaalde punt.'], ' ',
      ['d', 'Elke cursus wordt gegeven door precies één docent. Een docent geeft meerdere cursussen.'], ' ',
      ['e', 'Een docent heeft hoogstens één mentor, die zelf ook een docent is.']
    ],
    steps: [
      { z: 'a', titel: 'Twee klassen.', uitleg: 'Student en Course, elk met enkele attributen.', items: [C('st', 40, 40, 'Student', { w: 190, attrs: ['- studentNumber : String', '- name : String'] }), C('co', 450, 40, 'Course', { w: 190, attrs: ['- code : String', '- title : String', '- credits : int'] })] },
      { z: 'b', titel: 'Association met multipliciteit en rollen.', uitleg: 'Een <b>association</b> is een volle lijn met een naam in het midden. Aan elk uiteinde staat de <b>multipliciteit</b> (<code>*</code> = nul of meer) en de <b>rol</b>: de rol aan het Course-uiteinde is wat een Course voor de student is (<code>courses</code>). Veel-op-veel is hier prima: dat is geen ERD.', tip: 'Multipliciteiten: 5 = precies vijf, * = nul of meer, 1..* = een of meer, 2..5 = twee tot vijf.', items: [ln('st', 'co', 'assoc', { id: 'sc', label: 'takes', ma: '*', mb: '*', ra: 'students', rb: 'courses' })] },
      { z: 'c', titel: 'Association class.', uitleg: 'Gegevens die bij de <b>relatie</b> zelf horen (niet bij Student of Course apart) zet je in een <b>association class</b>: een gewone klasse met een <b>stippellijn naar het midden van de association</b>. Hier bewaart ze <code>enrollmentDate</code> en <code>grade</code>.', tip: 'Bij het omzetten naar code wordt een association class bijna altijd een gewone klasse.', items: [C('en', 235, 200, 'Enrollment', { w: 200, attrs: ['- enrollmentDate : Date', '- grade : double'] }), ln('en', 'line:sc', 'dash')] },
      { z: 'd', titel: 'Teacher en 1 tegenover *.', uitleg: 'Elke cursus heeft <b>precies één</b> docent (<code>1</code> aan de Teacher-kant) en een docent geeft veel cursussen (<code>*</code> aan de Course-kant).', items: [C('te', 450, 330, 'Teacher', { w: 190, attrs: ['- name : String'] }), ln('co', 'te', 'assoc', { label: 'taught by', ma: '*', mb: '1', lside: 1 })] },
      { z: 'e', titel: 'Recursive association.', uitleg: 'Een klasse met <b>zichzelf</b> verbonden. Hier zijn <b>naam en rollen essentieel</b>: zonder de rollen <code>mentor</code> en <code>mentees</code> weet de lezer niet wie wie is. Een docent heeft <code>0..1</code> mentor en een mentor heeft <code>*</code> mentees.', items: [ln('te', 'te', 'assoc', { ma: '0..1', ra: 'mentor', mb: '*', rb: 'mentees' })] }
    ],
    check: ['De association Student—Course heeft * aan beide kanten en rollen.', 'Enrollment hangt met een stippellijn aan het midden van die association.', 'Teacher heeft een recursieve association met rollen mentor en mentees.']
  };

  /* 3. Compositie en aggregatie */
  const comp = {
    titel: 'Huis, team en bestelling: compositie en aggregatie',
    alt: 'Class diagram met compositie (House-Room, Order-OrderLine) en aggregatie (Team-Player)',
    story: [
      ['a', 'Een huis bestaat uit kamers. Een kamer kan niet bestaan zonder het huis: verdwijnt het huis, dan verdwijnen de kamers mee.'], ' ',
      ['b', 'Een team heeft spelers, maar een speler blijft bestaan als het team ophoudt en kan naar een ander team verhuizen.'], ' ',
      ['c', 'Een bestelling bestaat uit bestellijnen, die zonder de bestelling geen betekenis hebben.'], ' ',
      ['d', 'Elke bestellijn verwijst naar één product, maar het product bestaat los van de bestellijn.']
    ],
    steps: [
      { z: 'a', titel: 'Compositie: gevulde ruit.', uitleg: '<b>Compositie</b> = sterke band, het deel verdwijnt met het geheel. Een <b>gevulde ruit</b> aan de kant van het <b>geheel</b> (House). Bij het geheel staat meestal <code>1</code>.', tip: 'Een veel-op-veel compositie bestaat niet: een deel kan niet aan meerdere eigenaars toebehoren.', items: [C('h', 40, 40, 'House', { w: 170, attrs: ['- address : String'] }), C('r', 420, 40, 'Room', { w: 170, attrs: ['- name : String', '- area : double'] }), ln('h', 'r', 'comp', { ma: '1', mb: '1..*', label: 'has' })] },
      { z: 'b', titel: 'Aggregatie: holle ruit.', uitleg: '<b>Aggregatie</b> = zwakke band, het deel kan blijven bestaan. Een <b>holle ruit</b> aan de kant van het geheel (Team). Het is vaak niet te onderscheiden van een gewone association.', items: [C('t', 40, 200, 'Team', { w: 170, attrs: ['- name : String'] }), C('p', 420, 200, 'Player', { w: 170, attrs: ['- name : String', '- number : int'] }), ln('t', 'p', 'agg', { ma: '1', mb: '0..*', label: 'has' })] },
      { z: 'c', titel: 'Nog een compositie.', uitleg: 'Een bestellijn heeft geen betekenis zonder zijn bestelling: <b>compositie</b> met de gevulde ruit bij <code>Order</code>.', items: [C('o', 40, 360, 'Order', { w: 170, attrs: ['- orderDate : Date'] }), C('ol', 420, 360, 'OrderLine', { w: 170, attrs: ['- quantity : int'] }), ln('o', 'ol', 'comp', { ma: '1', mb: '1..*', label: 'consists of' })] },
      { z: 'd', titel: 'Gewone association.', uitleg: 'Het product bestaat <b>los</b> van de bestellijn: geen ruit, maar een gewone <b>association</b>. De pijlpunt toont de <b>navigatie</b>: de bestellijn kent het product, het product kent de bestellijnen niet.', items: [C('pr', 760, 360, 'Product', { w: 170, attrs: ['- name : String', '- price : double'] }), ln('ol', 'pr', 'navig', { ma: '*', mb: '1', label: 'refers to' })] }
    ],
    check: ['Gevulde ruit bij House en Order, holle ruit bij Team.', 'Bij het geheel staat 1.', 'OrderLine → Product is een gewone association met een pijl.']
  };

  /* 4. Overerving, abstract, interface */
  const pets = {
    titel: 'Dierenasiel: overerving, abstract en interface',
    alt: 'Class diagram met abstracte klasse Pet, subklassen Cat en Dog en interface Trainable',
    story: [
      ['a', 'Een dierenasiel heeft huisdieren. Elk huisdier heeft een naam en kan geluid maken, maar elke soort op zijn eigen manier. Een huisdier "op zich" bestaat niet, enkel katten en honden.'], ' ',
      ['b', 'Katten en honden zijn allebei een soort huisdier.'], ' ',
      ['c', 'Elke soort maakt op zijn eigen manier geluid. Een hond heeft bovendien een ras en kan apporteren.'], ' ',
      ['d', 'Honden kunnen getraind worden. Dat kunnen ook andere dingen die geen huisdier zijn, daarom maken we er een afspraak (contract) voor.']
    ],
    steps: [
      { z: 'a', titel: 'Abstracte klasse.', uitleg: 'Een klasse die je <b>niet kan aanmaken</b> is <b>abstract</b>: de naam staat in <i>cursief</i>. Ze deelt attributen en code met haar kinderen. Een <b>abstracte methode</b> (ook cursief) heeft enkel een handtekening, geen code: de kinderen moeten ze invullen.', items: [C('pet', 260, 30, 'Pet', { w: 240, abs: true, attrs: ['- name : String'], ops: ['*+ makeNoise() : void', '+ getName() : String'] })] },
      { z: 'b', titel: 'Overerving.', uitleg: '<b>Generalisatie</b>: een volle lijn met <b>holle driehoek</b> die wijst naar de <b>superklasse</b>. Cat en Dog erven <code>name</code> en <code>getName()</code>. Je tekent die niet opnieuw. In Java: <code>class Cat extends Pet</code>.', items: [C('cat', 40, 270, 'Cat', { w: 190 }), C('dog', 330, 270, 'Dog', { w: 190 }), ln('cat', 'pet', 'inherit'), ln('dog', 'pet', 'inherit')] },
      { z: 'c', titel: 'Overschrijven en eigen leden.', uitleg: 'Elke subklasse voert <code>makeNoise()</code> uit op zijn manier (<b>overriding</b>: zelfde naam, zelfde parameters). Dit geeft <b>polymorfisme</b>: <code>Pet p = new Dog()</code> en <code>p.makeNoise()</code> doet het geluid van een hond. Alleen Dog heeft <code>breed</code> en <code>fetch()</code>.', items: [C('cat', 40, 270, 'Cat', { w: 190, ops: ['+ makeNoise() : void'] }), C('dog', 330, 270, 'Dog', { w: 190, attrs: ['- breed : String'], ops: ['+ makeNoise() : void', '+ fetch() : void'] })] },
      { z: 'd', titel: 'Interface.', uitleg: 'Een <b>interface</b> is een <b>contract</b> met enkel handtekeningen (geen attributen, geen code), stereotype <code>«interface»</code>. De klasse die het contract uitvoert krijgt een <b>stippellijn met holle driehoek</b> (<code>implements</code>). Een klasse kan meerdere interfaces implementeren, maar maar één klasse erven.', items: [C('tr', 620, 280, 'Trainable', { w: 210, stereo: '«interface»', ops: ['+ train(command : String) : void'] }), ln('dog', 'tr', 'impl')] }
    ],
    check: ['Pet en makeNoise() zijn cursief (abstract).', 'Pijlen met holle driehoek wijzen naar Pet en Trainable; die naar Trainable is gestippeld.', 'Cat en Dog herhalen name niet.']
  };

  /* 5. Bank: alles samen */
  const bank = {
    titel: 'Bank: alles samen',
    alt: 'Class diagram van een bank met Customer, abstracte Account, twee subklassen en Transaction',
    story: [
      ['a', 'Een bank bewaart klanten en hun rekeningen.'], ' ',
      ['b', 'Een klant heeft minstens één rekening en een rekening hoort bij één klant. De klant kent zijn rekeningen, maar een rekening hoeft de klant niet op te zoeken.'], ' ',
      ['c', 'Er zijn spaarrekeningen met een rentevoet en zichtrekeningen met een maximaal overtrokken bedrag. Een rekening "op zich" bestaat niet.'], ' ',
      ['d', 'Elke rekening bewaart haar eigen verrichtingen. Verdwijnt de rekening, dan verdwijnen haar verrichtingen ook.'], ' ',
      ['e', 'Geld afhalen werkt voor elk soort rekening anders, dus de ouderklasse eist enkel dat het kan, en elk type regelt het zelf.']
    ],
    steps: [
      { z: 'a', titel: 'Twee klassen.', uitleg: 'Customer en Account.', items: [C('cu', 30, 60, 'Customer', { w: 200, attrs: ['- name : String', '- dateOfBirth : Date'] }), C('ac', 400, 40, 'Account', { w: 250, abs: true, attrs: ['- iban : String', '- balance : double'], ops: ['+ deposit(amount : double) : void'] })] },
      { z: 'b', titel: 'Directed association.', uitleg: 'Een association met <b>pijl</b>: de klant kent zijn rekeningen (hij kan ze oproepen), maar niet omgekeerd. Rollen: <code>owner</code> en <code>accounts</code>. Multipliciteit <code>1..*</code>: minstens één rekening. In Java krijgt Customer een lijst <code>accounts</code>.', items: [ln('cu', 'ac', 'navig', { label: 'owns', ma: '1', ra: 'owner', mb: '1..*', rb: 'accounts' })] },
      { z: 'c', titel: 'Twee subklassen.', uitleg: 'Spaar- en zichtrekening <b>erven</b> van Account (holle driehoek naar de superklasse) en voegen elk een eigen attribuut toe.', items: [C('sa', 270, 300, 'SavingsAccount', { w: 210, attrs: ['- interestRate : double'] }), C('ch', 560, 300, 'CheckingAccount', { w: 220, attrs: ['- overdraftLimit : double'] }), ln('sa', 'ac', 'inherit'), ln('ch', 'ac', 'inherit')] },
      { z: 'd', titel: 'Compositie met Transaction.', uitleg: 'De verrichtingen verdwijnen mee met de rekening: <b>compositie</b>, gevulde ruit bij Account.', items: [C('tx', 780, 40, 'Transaction', { w: 190, attrs: ['- date : Date', '- amount : double'] }), ln('ac', 'tx', 'comp', { ma: '1', mb: '0..*', label: 'records' })] },
      { z: 'e', titel: 'Abstracte operatie.', uitleg: 'Account is abstract met een <b>abstracte methode</b> <code>withdraw()</code> (cursief). Elke subklasse <b>overschrijft</b> ze met haar eigen regels (spaarrekening: nooit negatief, zichtrekening: tot de limiet).', items: [C('ac', 400, 40, 'Account', { w: 250, abs: true, attrs: ['- iban : String', '- balance : double'], ops: ['+ deposit(amount : double) : void', '*+ withdraw(amount : double) : void'] }), C('sa', 270, 300, 'SavingsAccount', { w: 210, attrs: ['- interestRate : double'], ops: ['+ withdraw(amount : double) : void'] }), C('ch', 560, 300, 'CheckingAccount', { w: 220, attrs: ['- overdraftLimit : double'], ops: ['+ withdraw(amount : double) : void'] })] }
    ],
    check: ['Account en withdraw() zijn cursief.', 'Customer → Account heeft een pijl en 1..*.', 'Transaction hangt met een gevulde ruit aan Account.']
  };

  OEF.add({ id: 'class', title: '🧱 Class diagram', renderer: 'free',
    intro: 'Klassen met attributen en operaties, en hoe ze verbonden zijn: <b>association</b> (met multipliciteit en rollen), <b>compositie</b>, <b>aggregatie</b>, <b>overerving</b>, <b>abstract</b> en <b>interface</b>.',
    situaties: [stu, uni, comp, pets, bank] });
})();
