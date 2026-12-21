---
title: Software Modeling and Design — ERD-oefeningen stap voor stap
course: Software Modeling and Design
---
# SMD — ERD-oefeningen stap voor stap

**Zo oefen je:** lees eerst de opgave en probeer het ERD **zelf** in StarUML. Kijk dan pas naar de oplossing hieronder. Alle cases komen uit de lessen (B1d). De oplossingen volgen het **6-stappenplan**. Zijn er verschillende goede oplossingen mogelijk? Ja. Controleer je werk met de ERD-checklist in "Examenaanpak en tools".

## Het stappenplan in één oogopslag
1. Vind de **kernentiteiten** met hun attributen (één waarde per record).
2. Geef elk attribuut een **datatype** en **NA of NNA**.
3. Geef elke tabel een **PK** (meestal een surrogate key) en bedenk een **AK**.
4. Zoek de **1-op-veel relaties** en zet een **genummerde FK** aan de veel-kant.
5. Zoek de **veel-op-veel relaties** en los ze op met een **associatie-entiteit** (altijd 2 x 1..1).
6. Bepaal de **optionaliteit** van elke relatie (dus NA of NNA van de FK).

- **Tip:** zoek in de opgave de woorden "meerdere", "elk", "kan ... hebben". Die wijzen op een 1-op-veel of veel-op-veel relatie.
- **Tip:** lees de **rapporten** die de opgave vraagt en check of je alle gegevens hebt om ze te maken.
- **Let op:** zet de **FK altijd aan de veel-kant**, genummerd zoals de relatie.

## 1. CineMax (videoclub)
**Opgave in het kort:** een lid heeft een kaart met naam, lidnummer, geslacht, leeftijd en adres, en een lijst van gehuurde films met huurdatum. Een film heeft titel, inhoud, releasedatum, taal (code + naam, bv. EN - English), categorie en een lijst acteurs met hun personage. **Statistieken:** per categorie en film hoeveel keer verhuurd in een periode; per geslacht hoeveel films per categorie.

### Stap 1 en 2: entiteiten, attributen, datatypes
- **Ontdekt:** Member, Movie, Language, Category, Actor, en de koppelingen Rental (lid huurt film) en Cast (acteur speelt in film).
- **Taal en categorie** worden aparte entiteiten, anders staan dezelfde woorden vele keren herhaald.
- **Leeftijd** verandert elk jaar, dus bewaar je `dateOfBirth`.
- **Statistiek per geslacht** vraagt een attribuut `gender` bij Member.

### Stap 3 tot 6 en het resultaat
```erd
Member
  memberId PK
  memberNumber AK
  surName NNA
  firstName NNA
  gender NNA
  dateOfBirth NNA
  street NNA
  city NNA
Movie
  movieId PK
  title AK
  content NA
  releaseDate NNA
  languageId FK1 NNA
  categoryId FK2 NNA
Language
  languageId PK
  code AK
  name NNA
Category
  categoryId PK
  name AK
Actor
  actorId PK
  name NNA
Rental
  rentalId PK
  memberId FK5 NNA
  movieId FK6 NNA
  rentalDate NNA
Cast
  castId PK
  movieId FK3 NNA
  actorId FK4 NNA
  characterName NNA
```

| Nr | Relatie | Beschrijving (2 richtingen) |
|---|---|---|
| R1 | Language 1..1 tegenover 0..* Movie | Een taal wordt gesproken in 0 of meer films. Een film heeft 1 taal. |
| R2 | Category 1..1 tegenover 0..* Movie | Een categorie heeft 0 of meer films. Een film hoort bij 1 categorie. |
| R3 | Movie 1..1 tegenover 0..* Cast | Een film heeft 0 of meer rolverdelingen. Een rolverdeling hoort bij 1 film. |
| R4 | Actor 1..1 tegenover 0..* Cast | Een acteur speelt 0 of meer rollen. Een rol wordt gespeeld door 1 acteur. |
| R5 | Member 1..1 tegenover 0..* Rental | Een lid heeft 0 of meer verhuringen. Een verhuring is van 1 lid. |
| R6 | Movie 1..1 tegenover 0..* Rental | Een film is 0 of meer keer verhuurd. Een verhuring gaat over 1 film. |

