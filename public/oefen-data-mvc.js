/* Oefensituaties: MVC (Spring-stijl: Browser, Controller, Repository, Database, Model, View). */
(function () {
  const B = (id, x, y, w, h, text, sub, c) => ({ t: 'box', id, x, y, w, h, text, sub, c });
  const fl = (a, b, label, o) => Object.assign({ t: 'line', a, b, kind: 'flow', label, lside: 1 }, o || {});

  function mvc(v) {
    return {
      titel: v.titel,
      alt: 'MVC-flow: ' + v.titel,
      story: v.story,
      steps: [
        { z: 'a', titel: '1. De browser stuurt een request.', uitleg: 'Elke flow begint bij de <b>browser</b>: de gebruiker doet iets en de browser stuurt een <b>request</b> met een <b>HTTP-verb</b> en een pad. ' + v.verbTxt + ' De <b>Controller</b> vangt het request op.', items: [B('br', 30, 190, 150, 70, 'Browser'), B('ct', 300, 180, 210, 90, v.ctrl, 'Controller', 'ctl'), fl('br', 'ct', '1. ' + v.req, { lside: -1 })] },
        { z: 'b', titel: '2 en 3. De repository praat met de database.', uitleg: 'De Controller doet het werk niet zelf. Voor de gegevens vraagt hij het aan de <b>Repository</b>: <code>' + v.repoCall + '</code>. De Repository is de <b>enige</b> die met de <b>database</b> praat (<code>' + v.sql + '</code>).', items: [B('rp', 660, 40, 220, 70, v.repo, 'opslag (CRUD)', 'rep'), B('db', 980, 40, 150, 70, 'Database', v.table, 'db'), fl('ct', 'rp', '2. ' + v.repoCall, { lside: -1 }), fl('rp', 'db', '3. ' + v.sql)] },
        { z: 'c', titel: '4. Het Model.', uitleg: v.modelTxt + ' Het <b>Model</b> bevat enkel gegevens (en regels) en weet niets van HTML of HTTP.', items: [B('md', 660, 195, 220, 70, v.model, 'data + regels', 'mdl'), fl('ct', 'md', '4. ' + v.modelArrow, { lside: -1 })] },
        { z: 'd', titel: '5. De View.', uitleg: 'De Controller kiest de <b>View</b> die het antwoord toont (<code>' + v.view + '</code>) en geeft er het Model aan mee. De View krijgt haar gegevens <b>enkel van de Controller</b>.', items: [B('vw', 660, 350, 220, 70, v.view, '(View)', 'vw'), fl('ct', 'vw', '5. laad view + data', { lside: -1 })] },
        { z: 'e', titel: '6. Het antwoord naar de browser.', uitleg: 'De View wordt omgezet naar HTML en als <b>response</b> teruggestuurd. ' + v.respTxt, items: [fl('vw', 'br', '6. ' + v.resp, { via: [[770, 470], [105, 470]] })] },
        { z: 'f', titel: 'Wat Model en View niet doen.', uitleg: 'Model en View <b>kennen elkaar niet</b>: alles loopt via de Controller (rode stippellijn). De Controller is de spil, de Repository praat als enige met de database.', tip: 'HTTP-verb = soort opdracht (CRUD): GET = Read, POST = Create, PUT = Update, DELETE = Delete.', items: [{ t: 'line', a: 'md', b: 'vw', kind: 'dash', red: true }, { t: 'text', x: 880, y: 316, a: 'start', text: 'Model en View kennen elkaar niet', s: 12, c: 'mu' }] }
      ],
      check: v.check
    };
  }

  const add = mvc({
    titel: 'Een cursus toevoegen (POST)', ctrl: 'CourseController', req: 'POST /courses', verbTxt: 'POST = iets <b>toevoegen</b> (Create).',
    repo: 'CourseRepository', table: 'tabel Course', repoCall: 'save(course)', sql: 'INSERT', model: 'Course (Model)', modelArrow: 'maakt/vult Course', view: 'course-list.html', resp: 'HTML-response', modelTxt: 'De Controller maakt uit de gegevens van het formulier een <b>Course</b>-object, het Model.', respTxt: 'De gebruiker ziet de lijst, nu met de nieuwe cursus.',
    story: [['a', 'Een beheerder vult een formulier in om een nieuwe cursus toe te voegen en drukt op "Opslaan". De browser stuurt de gegevens naar de applicatie.'], ' ', ['b', 'De controller laat de repository de cursus bewaren, en die voegt een nieuwe rij toe in de database.'], ' ', ['c', 'De controller werkt met de gegevens van de cursus in een model-object.'], ' ', ['d', 'Daarna kiest de controller de pagina met de lijst van cursussen om te tonen.'], ' ', ['e', 'Die pagina wordt als HTML naar de browser teruggestuurd.'], ' ', ['f', 'Het model en de pagina weten niets van elkaar; alles loopt via de controller.']],
    check: ['Het verb is POST en het pad /courses.', 'Enkel de Repository praat met de Database.', 'Model en View zijn niet rechtstreeks verbonden.']
  });
  const list = mvc({
    titel: 'Alle cursussen tonen (GET)', ctrl: 'CourseController', req: 'GET /courses', verbTxt: 'GET = gegevens <b>opvragen</b> (Read).',
    repo: 'CourseRepository', table: 'tabel Course', repoCall: 'findAll()', sql: 'SELECT *', model: 'Lijst van Course', modelArrow: 'zet de lijst klaar', view: 'course-list.html', resp: 'HTML-response', modelTxt: 'De Controller zet het resultaat, een <b>lijst van Course-objecten</b>, in het Model.', respTxt: 'De gebruiker ziet alle cursussen.',
    story: [['a', 'Een student opent de pagina met alle cursussen. De browser vraagt de lijst op.'], ' ', ['b', 'De controller vraagt aan de repository om alle cursussen, en die haalt ze uit de database.'], ' ', ['c', 'De controller zet het resultaat, een lijst van cursussen, klaar in het model.'], ' ', ['d', 'Daarna kiest hij de pagina die de lijst toont.'], ' ', ['e', 'Die pagina wordt als HTML naar de browser teruggestuurd.'], ' ', ['f', 'Het model en de pagina kennen elkaar niet.']],
    check: ['GET = Read: er wordt niets gewijzigd.', 'De repository haalt alles op (SELECT).', 'De View krijgt de lijst van de Controller.']
  });
  const detail = mvc({
    titel: 'Eén cursus tonen (GET met id)', ctrl: 'CourseController', req: 'GET /courses/5', verbTxt: 'GET met een <b>id</b> in het pad = één specifiek item opvragen.',
    repo: 'CourseRepository', table: 'tabel Course', repoCall: 'findById(5)', sql: 'SELECT (id 5)', model: 'Course 5 (Model)', modelArrow: 'zet cursus 5 klaar', view: 'course-detail.html', resp: 'HTML-response', modelTxt: 'De Controller zet het gevonden <b>Course</b>-object klaar in het Model.', respTxt: 'De gebruiker ziet de details van cursus 5.',
    story: [['a', 'Een student klikt op één cursus in de lijst om de details te zien. De browser vraagt cursus 5 op.'], ' ', ['b', 'De controller laat de repository cursus 5 zoeken en die zoekt de rij met id 5 in de database.'], ' ', ['c', 'De gevonden cursus gaat in het model.'], ' ', ['d', 'De controller kiest de detailpagina.'], ' ', ['e', 'Die pagina wordt als HTML teruggestuurd.'], ' ', ['f', 'Het model en de pagina kennen elkaar niet.']],
    check: ['Het pad bevat de id (/courses/5).', 'De repository zoekt via findById.', 'De detailpagina is een andere View dan de lijst.']
  });
  const upd = mvc({
    titel: 'Een cursus wijzigen (PUT)', ctrl: 'CourseController', req: 'PUT /courses/5', verbTxt: 'PUT = iets <b>wijzigen</b> (Update).',
    repo: 'CourseRepository', table: 'tabel Course', repoCall: 'save(course)', sql: 'UPDATE (id 5)', model: 'Course 5 (Model)', modelArrow: 'wijzigt Course 5', view: 'course-detail.html', resp: 'HTML-response', modelTxt: 'De Controller past het <b>Course</b>-object aan met de nieuwe gegevens.', respTxt: 'De gebruiker ziet de aangepaste cursus.',
    story: [['a', 'Een beheerder past de titel van cursus 5 aan en drukt op "Opslaan". De browser stuurt de nieuwe gegevens.'], ' ', ['b', 'De controller laat de repository de aangepaste cursus bewaren en die past de bestaande rij in de database aan.'], ' ', ['c', 'De controller werkt met het aangepaste cursus-object in het model.'], ' ', ['d', 'Daarna toont hij de detailpagina van de cursus.'], ' ', ['e', 'Die pagina wordt als HTML teruggestuurd.'], ' ', ['f', 'Het model en de pagina kennen elkaar niet.']],
    check: ['PUT = Update en het pad bevat de id.', 'De database doet een UPDATE, geen INSERT.', 'De Controller kiest de View.']
  });
  const del = mvc({
    titel: 'Een cursus verwijderen (DELETE)', ctrl: 'CourseController', req: 'DELETE /courses/5', verbTxt: 'DELETE = iets <b>verwijderen</b> (Delete).',
    repo: 'CourseRepository', table: 'tabel Course', repoCall: 'deleteById(5)', sql: 'DELETE (id 5)', model: 'Lijst van Course', modelArrow: 'zet overblijvende lijst klaar', view: 'course-list.html', resp: 'HTML-response', modelTxt: 'Na het verwijderen haalt de Controller de <b>overblijvende cursussen</b> op en zet ze in het Model.', respTxt: 'De gebruiker ziet de lijst zonder de verwijderde cursus.',
    story: [['a', 'Een beheerder klikt op "Verwijderen" bij cursus 5. De browser vraagt de applicatie om die cursus te verwijderen.'], ' ', ['b', 'De controller laat de repository cursus 5 verwijderen en die wist de rij in de database.'], ' ', ['c', 'Daarna zet de controller de overblijvende cursussen klaar in het model.'], ' ', ['d', 'Hij toont opnieuw de pagina met de lijst.'], ' ', ['e', 'Die pagina wordt als HTML teruggestuurd, nu zonder cursus 5.'], ' ', ['f', 'Het model en de pagina kennen elkaar niet.']],
    check: ['DELETE = Delete en het pad bevat de id.', 'De database doet een DELETE.', 'Je toont daarna de lijst (zonder de verwijderde cursus).']
  });

  OEF.add({ id: 'mvc', title: '🧭 MVC', renderer: 'free',
    intro: 'Hoe loopt een request door een MVC-toepassing? <b>Browser → Controller → Repository → Database</b>, het <b>Model</b> en de <b>View</b>, en weer terug naar de browser. Let op wie met wie praat.',
    situaties: [add, list, detail, upd, del] });
})();
