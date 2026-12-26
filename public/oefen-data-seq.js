/* Oefensituaties: sequence diagram (5 verhaaltjes). Rijen (r) = verticale posities, 1 rij = 46 px. */
(function () {
  const msg = (r, from, to, label, type) => ({ t: 'msg', r, from, to, label, type: type || 'sync' });
  const frame = (kind, guard, from, to, r1, r2, o) => Object.assign({ t: 'frame', kind, guard, from, to, r1, r2 }, o || {});

  /* ---- 1. Bibliotheek: boeken ontlenen (alle notaties) ---- */
  const bib = {
    titel: 'Bibliotheek: boeken ontlenen',
    alt: 'Sequence diagram: een student leent boeken uit in de bibliotheek, met ref, loop, break, alt, create, par, opt, async en destroy',
    actors: [
      { id: 'S', label: 'Student', kind: 'actor' }, { id: 'lib', label: 'lib:Library' }, { id: 'm', label: 'm:Member' },
      { id: 'c', label: 'c:Copy' }, { id: 'l', label: 'l:Loan' }, { id: 'n', label: 'n:Notifier' }
    ],
    story: [
      ['a', 'Een student komt boeken ontlenen aan de balie van de bibliotheek.'], ' ',
      ['b', 'Eerst moet hij zich aanmelden, maar dat staat in een apart diagram "Login student", waar we enkel naar verwijzen.'], ' ',
      ['c', 'Daarna scant hij de boeken één voor één, en dat blijft doorgaan zolang er nog boeken te scannen zijn.'], ' ',
      ['d', 'Bij elk boek vraagt de bibliotheek eerst aan het lid of het nog mag lenen. Heeft het lid al 10 boeken, dan stopt het scannen meteen en krijgt de student een melding.'], ' ',
      ['e', 'Mag het wel, dan vraagt de bibliotheek aan het exemplaar of het beschikbaar is.'], ' ',
      ['f', 'Is het beschikbaar, dan laat de bibliotheek het lid het boek ontlenen: het lid markeert het exemplaar als uitgeleend en maakt zelf een nieuw Loan-object aan.'], ' ',
      ['g', 'Is het exemplaar gereserveerd voor iemand anders, dan krijgt de student een melding dat het niet kan.'], ' ',
      ['h', 'Zijn alle boeken gescand, dan gebeuren er twee dingen tegelijk: de bibliotheek print het uitleenbewijs en'], ' ',
      ['i', 'ze stuurt een bevestiging, maar enkel als de student meldingen heeft aangezet. Ze wacht er niet op tot de mail effectief verstuurd is.'], ' ',
      ['j', 'Daarna heeft het Notifier-object zijn werk gedaan en wordt het opgeruimd.']
    ],
    steps: [
      { z: 'a', titel: 'Deelnemers bovenaan zetten.', uitleg: 'Zet de <b>actor</b> (poppetje, staat buiten het systeem) en de <b>objecten</b> uit het verhaal bovenaan, elk met een <b>lifeline</b> (stippellijn naar onder). Een object schrijf je als <code>naam:Klasse</code>, zoals <code>lib:Library</code>. De <b>tijd loopt van boven naar onder</b>. <code>l:Loan</code> en <code>n:Notifier</code> zet je er nog niet bij: die bestaan pas later, dus tekenen we ze pas wanneer ze aangemaakt worden.' },
      { z: 'b', titel: 'ref: verwijzen naar een ander diagram.', uitleg: 'Wat je niet opnieuw wil tekenen, vervang je door een <b><code>ref</code>-frame</b> met de naam van dat andere diagram. Het frame staat over de lifelines die erbij betrokken zijn (hier Student en Library).', items: [{ t: 'ref', r: 0, from: 'S', to: 'lib', text: 'Login student' }] },
      { z: 'c', titel: 'loop: herhaling.', uitleg: 'Een <b><code>loop</code>-frame</b> omkadert alles wat zich herhaalt. De <b>guard</b> tussen vierkante haakjes zegt hoe lang: hier <code>[zolang er nog boeken zijn]</code>. Het frame moet alle lifelines omvatten die erin voorkomen (Student tot en met Loan).', items: [frame('loop', '[zolang er nog boeken zijn]', 'S', 'l', 0.9, 11.0, { pad: 70 })] },
      { z: 'c', titel: 'Eerste bericht: scan(copyId).', uitleg: 'De student scant een exemplaar: een <b>synchroon bericht</b> (volle lijn, <b>gevulde</b> pijlpunt) naar <code>lib</code>. Noem het als een <b>bevel aan de ontvanger</b>: <code>scan(copyId)</code>. Het smalle balkje op de lifeline is de <b>activation box</b>: zolang het er staat, is <code>lib</code> bezig met de opdracht.', tip: 'De activation box is optioneel. Teken je ze, doe het dan overal consequent.', items: [msg(1.7, 'S', 'lib', 'scan(copyId)'), { t: 'act', a: 'lib', r1: 1.7, r2: 15.4 }] },
      { z: 'd', titel: 'Aan het lid vragen of het mag.', uitleg: 'De bibliotheek weet niet hoeveel boeken een lid leent, dat weet het <b>lid zelf</b> (Information Expert). Dus: <code>canBorrow()</code> naar <code>m:Member</code>.', items: [msg(2.7, 'lib', 'm', 'canBorrow()')] },
      { z: 'd', titel: 'break: de rest van de flow stoppen.', uitleg: 'Bij een <b><code>break</code>-frame</b>: is de guard waar, dan wordt enkel dit frame uitgevoerd en <b>stopt de omliggende flow</b> (hier de loop). De student krijgt een melding en er wordt niet meer gescand.', items: [frame('break', '[limiet van 10 boeken bereikt]', 'S', 'm', 3.2, 4.5, { padL: 45, padR: 45 }), msg(4.0, 'lib', 'S', 'showLimitMessage()')] },
      { z: 'e', titel: 'Beschikbaarheid vragen aan het exemplaar.', uitleg: 'Het exemplaar weet zelf of het uitgeleend is. Daarom <code>isAvailable()</code> naar <code>c:Copy</code>. Er staat <b>geen return-pijl</b>: die teken je enkel als je het resultaat nog <b>als parameter</b> nodig hebt. Hier gebruiken we het antwoord enkel in de guard hierna.', items: [msg(5.3, 'lib', 'c', 'isAvailable()')] },
      { z: 'f', titel: 'alt: alternatieven.', uitleg: 'Een <b><code>alt</code>-frame</b> heeft meerdere vakjes, gescheiden door een <b>stippellijn</b>. Elk vakje heeft zijn eigen guard en <b>maximaal één</b> vakje wordt uitgevoerd. Eerst het geval <code>[exemplaar beschikbaar]</code>: <code>lib</code> vraagt het lid om te ontlenen.', items: [frame('alt', '[exemplaar beschikbaar]', 'S', 'l', 5.8, 10.6, { padL: 45, padR: 45, divs: [{ r: 9.3, guard: '[exemplaar gereserveerd]' }] }), msg(6.6, 'lib', 'm', 'borrow(c)')] },
      { z: 'f', titel: 'Het lid markeert het exemplaar.', uitleg: 'Het lid geeft de opdracht door aan het exemplaar: <code>markBorrowed()</code>. Zo wordt elke boodschap een <b>operatie op de klasse die ze ontvangt</b> (Copy krijgt <code>markBorrowed()</code>).', items: [msg(7.6, 'm', 'c', 'markBorrowed()')] },
      { z: 'f', titel: 'Creatie: een nieuw Loan-object.', uitleg: 'Een <b>create-bericht</b> is een <b>stippellijn met open pijl</b> die naar het <b>rechthoekje van het nieuwe object</b> wijst, niet naar de lifeline. Daarom staat <code>l:Loan</code> lager getekend: het bestaat pas vanaf dit moment. Het lid maakt de Loan zelf aan (GRASP Creator).', items: [msg(8.6, 'm', 'l', 'create(c)', 'create'), { t: 'act', a: 'm', r1: 6.6, r2: 8.8 }] },
      { z: 'g', titel: 'Tweede vakje van de alt.', uitleg: 'Het andere geval, onder de stippellijn: <code>[exemplaar gereserveerd]</code>. De bibliotheek stuurt een melding naar de student. Dit gebeurt <b>in plaats van</b> het bovenste vakje, niet erbij.', items: [msg(10.1, 'lib', 'S', 'showReserved()')] },
      { z: 'h', titel: 'par: tegelijk.', uitleg: 'Een <b><code>par</code>-frame</b> toont dingen die <b>tegelijk</b> gebeuren. Elk vakje (gescheiden door een stippellijn) is een eigen lijn van uitvoering. Eerste vakje: het uitleenbewijs printen.', items: [frame('par', '', 'S', 'n', 11.5, 16.7, { pad: 70, divs: [{ r: 13.0 }] }), msg(12.3, 'lib', 'S', 'printReceipt()')] },
      { z: 'i', titel: 'opt: optioneel.', uitleg: 'Een <b><code>opt</code>-frame</b> is een <b>alt met maar één vakje</b>: wat erin staat gebeurt enkel als de guard waar is. Hier: enkel als de student meldingen heeft aangezet. Je mag frames <b>nesten</b>: dit opt-frame zit in het tweede vakje van de par.', items: [frame('opt', '[meldingen aan]', 'lib', 'n', 13.3, 16.3, { pad: 45 })] },
      { z: 'i', titel: 'Notifier aanmaken.', uitleg: 'Weer een create-bericht: de bibliotheek maakt een <code>n:Notifier</code> aan, enkel voor deze ene bevestiging.', items: [msg(14.1, 'lib', 'n', 'create(student)', 'create')] },
      { z: 'i', titel: 'Asynchroon bericht.', uitleg: 'Een <b>asynchroon bericht</b> heeft een <b>open pijlpunt</b> (geen gevulde). De zender <b>wacht niet</b> op de ontvanger en er komt niets terug. Handig voor mails of meldingen die op eigen tempo mogen verlopen.', tip: 'Synchroon = gevulde punt, de zender wacht. Asynchroon = open punt, de zender gaat meteen verder.', items: [msg(15.1, 'lib', 'n', 'sendMail()', 'async')] },
      { z: 'j', titel: 'Destroy: object verwijderen.', uitleg: 'Een <b>dik kruis (X)</b> onderaan de lifeline betekent dat het object verwijderd wordt. De lifeline stopt daar, want het object bestaat niet meer.', items: [{ t: 'x', a: 'n', r: 16.0 }] }
    ],
    check: ['Je hebt een ref, loop, break, alt (met twee vakjes), par en opt gebruikt, en elk frame heeft een guard waar dat nodig is.', 'Loan en Notifier staan lager getekend, omdat ze aangemaakt worden (stippellijn met open pijl naar het rechthoekje).', 'Het bericht naar Notifier is asynchroon (open pijlpunt), de andere zijn synchroon (gevulde pijlpunt).', 'Elk bericht is een bevel (bv. <code>borrow(c)</code>) dat een methode wordt van de ontvangende klasse.']
  };

  /* ---- 2. Webshop: bestelling plaatsen ---- */
  const shop = {
    titel: 'Webshop: een bestelling plaatsen',
    alt: 'Sequence diagram: een klant plaatst een bestelling in een webshop, met return, alt, opt en create',
    actors: [
      { id: 'C', label: 'Customer', kind: 'actor' }, { id: 'shop', label: 'shop:WebShop' }, { id: 'cart', label: 'cart:Cart' },
      { id: 'st', label: 'stock:Inventory' }, { id: 'o', label: 'o:Order' }, { id: 'pay', label: 'pay:PaymentService' }
    ],
    story: [
      ['a', 'Een klant heeft producten in zijn winkelmandje en klikt op "Bestellen".'], ' ',
      ['b', 'De webshop vraagt aan het winkelmandje wat het totaalbedrag is, want dat bedrag heeft hij later nodig.'], ' ',
      ['c', 'Daarna kijkt de webshop bij de voorraad of alle producten uit het mandje nog beschikbaar zijn.'], ' ',
      ['d', 'Is alles op voorraad, dan maakt de webshop een nieuwe bestelling aan.'], ' ',
      ['e', 'Heeft de klant een kortingscode ingevuld, dan past de webshop die toe op de bestelling.'], ' ',
      ['f', 'Vervolgens laat de webshop de betaaldienst het totaalbedrag afrekenen.'], ' ',
      ['g', 'Tot slot toont hij de klant een bevestiging.'], ' ',
      ['h', 'Is een product niet meer op voorraad, dan krijgt de klant enkel een melding en wordt er geen bestelling gemaakt.']
    ],
    steps: [
      { z: 'a', titel: 'Deelnemers.', uitleg: 'De klant is een <b>actor</b>, de rest zijn <b>objecten</b>. De bestelling bestaat nog niet, dus <code>o:Order</code> tekenen we pas als ze aangemaakt wordt. Het eerste bericht komt van de klant: <code>placeOrder()</code>.', items: [msg(0.2, 'C', 'shop', 'placeOrder()')] },
      { z: 'b', titel: 'Een bericht naar het winkelmandje.', uitleg: 'De webshop vraagt het totaal aan het mandje: <code>getTotal()</code>. Het mandje kent zijn producten, dus het mandje berekent het totaal (Information Expert).', items: [msg(1.2, 'shop', 'cart', 'getTotal()')] },
      { z: 'b', titel: 'Een return, want we hebben het nodig.', uitleg: 'Het totaal gebruiken we later nog in <code>charge(total)</code>. Daarom teken je hier wel een <b>return</b>: stippellijn met open pijl, met de waarde erbij. Een return teken je enkel als het resultaat verderop nog gebruikt wordt.', tip: 'Je mag de waarde ook in de oproep zelf schrijven: <code>total = getTotal()</code>.', items: [msg(2.0, 'cart', 'shop', 'total', 'ret')] },
      { z: 'c', titel: 'Voorraad controleren.', uitleg: 'Een synchroon bericht naar de voorraad. Hier komt <b>geen return</b>: het resultaat gebruiken we enkel in de guard van het alt-frame, niet als parameter.', items: [msg(3.0, 'shop', 'st', 'checkStock(cart)')] },
      { z: 'd', titel: 'alt: wel of niet op voorraad.', uitleg: 'Twee mogelijke verlopen, dus een <b><code>alt</code></b>. Het bovenste vakje is het gelukte verloop <code>[alles op voorraad]</code>, het onderste (na de stippellijn) het mislukte.', items: [frame('alt', '[alles op voorraad]', 'C', 'pay', 3.7, 10.1, { pad: 50, divs: [{ r: 8.8, guard: '[product niet op voorraad]' }] })] },
      { z: 'd', titel: 'Creatie van de bestelling.', uitleg: 'De webshop maakt <code>o:Order</code> aan: stippellijn met open pijl naar het <b>rechthoekje</b>. De Order staat daarom lager getekend.', items: [msg(4.5, 'shop', 'o', 'create(cart)', 'create')] },
      { z: 'e', titel: 'opt: enkel als...', uitleg: 'Een korting is niet altijd van toepassing, dus een <b><code>opt</code></b> met guard <code>[kortingscode ingevuld]</code>. Zonder code gebeurt er niets in dit frame.', items: [frame('opt', '[kortingscode ingevuld]', 'shop', 'o', 5.0, 6.3, { pad: 45 })] },
      { z: 'e', titel: 'De korting toepassen.', uitleg: 'Binnen het opt-frame: <code>applyDiscount(code)</code> naar de Order. De bestelling kent zijn eigen bedrag en past dus zelf de korting toe.', items: [msg(5.8, 'shop', 'o', 'applyDiscount(code)')] },
      { z: 'f', titel: 'Betalen.', uitleg: 'De betaaldienst krijgt het <b>totaal</b> mee. Dat is precies waarom we daarnet de return van <code>getTotal()</code> getekend hebben.', items: [msg(7.1, 'shop', 'pay', 'charge(total)')] },
      { z: 'g', titel: 'Bevestiging aan de klant.', uitleg: 'Het laatste bericht in het gelukte vakje gaat terug naar de actor.', items: [msg(8.1, 'shop', 'C', 'showConfirmation()')] },
      { z: 'h', titel: 'Het alternatieve vakje.', uitleg: 'Onder de stippellijn staat het andere verloop: niet genoeg voorraad, dus enkel een melding. Er wordt <b>geen</b> Order aangemaakt en er wordt niet betaald.', items: [msg(9.6, 'shop', 'C', 'showOutOfStock()')] }
    ],
    check: ['Het totaal gaat via een return terug naar de webshop, de voorraadcheck heeft geen return.', 'Order staat lager getekend (create).', 'De opt zit binnen het eerste vakje van de alt.', 'De berichten zijn bevelen (<code>charge(total)</code>, niet "betaling gebeurt").']
  };

  /* ---- 3. Geldautomaat ---- */
  const atm = {
    titel: 'Geldautomaat: geld afhalen',
    alt: 'Sequence diagram: een klant haalt geld af aan een geldautomaat, met loop, alt en zelf-aanroep',
    gap: 190,
    actors: [{ id: 'C', label: 'Client', kind: 'actor' }, { id: 'atm', label: 'atm:ATM' }, { id: 'bank', label: 'bank:Bank' }, { id: 'acc', label: 'acc:Account' }],
    story: [
      ['a', 'Een klant steekt zijn bankkaart in een geldautomaat om geld af te halen.'], ' ',
      ['b', 'De automaat laat hem tot drie keer toe zijn pincode proberen: telkens vraagt de automaat de pincode, geeft de klant die in en laat de automaat de bank nakijken of ze klopt.'], ' ',
      ['c', 'Is de pincode juist, dan geeft de klant het gewenste bedrag in en vraagt de automaat aan de bank om dat bedrag af te halen.'], ' ',
      ['d', 'De bank controleert dan bij zichzelf eerst de dagelijkse afhaallimiet.'], ' ',
      ['e', 'Daarna verlaagt de rekening het saldo, en de automaat geeft het geld aan de klant.'], ' ',
      ['f', 'Was de pincode drie keer fout, dan houdt de automaat de kaart in.']
    ],
    steps: [
      { z: 'a', titel: 'Deelnemers en eerste bericht.', uitleg: 'Een actor (de klant) en drie objecten. De klant begint met <code>insertCard()</code> naar de automaat.', items: [msg(0, 'C', 'atm', 'insertCard()')] },
      { z: 'b', titel: 'loop met een maximum.', uitleg: 'Je mag in de guard van een loop ook een <b>aantal</b> zetten: <code>[max 3 pogingen]</code>. Alles wat in één poging gebeurt zit in het frame.', items: [frame('loop', '[max 3 pogingen]', 'C', 'bank', 0.5, 3.9, { pad: 60 })] },
      { z: 'b', titel: 'Pincode vragen.', uitleg: 'Een bericht van de automaat <b>naar de actor</b>: <code>askPin()</code>. Ook een actor kan een bericht ontvangen.', items: [msg(1.3, 'atm', 'C', 'askPin()')] },
      { z: 'b', titel: 'De klant antwoordt.', uitleg: 'De klant geeft de pincode in: <code>enterPin(pin)</code> van actor naar automaat. De parameter <code>pin</code> staat tussen haakjes.', items: [msg(2.3, 'C', 'atm', 'enterPin(pin)')] },
      { z: 'b', titel: 'De bank controleert.', uitleg: 'De automaat kan zelf niet weten of de pincode juist is, dat weet de bank: <code>verifyPin(pin)</code>.', items: [msg(3.3, 'atm', 'bank', 'verifyPin(pin)')] },
      { z: 'c', titel: 'alt: pincode juist of niet.', uitleg: 'Na de loop is er een keuze: een <b><code>alt</code></b> met <code>[pincode juist]</code> bovenaan en <code>[3 keer fout]</code> onder de stippellijn.', items: [frame('alt', '[pincode juist]', 'C', 'acc', 4.4, 11.4, { pad: 50, divs: [{ r: 10.0, guard: '[3 keer fout]' }] })] },
      { z: 'c', titel: 'Bedrag ingeven.', uitleg: 'De klant geeft het bedrag in: <code>requestAmount(amount)</code>.', items: [msg(5.2, 'C', 'atm', 'requestAmount(amount)')] },
      { z: 'c', titel: 'De bank vragen om af te halen.', uitleg: 'De automaat geeft de opdracht door aan de bank: <code>withdraw(amount)</code>.', items: [msg(6.2, 'atm', 'bank', 'withdraw(amount)')] },
      { z: 'd', titel: 'Zelf-aanroep (recursie).', uitleg: 'Een object dat een <b>eigen methode</b> oproept: de pijl vertrekt en eindigt op <b>dezelfde lifeline</b> (een lusje). Hier controleert de bank zelf de dagelijkse limiet.', items: [msg(7.2, 'bank', 'bank', 'checkDailyLimit()', 'self')] },
      { z: 'e', titel: 'De rekening past het saldo aan.', uitleg: 'De bank vraagt de rekening om het saldo te verlagen: <code>decreaseBalance(amount)</code>. De rekening beheert haar eigen saldo (encapsulation).', items: [msg(8.5, 'bank', 'acc', 'decreaseBalance(amount)')] },
      { z: 'e', titel: 'Het geld uitgeven.', uitleg: 'Als laatste geeft de automaat het geld aan de klant: <code>dispenseCash()</code>.', items: [msg(9.3, 'atm', 'C', 'dispenseCash()')] },
      { z: 'f', titel: 'Het tweede vakje.', uitleg: 'Onder de stippellijn: drie keer een foute pincode. De automaat houdt de kaart in: <code>retainCard()</code>. Dit vakje en het bovenste sluiten elkaar uit.', items: [msg(10.8, 'atm', 'C', 'retainCard()')] }
    ],
    check: ['Eén loop met een maximum in de guard, een alt met twee vakjes.', 'De self-message op Bank is een lusje op dezelfde lifeline.', 'Berichten naar de actor (askPin, dispenseCash, retainCard) zijn ook bevelen.']
  };

  /* ---- 4. Hotel: kamer boeken ---- */
  const hotel = {
    titel: 'Hotel: een kamer boeken',
    alt: 'Sequence diagram: een gast boekt een hotelkamer, met return, alt, create, loop en zelf-aanroep',
    actors: [{ id: 'G', label: 'Guest', kind: 'actor' }, { id: 'desk', label: 'desk:Reception' }, { id: 'h', label: 'h:Hotel' }, { id: 'r', label: 'r:Room' }, { id: 'b', label: 'b:Booking' }],
    story: [
      ['a', 'Een gast wil een kamer boeken en geeft aan de receptie het type kamer en de data door.'], ' ',
      ['b', 'De receptie vraagt aan het hotel of er een vrije kamer van dat type is. Het hotel geeft die kamer terug, want de receptie heeft ze nog nodig.'], ' ',
      ['c', 'Is er een vrije kamer, dan maakt de receptie een nieuwe boeking aan.'], ' ',
      ['d', 'Voor elke nacht van het verblijf telt de boeking zelf de prijs van die nacht erbij.'], ' ',
      ['e', 'Daarna markeert de receptie de kamer als gereserveerd'], ' ',
      ['f', 'en toont ze de gast een bevestiging.'], ' ',
      ['g', 'Is er geen enkele kamer vrij, dan toont de receptie enkel dat het hotel vol zit.']
    ],
    steps: [
      { z: 'a', titel: 'Het eerste bericht.', uitleg: 'De gast (actor) stuurt <code>bookRoom(type, dates)</code> naar de receptie. Type en data zijn de <b>parameters</b>.', items: [msg(0, 'G', 'desk', 'bookRoom(type, dates)')] },
      { z: 'b', titel: 'Het hotel doorzoeken.', uitleg: 'Het hotel kent al zijn kamers, dus vraagt de receptie het aan het hotel: <code>findFreeRoom(type, dates)</code>.', items: [msg(1, 'desk', 'h', 'findFreeRoom(type, dates)')] },
      { z: 'b', titel: 'Return met de kamer.', uitleg: 'De receptie heeft de gevonden kamer later nodig (<code>markReserved</code> en de boeking), dus teken je een <b>return</b> met de waarde <code>room</code>.', items: [msg(2, 'h', 'desk', 'room', 'ret')] },
      { z: 'c', titel: 'alt: kamer gevonden of niet.', uitleg: 'Twee verlopen, dus <b><code>alt</code></b>: <code>[kamer gevonden]</code> en <code>[geen kamer vrij]</code>. Het frame gaat tot net voorbij de Booking, want daar komt nog een loop met een zelf-aanroep in.', items: [frame('alt', '[kamer gevonden]', 'G', 'b', 2.6, 9.6, { padL: 45, padR: 150, divs: [{ r: 8.3, guard: '[geen kamer vrij]' }] })] },
      { z: 'c', titel: 'Een boeking aanmaken.', uitleg: 'Een create-bericht (stippellijn, open pijl) naar het rechthoekje van <code>b:Booking</code>. Die staat daarom lager getekend.', items: [msg(3.4, 'desk', 'b', 'create(room, dates)', 'create')] },
      { z: 'd', titel: 'loop in een alt.', uitleg: 'Je mag frames in elkaar zetten. Dit <b><code>loop</code></b> staat <b>in</b> het alt-vakje en herhaalt een stuk voor elke nacht.', items: [frame('loop', '[voor elke nacht]', 'b', 'b', 4.0, 5.9, { padL: 70, padR: 125 })] },
      { z: 'd', titel: 'Zelf-aanroep.', uitleg: 'De boeking telt zelf de prijs van een nacht erbij: een <b>self-message</b> op de lifeline van Booking. Zo zie je dat dit gebeurt <b>binnen</b> het object, zonder hulp van anderen.', items: [msg(4.8, 'b', 'b', 'addNightPrice()', 'self')] },
      { z: 'e', titel: 'De kamer reserveren.', uitleg: 'Terug buiten de loop (nog binnen het eerste vakje): de receptie roept <code>markReserved(dates)</code> op de kamer op.', items: [msg(6.6, 'desk', 'r', 'markReserved(dates)')] },
      { z: 'f', titel: 'Bevestiging.', uitleg: 'Het laatste bericht in dit vakje gaat naar de actor.', items: [msg(7.6, 'desk', 'G', 'showConfirmation()')] },
      { z: 'g', titel: 'Het andere vakje.', uitleg: 'Onder de stippellijn: er is geen vrije kamer. De receptie meldt dat het hotel vol zit. Er wordt geen Booking aangemaakt.', items: [msg(9.0, 'desk', 'G', 'showFullyBooked()')] }
    ],
    check: ['Er is een return met <code>room</code>, want de kamer wordt nog gebruikt.', 'De loop zit in het eerste vakje van de alt en bevat enkel de self-message.', 'Booking staat lager getekend.']
  };

  /* ---- 5. Pizza bestellen ---- */
  const pizza = {
    titel: 'Pizza bestellen via een app',
    alt: 'Sequence diagram: een klant bestelt een pizza, met ref, alt, create, par, async en destroy',
    actors: [{ id: 'C', label: 'Customer', kind: 'actor' }, { id: 'app', label: 'app:PizzaApp' }, { id: 'p', label: 'p:Payment' }, { id: 'o', label: 'o:Order' }, { id: 'k', label: 'k:Kitchen' }, { id: 'c', label: 'c:Courier' }],
    story: [
      ['a', 'Een klant wil een pizza bestellen via de app van de pizzeria.'], ' ',
      ['b', 'Eerst logt hij in, maar dat staat in een apart diagram "Login klant".'], ' ',
      ['c', 'Daarna kiest hij zijn pizza en vraagt de app aan de betaaldienst om het bedrag af te rekenen.'], ' ',
      ['d', 'Lukt de betaling, dan maakt de app een nieuwe bestelling aan.'], ' ',
      ['e', 'Vervolgens gebeuren twee dingen tegelijk: de keuken krijgt de opdracht om de pizza te maken en de koerier krijgt de opdracht om ze te leveren. De app wacht op geen van beide.'], ' ',
      ['f', 'De klant krijgt meteen een scherm met de tracking.'], ' ',
      ['g', 'Zodra de bestelling afgerond is, wordt het Order-object opgeruimd.'], ' ',
      ['h', 'Lukt de betaling niet, dan toont de app enkel dat de betaling mislukt is.']
    ],
    steps: [
      { z: 'a', titel: 'Deelnemers.', uitleg: 'Eén actor en vijf objecten. <code>o:Order</code> tekenen we pas als ze aangemaakt wordt.' },
      { z: 'b', titel: 'ref: naar een ander diagram.', uitleg: 'Het inloggen staat in een ander diagram, dus een <b><code>ref</code>-frame</b> met de naam daarvan.', items: [{ t: 'ref', r: 0, from: 'C', to: 'app', text: 'Login klant' }] },
      { z: 'c', titel: 'De klant bestelt.', uitleg: 'Een synchroon bericht van actor naar app: <code>orderPizza(pizza)</code>.', items: [msg(1.6, 'C', 'app', 'orderPizza(pizza)')] },
      { z: 'c', titel: 'Betalen.', uitleg: 'De app laat de betaaldienst het bedrag afrekenen: <code>charge(amount)</code>. Geen return getekend: het resultaat zit in de guard van de alt hierna.', items: [msg(2.6, 'app', 'p', 'charge(amount)')] },
      { z: 'd', titel: 'alt: betaling gelukt of niet.', uitleg: 'Eerst het gelukte verloop in het bovenste vakje, het mislukte (onder de stippellijn) komt op het einde.', items: [frame('alt', '[betaling gelukt]', 'C', 'c', 3.3, 11.3, { pad: 45, divs: [{ r: 10.0, guard: '[betaling mislukt]' }] })] },
      { z: 'd', titel: 'Order aanmaken.', uitleg: 'Create-bericht naar het rechthoekje van <code>o:Order</code>.', items: [msg(4.1, 'app', 'o', 'create(pizza)', 'create')] },
      { z: 'e', titel: 'par: tegelijk.', uitleg: 'Een <b><code>par</code></b> met twee vakjes: ze gebeuren tegelijk en onafhankelijk van elkaar. Het frame omvat Customer tot Courier.', items: [frame('par', '', 'app', 'c', 4.7, 7.5, { pad: 45, divs: [{ r: 6.2 }] })] },
      { z: 'e', titel: 'Eerste vakje: de keuken.', uitleg: 'De app geeft de keuken de opdracht met een <b>asynchroon bericht</b> (open pijlpunt): <code>prepare(order)</code>. Ze wacht niet op de keuken.', items: [msg(5.5, 'app', 'k', 'prepare(order)', 'async')] },
      { z: 'e', titel: 'Tweede vakje: de koerier.', uitleg: 'Ook de koerier krijgt een asynchroon bericht: <code>deliver(order)</code>.', items: [msg(7.0, 'app', 'c', 'deliver(order)', 'async')] },
      { z: 'f', titel: 'Tracking tonen.', uitleg: 'Meteen daarna krijgt de klant een scherm: <code>showTracking()</code>.', items: [msg(8.3, 'app', 'C', 'showTracking()')] },
      { z: 'g', titel: 'Destroy.', uitleg: 'Het <b>kruis (X)</b> onderaan de lifeline van <code>o:Order</code> betekent: dit object wordt verwijderd.', items: [{ t: 'x', a: 'o', r: 9.2 }] },
      { z: 'h', titel: 'Het mislukte vakje.', uitleg: 'Onder de stippellijn: de betaling mislukte, dus enkel een melding. Er is geen Order aangemaakt en niemand wordt gewaarschuwd.', items: [msg(10.8, 'app', 'C', 'showPaymentFailed()')] }
    ],
    check: ['De berichten naar Kitchen en Courier hebben een open pijlpunt (async).', 'Order bestaat enkel in het gelukte vakje en wordt aan het einde met een kruis verwijderd.', 'De par heeft twee vakjes (gescheiden met een stippellijn).']
  };

  OEF.add({ id: 'seq', title: '🔁 Sequence diagram', renderer: 'seq',
    intro: 'Elke zin die iets oplevert krijgt een nummer. Tip: werk van boven naar onder, zin per zin, en noem elke boodschap als <b>bevel aan de ontvanger</b>.',
    situaties: [bib, shop, atm, hotel, pizza] });
})();