- **Waarom `Rental` en `Cast` associatie-entiteiten zijn:** een lid huurt veel films en een film wordt door veel leden gehuurd (veel-op-veel). Een film heeft veel acteurs en een acteur speelt in veel films (veel-op-veel).
- **Waarom een eigen `rentalId`:** hetzelfde lid kan dezelfde film op een andere dag opnieuw huren, dus (memberId, movieId) is niet uniek. Met `rentalDate` erbij kan het wel een alternate key worden (memberId, movieId, rentalDate).
- **Kan je de statistieken maken?** Per categorie en film: Rental, Movie, Category plus `rentalDate` voor de periode. Per geslacht: Rental, Member (`gender`), Movie, Category.

### Voorbeelden van FK-specs (alleen als gevraagd)
| FK | Optionaliteit | Spec | Uitleg voor de gebruiker |
|---|---|---|---|
| `Rental.memberId` | 1..1, NNA | DTR | "Elke verhuring hoort bij een lid. Een lid dat nog verhuringen heeft, kan niet verwijderd worden." |
| `Cast.movieId` | 1..1, NNA | DTC | "Verwijder je een film, dan verdwijnt ook wie erin speelt." |
| `Movie.categoryId` | 1..1, NNA | DTR | "Een categorie met films kan niet verwijderd worden." |

## 2. Airline (vluchten)
**Opgave in het kort:** vluchten gaan op een datum met begin- en eindtijd van een luchthaven naar een andere. Passagiers reserveren plaatsen met een boeking (op een datum, voor één reiziger of een groep). Elke vlucht krijgt een vliegtuig. Elk vliegtuig hoort bij een model (Boeing 737, Airbus A320) dat snelheid en capaciteit bepaalt.

```erd
Airport
  airportId PK
  name AK
  city NNA
Flight
  flightId PK
  flightDate NNA
  startTime NNA
  endTime NNA
  departureAirportId FK1 NNA
  arrivalAirportId FK2 NNA
  aircraftId FK3 NNA
Aircraft
  aircraftId PK
  registration AK
  aircraftModelId FK4 NNA
AircraftModel
  aircraftModelId PK
  name AK
  speed NNA
  capacity NNA
Passenger
  passengerId PK
  surName NNA
  firstName NNA
  email AK
Booking
  bookingId PK
  bookingDate NNA
Seat
  seatId PK
  flightId FK5 NNA
  bookingId FK6 NNA
  passengerId FK7 NNA
```

- **Twee relaties naar `Airport`:** de vlucht vertrekt van één luchthaven en komt aan op een andere. Dat zijn **twee aparte 1-op-veel relaties** (R1 vertrek, R2 aankomst), elk met een eigen FK en nummer.
- **Passagier, vlucht en boeking:** een passagier kan op veel vluchten zitten en een vlucht heeft veel passagiers (veel-op-veel). Een boeking bundelt de passagiers, dus de associatie-entiteit `Seat` heeft ook een FK naar `Booking`.
- **Model:** snelheid en capaciteit horen bij het **model**, niet bij het vliegtuig. Zo staat dezelfde info niet bij elk toestel apart.

## 3. Gym (fitnessclubs)
**Opgave in het kort:** gyms hebben naam, adres, openingsdatum en maximale capaciteit. Leden hebben persoonlijke gegevens (naam, leeftijd, gewicht, lengte), startdatum, lidmaatschapstype en contact (e-mail, telefoon). Een lid mag alle gyms bezoeken. Lessen (yoga, spinning, pilates) worden door één instructeur gegeven op een datum en uur in een gym. Leden reserveren een plaats; de club bewaart de reservatiedatum en of ze kwamen. Instructeurs kunnen meerdere certificaten hebben.

```erd
Gym
  gymId PK
  name AK
  address NNA
  openingDate NNA
  maxCapacity NNA
MembershipType
  membershipTypeId PK
  name AK
Member
  memberId PK
  email AK
  surName NNA
  firstName NNA
  dateOfBirth NNA
  weight NA
  length NA
  startDate NNA
  phoneNumber NA
  membershipTypeId FK1 NNA
Instructor
  instructorId PK
  email AK
  surName NNA
  firstName NNA
Certificate
  certificateId PK
  name AK
InstructorCertificate
  instructorCertificateId PK
  instructorId FK2 NNA
  certificateId FK3 NNA
ClassType
  classTypeId PK
  name AK
FitnessClass
  fitnessClassId PK
  startDateTime NNA
  classTypeId FK4 NNA
  instructorId FK5 NNA
  gymId FK6 NNA
Reservation
  reservationId PK
  reservationDate NNA
  attended NNA
  memberId FK7 NNA
  fitnessClassId FK8 NNA
```

- **"Een lid mag alle gyms bezoeken":** dit vraagt **geen relatie** tussen Member en Gym. Pas als de opgave zegt dat je bezoeken moet bijhouden, voeg je een associatie-entiteit toe.
- **Gewicht en lengte veranderen in de tijd:** vraagt de opgave een geschiedenis, dan is dat het special topic **tijdsdimensie** (eigen entiteit met meetdatum). Anders blijven het gewone attributen.
- **Een les heeft één instructeur** (1-op-veel). **Een instructeur heeft meerdere certificaten en een certificaat hebben meerdere instructeurs** (veel-op-veel, dus `InstructorCertificate`).
- **De les-gym relatie:** een les gaat door in één gym, dus `gymId` komt in `FitnessClass`.

## 4. Academia Universalis (universiteit)
**Opgave in het kort:** programma's horen bij een faculteit. Studenten schrijven zich in voor één programma en bewaren studentnummer, naam, adres, leeftijd, geslacht, nationaliteit en inschrijvingsdatum. Studenten volgen meerdere vakken, **per academiejaar**. Vakken hebben titel, korte beschrijving, studiepunten en horen bij een programma. Personeel geeft vakken (veel-op-veel), met een uniek personeelsnummer, naam en rol. Een vak bestaat uit sessies met datum en locatie, en er is **aanwezigheid**. Examens horen bij een vak, hebben een type en datum, en studenten krijgen **punten**. Er moeten rapporten kunnen komen per vak, programma en academiejaar, en aanwezigheidsstatistieken.

```erd
Faculty
  facultyId PK
  name AK
Program
  programId PK
  name AK
  facultyId FK1 NNA
Student
  studentId PK
  studentNumber AK
  surName NNA
  firstName NNA
  street NNA
  city NNA
  dateOfBirth NNA
  gender NNA
  nationality NNA
  enrollmentDate NNA
  programId FK2 NNA
AcademicYear
  academicYearId PK
  label AK
Course
  courseId PK
  title AK
  description NA
  credits NNA
  programId FK3 NNA
Registration
  registrationId PK
  studentId FK4 NNA
  courseId FK5 NNA
  academicYearId FK6 NNA
Role
  roleId PK
  name AK
StaffMember
  staffMemberId PK
  staffNumber AK
  name NNA
  roleId FK7 NNA
CourseStaff
  courseStaffId PK
  staffMemberId FK8 NNA
  courseId FK9 NNA
Location
  locationId PK
  name AK
Session
  sessionId PK
  sessionDate NNA
  courseId FK10 NNA
  locationId FK11 NNA
Attendance
  attendanceId PK
  present NNA
  sessionId FK12 NNA
  studentId FK13 NNA
ExamType
  examTypeId PK
  name AK
Exam
  examId PK
  examDate NNA
  courseId FK14 NNA
  examTypeId FK15 NNA
Grade
  gradeId PK
  grade NNA
  examId FK16 NNA
  studentId FK17 NNA
```

- **Telling:** dit zijn **15 entiteiten, 17 relaties en 17 FK's**, precies wat het beoordelingsschema vraagt.
- **Studentenstatistieken per academiejaar:** daarom staat `academicYearId` in `Registration`. Een student kan zich in verschillende jaren voor hetzelfde vak inschrijven, dus de drie FK's samen vormen het alternate key.
- **Student-vak is veel-op-veel** (`Registration`). **Personeel-vak is veel-op-veel** (`CourseStaff`). **Student-sessie** voor aanwezigheid is veel-op-veel (`Attendance`). **Student-examen** voor punten is veel-op-veel (`Grade`).
- **Rol, locatie en examentype** worden eigen entiteiten, zodat een waarde niet overal opnieuw getypt wordt.
- **Belangrijke attributen:** `dateOfBirth`, `enrollmentDate`, `grade` en `credits` zijn punten in het beoordelingsschema.

## 5. Een extra stappenplan om je eigen ERD te controleren
1. Heeft elke **zin in de opgave** een plek in je model?
2. Heeft elk **rapport** de attributen en relaties die het nodig heeft?
3. Is er geen **herhaling** van dezelfde waarde in meerdere records? Dan hoort die in een eigen entiteit.
4. Heb ik elke **veel-op-veel** opgelost met een associatie-entiteit?
5. Staat elke FK aan de **veel-kant** en heeft hij het **nummer** van zijn relatie?
6. Past elke **NA of NNA** bij "moet dit altijd gekend zijn?"
