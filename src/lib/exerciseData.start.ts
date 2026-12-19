// Livrabilele cursului START — câte unul per modul.
//
// Metodologia cere ca fiecare modul să producă un rezultat concret, nu cunoștințe
// (Principiul 2: „dovada vine dinăuntrul programului"). De aceea fiecare exercițiu de
// aici e livrabilul modulului, nu o temă de reflecție.
//
// Refolosim exclusiv tipuri existente din ExerciseBlock — niciun tipar nou de design.
import type { ExerciseTemplate } from "./exerciseData";

// Coloane din Modulul 1 folosite și ca sursă de variante în exercițiile următoare.
const P11_WHO = "Cine trăiește situația (persoana / rolul exact)";
const P11_BLOCKED = "Ce se blochează concret (fără a numi soluția ta)";
const P11_EVIDENCE = "Dovada sau frecvența (de unde știi că e reală)";
const S13_WHO = "Cine este omul sau rolul exact";
const S13_SITUATION = "Situația specifică (unde se află și ce i se întâmplă)";
const S13_PROBLEM = "Cum îl afectează problema aleasă";
const S13_CRITERION = "Ce contează cel mai mult pentru el";
const M15_SEGMENT = "Segmentul candidat (din Exercițiile 1.3 și 1.4)";
const M15_PAYS = "Urgență și disponibilitate de plată";
const M15_ACCESS = "Pot vorbi cu 5–10 oameni săptămâna aceasta?";
const M15_ADVANTAGE = "Avantajul meu pe acest segment";
const M15_VERDICT = "Verdict";

export const START_EXERCISE_TEMPLATES: ExerciseTemplate[] = [
  // ── Etapa 0 ────────────────────────────────────────────────────────────────
  {
    exerciseId: "st-e-0-1",
    type: "form-fields",
    title: "Ce construiesc de fapt",
    instructions:
      "Trei răspunsuri scurte. Dacă nu poți scrie primul, încă nu știi ce construiești — și e în regulă, exact de asta ești aici.",
    fields: [
      {
        id: "info",
        type: "info",
        text: "Un freelancer vinde timp. Un antreprenor construiește un sistem. Un om cu firmă proprie poate fi, de fapt, tot angajat — al lui însuși.",
      },
      {
        id: "descriere",
        type: "textarea",
        label: "Descrierea afacerii mele în 3 propoziții",
        placeholder: "Ce livrez, cui, și de ce ar plăti pentru asta.",
      },
      {
        id: "unde_sunt",
        type: "checkboxes",
        label: "Unde mă aflu acum, sincer",
        options: [
          "Freelancer — câștig doar când lucrez",
          "Job cu firmă proprie — sunt angajatul meu",
          "Am o idee, nu am executat nimic",
          "Am construit ceva, nu am vândut încă",
        ],
      },
      {
        id: "unde_vreau",
        type: "textarea",
        label: "În care categorie vreau să fiu la finalul programului și de ce",
        placeholder: "Scrie ce se schimbă concret, nu cum te simți.",
      },
      {
        id: "factor_risc",
        type: "checkboxes",
        label: "În care din cei 3 factori de eșec mă aflu acum",
        options: ["Pornesc fără validare", "Construiesc fără sistem", "Vând fără strategie"],
      },
      {
        id: "factor_de_ce",
        type: "textarea",
        label: "De ce am bifat asta",
        placeholder: "Un exemplu concret din ce ai făcut în ultimele 3 luni.",
      },
      {
        id: "convingeri",
        type: "dynamic-table",
        label: "3 convingeri despre business pe care le am acum și pe care programul s-ar putea să le schimbe",
        columns: ["Convingerea mea", "De unde o am"],
        addLabel: "Adaugă o convingere",
      },
    ],
  },

  // Cele 4 exerciții ale Săptămânii 1 (Fișa de Start) — câte unul pentru lecțiile
  // 0.0, 0.2, 0.3 și 0.4. Lecția 0.1 nu are exercițiu: testul vânzării e un
  // instrument mental, aplicat la nișă în săptămâna 2.
  {
    exerciseId: "st-e-0-2",
    type: "form-fields",
    title: "Contractul cu tine însuți",
    instructions:
      "Legat de Lecția 0.0. Ai terminat prima lecție. Înainte să treci mai departe, scrie-ți contractul cu tine însuți. Nu-l face perfect — scrie-l onest, în două minute. Îl vei reciti la finalul practicumului.",
    fields: [
      {
        id: "info",
        type: "info",
        text: "Răspunsurile sunt private. Le recitești în Săptămâna 8, la reflecția finală — de aceea contează onestitatea, nu formularea frumoasă.",
      },
      { id: "data", type: "input", label: "1. Data de azi", placeholder: "ex: 18.09.2026" },
      {
        id: "motiv",
        type: "textarea",
        label: "2. Cel mai onest motiv pentru care încep acum, nu peste șase luni",
        placeholder: "Scrie motivul real, nu cel pe care l-ai spune altcuiva.",
      },
      {
        id: "program",
        type: "dynamic-table",
        label: "3. Câte ore pe săptămână aloc practicumului, pe zile",
        columns: ["Ziua", "Ore alocate", "Intervalul orar"],
        addLabel: "Adaugă o zi",
      },
      { id: "total_ore", type: "input", label: "Total ore pe săptămână", placeholder: "ex: 4" },
    ],
  },
  {
    exerciseId: "st-e-0-3",
    type: "form-fields",
    title: "Lista celor 10 cheltuieli",
    instructions:
      "Legat de Lecția 0.2. Scrie 10 lucruri pe care crezi că trebuie să le faci sau să le cumperi ca să pornești (sau ca să crești, dacă ai deja ceva). Pentru fiecare, notează dacă poate aștepta până după prima vânzare, sau chiar trebuie înainte.",
    fields: [
      {
        id: "info",
        type: "info",
        text: 'Regulă din lecție: aproape tot ce ține de formă — logo, site, spațiu, stoc, branding — merge în coloana „După". Dacă ai mai mult de 3 rânduri marcate „Înainte", verifică din nou: majoritatea acestor cheltuieli pot aștepta.',
      },
      {
        id: "cheltuieli",
        type: "dynamic-table",
        label: "Cele 10 cheltuieli",
        columns: ["Cheltuiala", "Cost estimat", "Înainte sau După prima vânzare", "De ce — într-o propoziție"],
        columnOptions: { "Înainte sau După prima vânzare": ["Înainte", "După"] },
        addLabel: "Adaugă o cheltuială",
      },
      { id: "nr_inainte", type: "input", label: 'Câte rânduri ai marcat „Înainte"', placeholder: "ex: 2" },
      {
        id: "suma_evitata",
        type: "input",
        label: "O singură cifră: câți bani ai fi cheltuit dacă n-ai fi făcut exercițiul ăsta",
        placeholder: "ex: 18 000 MDL",
      },
      {
        id: "prima_cheltuiala",
        type: "textarea",
        label: "Prima cheltuială pe care o faci efectiv și ce trebuie să fie adevărat ca s-o faci",
        placeholder: 'ex: „Plătesc materia primă doar după ce am 3 comenzi confirmate."',
      },
    ],
  },
  {
    exerciseId: "st-e-0-4",
    type: "form-fields",
    title: "Două erori și două semnale",
    instructions:
      'Legat de Lecția 0.3. Alege exact 2 erori în care te recunoști cel mai mult. Pentru fiecare, scrie un semnal concret, verificabil — nu o intenție de tipul „voi fi mai atent", ci ceva ce poate fi doar adevărat sau fals mâine dimineață.',
    fields: [
      {
        id: "erori",
        type: "checkboxes",
        label: "Bifează exact 2 erori în care te recunoști",
        options: [
          "Pasiunea ca singur criteriu",
          "Energia ca înlocuitor pentru sistem",
          "Pregătirea infinită",
          "Viteza fără ordine",
          "Decizia neasumată dintre supraviețuire și scalare",
        ],
      },
      {
        id: "info",
        type: "info",
        text: 'Exemple de semnal bun: „Au trecut 14 zile și n-am vorbit cu niciun om nou despre ideea mea." · „Am făcut același lucru a cincea oară fără să-l scriu nicăieri." · „Sunt pe cale să plătesc ceva ce nimeni nu mi-a cerut încă." Fiecare conține o cifră sau o unitate de timp.',
      },
      { id: "eroare_1", type: "input", label: "Eroarea 1 aleasă", placeholder: "Scrie numele erorii bifate." },
      {
        id: "semnal_1",
        type: "textarea",
        label: "Semnalul meu pentru eroarea 1 — verificabil, cu cifră sau interval de timp",
        placeholder: 'ex: „Au trecut 10 zile și n-am trimis niciun mesaj unui client potențial."',
      },
      {
        id: "eroare_2",
        type: "input",
        label: "Eroarea 2 aleasă",
        placeholder: "Scrie numele celei de-a doua erori bifate.",
      },
      {
        id: "semnal_2",
        type: "textarea",
        label: "Semnalul meu pentru eroarea 2 — verificabil, cu cifră sau interval de timp",
        placeholder: 'ex: „Am refăcut logo-ul a treia oară fără să fi vândut nimic."',
      },
      {
        id: "actiune_7_zile",
        type: "textarea",
        label: "Un singur lucru concret pe care-l fac în următoarele 7 zile ca să ies din tiparul dominant",
        placeholder: "O acțiune cu dată și rezultat observabil.",
      },
    ],
  },
  {
    exerciseId: "st-e-0-5",
    type: "form-fields",
    title: "Plasarea pe hartă",
    instructions:
      "Legat de Lecția 0.4. Bifează doar criteriile adevărate azi, nu cele la care lucrezi. Bifele se citesc de sus în jos: ultimul criteriu adevărat arată stadiul real în care ești.",
    fields: [
      {
        id: "criterii",
        type: "checkboxes",
        label: "Bifează ce e adevărat astăzi",
        options: [
          "N-am făcut încă nicio vânzare",
          "Am vândut, dar sporadic, fără repetiție",
          "Am vânzări repetate, de la clienți diferiți",
          "Am cel puțin un om care lucrează cu mine",
          "Le spun eu direct fiecăruia ce are de făcut",
          "Am pe cineva care coordonează alți oameni",
          "Există lucruri scrise pe care alții le urmează fără mine",
          "Pot lipsi două săptămâni și lucrurile merg mai departe",
          "Am mai mult de un punct de lucru sau o afacere",
        ],
      },
      {
        id: "info",
        type: "info",
        text: "Grila de citire: primele două bife → stadiul de pornire; vânzări repetate → stadiul de tracțiune; primii oameni coordonați direct → stadiul de echipă; lucruri scrise urmate fără tine → stadiul de sistem; absența ta de două săptămâni fără efect → stadiul de scalare.",
      },
      { id: "stadiu", type: "input", label: "1. Stadiul meu e…", placeholder: "ex: tracțiune" },
      {
        id: "stadiu_de_ce",
        type: "textarea",
        label: "Pentru că (o singură propoziție)",
        placeholder: "Argumentul concret, legat de bifele de mai sus.",
      },
      {
        id: "criteriu_trecere",
        type: "textarea",
        label: "2. Criteriul prin care voi ști că am trecut la următorul stadiu",
        placeholder: "Ceva măsurabil, nu o senzație.",
      },
      {
        id: "de_amanat",
        type: "dynamic-table",
        label: "3. Trei lucruri pe care am fost tentat să le fac, dar aparțin unui stadiu mai avansat — deci le amân",
        columns: ["Lucrul tentant", "Cărui stadiu aparține", "Când îl reiau"],
        addLabel: "Adaugă un lucru amânat",
      },
    ],
  },

  // ── Modulul 1 · Nișa ───────────────────────────────────────────────────────
  // Cele 5 exerciții practice ale Săptămânii 2 (Dosarul Oportunității). Fiecare e
  // legat de o lecție și construiește materia primă pentru următorul — de aceea sunt
  // exerciții separate, nu un singur formular lung.
  {
    exerciseId: "st-e-1-1",
    type: "form-fields",
    title: "Harta problemelor — ce merită explorat",
    instructions:
      "Legat de Lecția 1.1. Scrie 10 probleme observabile. Pentru fiecare, pornește de la persoana sau rolul exact, apoi descrie ce se blochează, ce rezultat dorește, ce pierde dacă situația continuă și ce dovadă ai. La final, marchează urgența și alege direcțiile pe care le poți valida cu oameni reali.",
    fields: [
      {
        id: "info",
        type: "info",
        text: "Regula de aur: nu scrie ce produs vrei să vinzi; scrie ce se blochează în viața sau afacerea clientului.\n\nSERVICIU\nAșa NU: „Oamenii au nevoie de servicii de contabilitate mai rapide.”\nAșa DA: „Proprietarul de cafenea stă duminică noaptea să adune bonuri pe hârtie și riscă amenzi pentru că nu știe TVA-ul la zi.”\n\nPRODUS\nAșa NU: „Clienții vor haine din bumbac organic pentru copii.”\nAșa DA: „Părinții de bebeluși cu dermatită cumpără hăinuțe care provoacă iritații după prima spălare și ajung să arunce 4 din 5 body-uri.”\n\nCriteriul de acceptare: 10 probleme distincte, cel puțin 7 formulate fără numele soluției tale; fiecare are persoana sau rolul, situația concretă, rezultatul dorit, costul, dovada și filtrul de urgență.",
      },
      {
        id: "probleme",
        type: "dynamic-table",
        label: "Cele 10 probleme observate ale audienței-țintă / clienților mei",
        columns: [
          "Cine trăiește situația (persoana / rolul exact)",
          "Ce se blochează concret (fără a numi soluția ta)",
          "Ce rezultat vrea clientul să obțină",
          "Costul ne-rezolvării (bani / timp / stres)",
          "Dovada sau frecvența (de unde știi că e reală)",
          "Filtrul de urgență",
        ],
        columnHints: {
          "Cine trăiește situația (persoana / rolul exact)": "Ex.: manager de logistică, mamă cu 2 copii, freelancer grafician.",
          "Ce se blochează concret (fără a numi soluția ta)": "Ce nu funcționează azi sau ce îl împiedică să înainteze? Nu numi produsul sau serviciul tău.",
          "Ce rezultat vrea clientul să obțină": "Ce ar însemna pentru el „rezolvat”? Ex.: să scape de munca manuală de vineri seara.",
          "Costul ne-rezolvării (bani / timp / stres)": "Ex.: 1.500 lei/lună, 4 ore pe săptămână, discuții tensionate cu clienții.",
          "Dovada sau frecvența (de unde știi că e reală)": "Ai observat direct, ți-a povestit clientul sau ai văzut plângeri în grupuri/recenzii? Menționează și cât de des se întâmplă.",
        },
        columnAliases: {
          "Cine trăiește situația (persoana / rolul exact)": ["Cine trăiește problema (persoana / rolul exact)", "Cine o trăiește"],
          "Ce se blochează concret (fără a numi soluția ta)": ["Problema concretă (ce se blochează / ce nu funcționează azi)", "Problema — ce se întâmplă acum"],
          "Ce rezultat vrea clientul să obțină": ["Rezultatul dorit de client (ce vrea să obțină concret)", "Rezultatul dorit"],
          "Costul ne-rezolvării (bani / timp / stres)": ["Costul sau pierderea clientului (bani pierduți / ore irosite / stres)", "Costul principal (bani / timp / efort-stres)"],
          "Dovada sau frecvența (de unde știi că e reală)": ["De ce merită rezolvată (ce dovadă ai că e o durere reală)", "Observația ta — de ce merită explorată"],
        },
        columnOptions: {
          "Filtrul de urgență": ["Urgentă", "Doar o neplăcere"],
        },
        addLabel: "Adaugă o problemă",
      },
      {
        id: "concluzie",
        type: "textarea",
        label: "Cele 2–3 probleme cu cea mai mare durere sau cost",
        placeholder: "Care dintre problemele listate mai sus produc cele mai mari pierderi pentru client și merită rezolvate primele?",
      },
      {
        id: "acces_validare",
        type: "textarea",
        label: "La care probleme poți vorbi săptămâna aceasta cu 3–5 oameni reali?",
        placeholder: "Scrie problema și persoanele sau rolurile pe care le poți contacta direct, ca să validezi situația înainte de Exercițiul 1.2.",
      },
    ],
  },

  {
    exerciseId: "st-e-1-2",
    type: "form-fields",
    title: "Harta avantajului de start — unde pornesc cu un pas înainte",
    instructions:
      "Legat de Lecția 1.2. Nu alegi încă segmentul. Inventariezi ce ai deja și legi resursele de problemele din exercițiul anterior, ca să vezi unde startul e mai rapid, mai ieftin sau mai puțin riscant.",
    fields: [
      {
        id: "info_probleme",
        type: "info",
        text: "Problemele tale din Exercițiul 1.1 — le alegi direct din listă în tabelul de mai jos, fără să le scrii din nou:",
        sources: [{ exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_WHO, P11_BLOCKED] }],
      },
      {
        id: "experienta",
        type: "textarea",
        label: "Ce știu să fac și ce am văzut din interior",
        placeholder: "Ex. PRODUS: am lucrat 5 ani în logistică și știu de ce se deteriorează ambalajele la livrare. SERVICIU: am gestionat programările unui salon și știu unde se pierd orele din cauza confirmărilor manuale.",
      },
      {
        id: "acces",
        type: "textarea",
        label: "La ce oameni, piețe sau companii pot ajunge direct sau prin relații",
        placeholder: "Ex. PRODUS: pot vorbi direct cu 12 proprietari de magazine alimentare din Chișinău. SERVICIU: am acces la două comunități de manageri de saloane și pot programa 10 discuții săptămâna aceasta.",
      },
      {
        id: "resurse",
        type: "textarea",
        label: "Ce resurse pot folosi fără să le construiesc de la zero",
        placeholder: "Ex. PRODUS: am un spațiu de depozitare, un ambalaj de test și un furnizor care acceptă comenzi mici. SERVICIU: am 8 ore pe săptămână, un laptop și un instrument de programări deja configurat.",
      },
      {
        id: "credibilitate",
        type: "textarea",
        label: "De ce ar avea cineva încredere în mine",
        placeholder: "Ex. PRODUS: am redus retururile cu 20% la fostul loc de muncă și am rezultate documentate. SERVICIU: trei saloane cu care am lucrat pot confirma că am redus timpul de confirmare a programărilor.",
      },
      {
        id: "info_directii",
        type: "info",
        text: "Minimum 2 direcții, fiecare susținută de ceva real pe care îl ai deja — nu de interes sau pasiune. Nu declara încă segmentul final.",
      },
      {
        id: "directii",
        type: "dynamic-table",
        label: "Direcțiile unde avantajul e cel mai clar",
        columns: [
          "Direcția aleasă (problema din Exercițiul 1.1)",
          "Avantajul meu real și imediat în această direcție",
          "Dovada concretă (fapt real pe care îl am deja, nu pasiune sau dorință)",
        ],
        columnAliases: {
          "Direcția aleasă (problema din Exercițiul 1.1)": ["Direcția (problema din Exercițiul 1)"],
          "Avantajul meu real și imediat în această direcție": ["Avantajul meu concret"],
          "Dovada concretă (fapt real pe care îl am deja, nu pasiune sau dorință)": ["Pe ce anume real se sprijină"],
        },
        columnSources: {
          "Direcția aleasă (problema din Exercițiul 1.1)": [
            { exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_WHO, P11_BLOCKED] },
          ],
        },
        addLabel: "Adaugă o direcție",
      },
    ],
  },

  {
    exerciseId: "st-e-1-3",
    type: "form-fields",
    title: "Harta segmentelor — pentru cine exact există problema",
    instructions:
      "Legat de Lecția 1.3. Transformi o piață largă în 5–7 grupuri concrete. Fiecare segment se formulează prin cine + situație + problemă. Problemele și oamenii pe care i-ai descris deja apar ca variante de ales, ca să nu le scrii a doua oară. Evită segmentele pur demografice, de tip „femei 25–45” sau „antreprenori”.",
    fields: [
      {
        id: "probleme_alese",
        type: "textarea",
        label: "Ce 1–3 probleme duci mai departe din exercițiile precedente",
        placeholder: "Alege-le din lista de mai sus (direcțiile din Exercițiul 1.2 și problemele din Exercițiul 1.1) sau scrie-le exact așa cum le-ai formulat.",
        sources: [
          { exerciseId: "st-e-1-2", fieldId: "directii", columns: ["Direcția aleasă (problema din Exercițiul 1.1)"] },
          { exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_WHO, P11_BLOCKED] },
        ],
      },
      {
        id: "segmente",
        type: "dynamic-table",
        label: "Cele 5–7 segmente concrete",
        columns: [S13_WHO, S13_SITUATION, S13_PROBLEM, S13_CRITERION],
        columnHints: {
          [S13_WHO]: "Ex.: mămică cu bebeluș sub 1 an, proprietar de magazin mic.",
          [S13_SITUATION]: "Unde se află și ce i se întâmplă în acel moment.",
          [S13_PROBLEM]: "Durerea lui particulară, legată de problema pe care o duci mai departe.",
          [S13_CRITERION]: "Alege o variantă sau scrie criteriul lui.",
        },
        columnAliases: {
          [S13_WHO]: ["Cine este persoana sau rolul exact (nu categorie largă)", "Cine"],
          [S13_SITUATION]: ["Contextul în care se află (ce trăiește în acel moment)", "Situația / contextul"],
          [S13_PROBLEM]: ["Problema specifică acestui segment", "Problema concretă"],
          [S13_CRITERION]: [
            "Criteriul numărul 1 de alegere (viteză, preț mic, comoditate, calitate premium etc.)",
            "Așteptarea principală (rapiditate, preț, confort, premium, personalizare…)",
          ],
        },
        columnSources: {
          [S13_WHO]: [{ exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_WHO] }],
          [S13_PROBLEM]: [
            { exerciseId: "st-e-1-2", fieldId: "directii", columns: ["Direcția aleasă (problema din Exercițiul 1.1)"] },
            { exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_BLOCKED] },
          ],
        },
        columnOptions: {
          [S13_CRITERION]: ["Viteză", "Preț mic", "Fără bătăi de cap", "Încredere"],
        },
        addLabel: "Adaugă un segment",
      },
      {
        id: "verificare",
        type: "checkboxes",
        label: "Verificarea segmentelor",
        options: [
          "Am 5–7 segmente distincte",
          "Fiecare segment poate fi imaginat ca un om sau o companie într-o situație reală",
          "Fiecare formulare include problema, nu doar categoria demografică",
          "Segmentele sunt suficient de diferite ca să poată fi comparate",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-1-4",
    type: "form-fields",
    title: "Realitatea pieței — soluția actuală și observația de teren",
    instructions:
      "Legat de Lecțiile 1.4 și 1.5. Alege minimum 3 segmente din Exercițiul 1.3 — le selectezi direct din listă. Partea A: cu ce concurezi în realitate. Partea B: ce ai văzut efectiv din realitate. Ține faptele separate de interpretare și adună dovezi din cel puțin două surse: teren, ce cumpără oamenii, ce spun public.",
    fields: [
      {
        id: "info_a",
        type: "info",
        text: "Partea A — Soluția actuală. Dacă omul nu face nimic, scrie explicit că acceptă sau amână problema; și asta e o soluție actuală.",
      },
      {
        id: "solutii",
        type: "dynamic-table",
        label: "Harta soluțiilor actuale (minimum 3 segmente)",
        columns: [
          "Segmentul",
          "Ce face sau improvizează AZI ca să rezolve problema",
          "Unde eșuează soluția lui de azi (ce îl nemulțumește)",
          "De ce nu schimbă situația (preț, obișnuință, frică, nu știe altceva)",
        ],
        columnAliases: {
          "Segmentul": ["Segment"],
          "Ce face sau improvizează AZI ca să rezolve problema": [
            "Cum rezolvă clientul AZI această problemă (produs/serviciu concurent sau improvizație)",
            "Soluția actuală / alternativa reală",
          ],
          "Unde eșuează soluția lui de azi (ce îl nemulțumește)": [
            "Dezavantajul soluției actuale (ce anume NU rezolvă bine sau unde eșuează)",
            "Limita ei",
          ],
          "De ce nu schimbă situația (preț, obișnuință, frică, nu știe altceva)": [
            "De ce acceptă clientul această soluție slabă (obișnuință, lipsă de alternative, preț, frică)",
            "De ce nu schimbă situația",
            "De ce nu schimbă",
          ],
        },
        columnSources: {
          "Segmentul": [{ exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_WHO] }],
        },
        addLabel: "Adaugă un segment",
      },
      {
        id: "info_b",
        type: "info",
        text: "Partea B — Observația reală. Un fapt e ceva ce ai putut vedea, număra sau cita. Restul e concluzia ta.",
      },
      {
        id: "observatii",
        type: "dynamic-table",
        label: "Fișa de observație a pieței",
        columns: ["Segment", "Unde și când am observat", "Faptul concret văzut sau auzit", "Concluzia mea"],
        columnAliases: {
          "Faptul concret văzut sau auzit": ["Ce am văzut efectiv (fapt)"],
          "Concluzia mea": ["Interpretarea mea"],
        },
        columnSources: {
          "Segment": [{ exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_WHO] }],
        },
        addLabel: "Adaugă o observație",
      },
      {
        id: "surprize",
        type: "textarea",
        label: "Ce presupuneam înainte și ce m-a surprins după observație",
        placeholder: "Scrie ipoteza inițială și ce a contrazis-o realitatea.",
      },
      {
        id: "gol",
        type: "textarea",
        label: "Cel puțin un gol concret între ce primește clientul azi și ce și-ar dori",
        placeholder: "Formulează-l ca diferență observabilă, nu ca oportunitate generală.",
      },
    ],
  },

  {
    exerciseId: "st-e-1-5",
    type: "form-fields",
    title: "Matricea segmentelor — alegerea segmentului de testat",
    instructions:
      "Legat de Lecția 1.6. Selectezi exact 3 segmente dintre cele pe care le-ai analizat deja și le compari pe aceleași criterii. Dacă nu ai informație pentru un criteriu, scrie „necunoscut” — nu inventa. Alegerea nu e un verdict definitiv: e segmentul pe care îl validezi în Săptămâna 3.",
    fields: [
      {
        id: "info_eliminatorii",
        type: "info",
        text: "Nu cauți ceva nou: compari segmentele din Exercițiile 1.3 și 1.4. Segmentul pe care îl alegi aici (cine + situație + problemă) devine nișa ta.\n\nDouă criterii eliminatorii: clientul acționează deja ca să rezolve problema și poți ajunge efectiv la el pentru testare. Ce nu trece de ele iese din comparație, oricât de atrăgător ar părea.",
      },
      {
        id: "matrice",
        type: "dynamic-table",
        label: "Compararea celor 3 segmente candidate",
        columns: [M15_SEGMENT, M15_PAYS, M15_ACCESS, M15_ADVANTAGE, M15_VERDICT],
        columnAliases: {
          [M15_SEGMENT]: ["Nișa candidată (Cine + Situația + Problema concretă)", "Nișa (cine + situație + problemă)"],
          [M15_PAYS]: ["Clientul caută activ și plătește deja ca s-o rezolve? (DA / NU)", "Problema produce acțiune? (eliminatoriu)"],
          [M15_ACCESS]: ["Am acces direct la minimum 10 potențiali clienți săptămâna asta? (DA / NU)", "Pot ajunge la client? (eliminatoriu)"],
          [M15_ADVANTAGE]: ["Ce avantaj concret am eu chiar acum pe această nișă", "Avantajul meu de start"],
        },
        columnSources: {
          [M15_SEGMENT]: [
            { exerciseId: "st-e-1-4", fieldId: "solutii", columns: ["Segmentul"] },
            { exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_WHO] },
          ],
          [M15_ADVANTAGE]: [
            { exerciseId: "st-e-1-2", fieldId: "directii", columns: ["Avantajul meu real și imediat în această direcție"] },
            { exerciseId: "st-e-1-2", fieldId: "experienta" },
            { exerciseId: "st-e-1-2", fieldId: "acces" },
            { exerciseId: "st-e-1-2", fieldId: "resurse" },
            { exerciseId: "st-e-1-2", fieldId: "credibilitate" },
          ],
        },
        columnOptions: {
          [M15_PAYS]: ["Plătește deja", "Doar se plânge"],
          [M15_ACCESS]: ["DA", "NU"],
          [M15_VERDICT]: ["Recomandat pentru testare", "Amânat"],
        },
        // Coloană adăugată ulterior: nu redeschide exercițiile deja finalizate.
        optionalColumns: [M15_VERDICT],
        addLabel: "Adaugă un segment",
      },
      {
        id: "nisa_aleasa",
        type: "input",
        label: "Segmentul ales — cine + situație + problemă",
        placeholder: "Ex.: proprietari de cafenele mici din Chișinău care pierd comenzi în orele de vârf.",
        sources: [
          { exerciseId: "st-e-1-5", fieldId: "matrice", columns: [M15_SEGMENT] },
          { exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_WHO, S13_SITUATION, S13_PROBLEM] },
        ],
      },
      {
        id: "motiv",
        type: "textarea",
        label: "De ce acest segment e mai bun de testat acum decât celelalte două (maximum 5 propoziții)",
        placeholder: "Sprijină-te pe dovezile din săptămână, nu pe preferință.",
      },
      {
        id: "ipoteza",
        type: "textarea",
        label: "Cel mai mare lucru pe care încă nu îl știu și trebuie validat în Săptămâna 3",
        placeholder: "O singură ipoteză, formulată ca afirmație verificabilă.",
      },
      {
        id: "praguri",
        type: "dynamic-table",
        label: "Ce dovadă mă face să continui și ce dovadă mă face să pivotez",
        columns: ["Tipul dovezii", "Continuu dacă…", "Pivotez dacă…"],
        addLabel: "Adaugă un prag",
      },
      {
        id: "propozitie",
        type: "input",
        label: "Propoziția finală a Dosarului Oportunității",
        placeholder: "Aleg să testez [segmentul], care se confruntă cu [problema], pentru că [dovada principală].",
        compose: {
          template: "Aleg să testez {segment}, care se confruntă cu {problema}, pentru că {dovada}.",
          parts: [
            {
              key: "segment",
              label: "segmentul",
              sources: [
                { exerciseId: "st-e-1-5", fieldId: "nisa_aleasa" },
                { exerciseId: "st-e-1-5", fieldId: "matrice", columns: [M15_SEGMENT] },
                { exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_WHO] },
              ],
            },
            {
              key: "problema",
              label: "problema",
              sources: [
                { exerciseId: "st-e-1-3", fieldId: "segmente", columns: [S13_PROBLEM] },
                { exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_BLOCKED] },
              ],
            },
            {
              key: "dovada",
              label: "dovada principală",
              sources: [
                { exerciseId: "st-e-1-4", fieldId: "observatii", columns: ["Faptul concret văzut sau auzit"] },
                { exerciseId: "st-e-1-2", fieldId: "directii", columns: ["Dovada concretă (fapt real pe care îl am deja, nu pasiune sau dorință)"] },
                { exerciseId: "st-e-1-1", fieldId: "probleme", columns: [P11_EVIDENCE] },
              ],
            },
          ],
        },
      },
    ],
  },

  // ── Modulul 2 · Clientul și Validarea ★ ────────────────────────────────────
  {
    exerciseId: "st-e-2-1",
    type: "form-fields",
    title: "Filtrul clientului",
    instructions:
      "Legat de Lecția 2.1. Alegi oamenii ale căror experiențe pot testa ipoteza ta, nu oamenii ușor accesibili. Lista trebuie să fie suficient de mare încât să obții minimum 10 conversații reale la Exercițiul 2.5, chiar dacă o parte nu răspund.",
    fields: [
      {
        id: "ipoteza",
        type: "textarea",
        label: "Problema și situația pe care vreau să le testez (o singură propoziție)",
        placeholder:
          "Ex.: proprietarii de cafenele mici pierd comenzi în orele de vârf pentru că iau comenzile manual.",
      },
      {
        id: "info_filtru",
        type: "info",
        text: "Filtrul se scrie pe cinci dimensiuni: problemă, situație, comportament, potrivire practică și excluderi. Fiecare criteriu trebuie să poată fi verificat înainte de conversație.",
      },
      {
        id: "filtru",
        type: "dynamic-table",
        label: "A. Filtrul clientului",
        columns: [
          "Dimensiune (problemă / situație / comportament / potrivire practică / excluderi)",
          "Criteriul meu",
          "Cum îl pot verifica?",
        ],
        addLabel: "Adaugă o dimensiune",
      },
      {
        id: "lista",
        type: "dynamic-table",
        label: "B. Lista oamenilor potriviți",
        columns: ["Nume / cod", "De ce trece filtrul?", "Rol în decizie", "Canal de contact", "Status"],
        addLabel: "Adaugă o persoană",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Control final",
        options: [
          "Pot explica de ce fiecare persoană de pe listă este relevantă",
          "Am inclus oameni cu comportament real legat de problemă",
          "Am separat prietenii și cunoștințele care ar răspunde prea politicos, dacă nu trec filtrul",
          "Lista îmi permite să ajung la minimum 10 conversații reale",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-2-2",
    type: "form-fields",
    title: "Harta schimbării",
    instructions:
      "Legat de Lecția 2.2. Formulezi ipotezele despre momentul care activează problema și despre forțele care împing sau frânează schimbarea. Totul rămâne IPOTEZĂ până când e susținut de conversații sau de comportament real.",
    fields: [
      {
        id: "problema_latenta",
        type: "textarea",
        label: "Problema latentă, în cuvinte simple",
        placeholder: "Cum arată problema atunci când omul încă nu face nimic în privința ei.",
      },
      {
        id: "declansatoare",
        type: "dynamic-table",
        label: "2–3 declanșatoare care ar face problema relevantă acum",
        columns: ["Declanșatorul", "Ce se schimbă în viața / munca omului în acel moment", "Cât de des apare"],
        addLabel: "Adaugă un declanșator",
      },
      {
        id: "info_forte",
        type: "info",
        text: "Cele patru forțe: presiunea situației actuale și atracția rezultatului nou împing spre schimbare; teama de schimbare și obișnuința cu soluția actuală o frânează.",
      },
      {
        id: "forte",
        type: "dynamic-table",
        label: "Cele patru forțe",
        columns: [
          "Forța (presiune / atracție / teamă / obișnuință)",
          "Ipoteza mea",
          "Ce dovadă ar confirma?",
          "Ce dovadă ar contrazice?",
        ],
        addLabel: "Adaugă o forță",
      },
      {
        id: "necunoscute",
        type: "dynamic-table",
        label: "Întrebări pe care vreau să le clarific în interviuri",
        columns: ["Întrebare / necunoscut", "De ce contează pentru business?"],
        addLabel: "Adaugă o întrebare",
      },
    ],
  },

  {
    exerciseId: "st-e-2-3",
    type: "form-fields",
    title: "Harta deciziei de cumpărare",
    instructions:
      "Legat de Lecția 2.3. Completezi numai rolurile care există în realitate. Dacă o singură persoană are mai multe roluri, scrie același nume — nu complica artificial harta.",
    fields: [
      {
        id: "cumpararea",
        type: "textarea",
        label: "Cumpărarea reală pe care vreau s-o testez",
        placeholder: "Ce anume cumpără omul, în ce moment și pentru ce rezultat.",
      },
      {
        id: "roluri",
        type: "dynamic-table",
        label: "Rolurile din decizie",
        columns: [
          "Rol (om cu problema / utilizator / influențator / decident / plătitor / blocator)",
          "Nume / tip de persoană",
          "Ce îl interesează?",
          "Ce poate bloca?",
          "Ce trebuie să aflu?",
        ],
        addLabel: "Adaugă un rol",
      },
      {
        id: "traseu",
        type: "dynamic-table",
        label: "Traseul cumpărării",
        columns: ["Pas", "Cine intervine?", "Ce trebuie să se întâmple ca procesul să meargă mai departe?"],
        addLabel: "Adaugă un pas",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Control final",
        options: [
          "Am marcat cine plătește efectiv",
          "Am identificat cine poate bloca decizia",
          "Știu de la cine am nevoie de dovadă în conversații",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-2-4",
    type: "form-fields",
    title: "Scriptul Customer Development",
    instructions:
      "Pregătești o conversație care scoate la suprafață episoade, comportamente și decizii reale, fără să sugereze răspunsul. Elimini orice întrebare care conține beneficiul soluției tale sau care cere persoanei să-ți evalueze ideea.",
    fields: [
      {
        id: "deschidere",
        type: "textarea",
        label: "Deschiderea mea — ce investighez și de ce vreau să înțeleg experiența persoanei",
        placeholder: "Scurt și transparent. Fără pitch.",
      },
      {
        id: "structura",
        type: "checkboxes",
        label: "Structura interviului — bifez ce am pregătit",
        options: [
          "Context: ce se întâmplă în jurul problemei",
          "Ultimul episod: povestește-mi despre ultima dată când…",
          "Ce s-a întâmplat înainte de episod",
          "Ce ai făcut prima dată",
          "Ce ai încercat după",
          "Ce soluție ai folosit în final",
          "Ce te-a costat în timp, bani, energie sau risc",
          "Ce a făcut problema importantă atunci",
          "Cine a mai participat la alegere",
          "Ce te-a făcut să alegi soluția respectivă",
          "Ce te-a făcut să eziți sau să amâni",
          "Ce am înțeles greșit sau ce ar trebui să mai știu",
        ],
      },
      {
        id: "intrebari",
        type: "dynamic-table",
        label: "Întrebările mele, în ordinea în care le pun",
        columns: ["Întrebarea", "Ce vreau să aflu din ea", "Follow-up dacă răspunsul e vag"],
        addLabel: "Adaugă o întrebare",
      },
      {
        id: "info_rescriere",
        type: "info",
        text: 'O întrebare slabă sună așa: „Ți-ar plăcea o aplicație care…?". Varianta bună întreabă despre ultimul episod real: „Când ai avut ultima dată situația asta, ce ai făcut concret?".',
      },
      {
        id: "rescriere",
        type: "dynamic-table",
        label: "Rescrierea întrebărilor slabe",
        columns: [
          "Întrebarea mea inițială",
          "De ce poate influența răspunsul?",
          "Varianta despre comportament / episod real",
        ],
        addLabel: "Adaugă o rescriere",
      },
    ],
  },

  {
    exerciseId: "st-e-2-5",
    type: "form-fields",
    title: "Conversațiile și dovezile",
    instructions:
      "Minimum 10 conversații cu persoane care trec filtrul din 2.1. După fiecare conversație notează faptele imediat, separat de interpretarea ta. Abia la final cauți tipare și scrii excepțiile.",
    fields: [
      {
        id: "info_ierarhie",
        type: "info",
        text: "Ierarhia dovezilor: complimentul nu valorează nimic · interesul valorează puțin · pre-comanda valorează mult · plata e singura validare reală. Prietenii te mint involuntar — nu vor să te descurajeze, dar asta te costă luni.",
      },
      {
        id: "conversatii",
        type: "dynamic-table",
        label: "Tabelul conversațiilor (minimum 10 rânduri)",
        columns: [
          "Persoană / de ce trece filtrul",
          "Ultimul episod concret",
          "Soluția folosită acum",
          "Acțiunea / efortul făcut",
          "Cost / consecință",
          "Declanșator + roluri în decizie",
          "Ce susține ipoteza",
          "Ce contrazice ipoteza",
        ],
        addLabel: "Adaugă o conversație",
      },
      {
        id: "tipare",
        type: "dynamic-table",
        label: "Tiparele care se repetă",
        columns: [
          "Tiparul observat",
          "În câte conversații apare",
          "Faptul care îl susține (citat / comportament / cifră)",
        ],
        addLabel: "Adaugă un tipar",
      },
      {
        id: "sustin",
        type: "textarea",
        label: "Top 3 dovezi care SUSȚIN ipoteza",
        placeholder: "Fapte, nu impresii. Câte una pe rând.",
      },
      {
        id: "contrazic",
        type: "textarea",
        label: "Top 3 dovezi care CONTRAZIC ipoteza",
        placeholder: "Excepțiile și contradicțiile. Dacă nu găsești niciuna, cel mai probabil nu ai ascultat destul.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Control final",
        options: [
          "Am minimum 10 conversații finalizate",
          "Toate persoanele trec filtrul din 2.1",
          "Faptele sunt scrise separat de interpretarea mea",
          "Am notat cel puțin o dovadă care mă contrazice",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-2-6",
    type: "form-fields",
    title: "Testul de angajament și verdictul",
    instructions:
      "Ceri o acțiune cu miză reală și decizi pe baza pragurilor stabilite ÎNAINTE de rezultate. Notează răspunsul exact, fără să transformi refuzul într-o negociere.",
    fields: [
      {
        id: "info_angajament",
        type: "info",
        text: "Angajamentul e cea mai mică acțiune realistă care seamănă cu următorul pas din cumpărarea adevărată: timp, acces, pilot, programare, cerere de ofertă, rezervare, avans sau cumpărare.",
      },
      {
        id: "praguri",
        type: "dynamic-table",
        label: "A. Pragurile stabilite înainte de test",
        columns: ["Angajamentul cerut", "De ce este relevant?", "Pragul MERG", "Pragul PIVOT / STOP"],
        addLabel: "Adaugă un prag",
      },
      {
        id: "rezultate",
        type: "dynamic-table",
        label: "B. Rezultate",
        columns: ["Persoană / rol", "Angajamentul cerut", "Răspuns / acțiune", "Ce a blocat?", "Greutatea dovezii"],
        addLabel: "Adaugă un rezultat",
      },
      {
        id: "raport_ipoteza",
        type: "textarea",
        label: "C. Raportul de validare — ipoteza pe care am testat-o",
        placeholder: "Formulată ca afirmație verificabilă.",
      },
      {
        id: "raport_cine",
        type: "textarea",
        label: "Cine a fost testat și de ce",
        placeholder: "Câte persoane, din ce segmente, pe ce criterii au trecut filtrul.",
      },
      {
        id: "raport_tipare",
        type: "textarea",
        label: "Tiparele principale din conversații",
        placeholder: "Ce se repetă și ce contrazice, pe scurt.",
      },
      {
        id: "verdict",
        type: "checkboxes",
        label: "Verdictul",
        options: [
          "MERG — angajamentele au atins pragul stabilit",
          "PIVOTEZ nișa",
          "PIVOTEZ problema",
          "PIVOTEZ formatul soluției sau angajamentul cerut",
          "OPRESC IPOTEZA curentă",
        ],
      },
      {
        id: "motiv",
        type: "textarea",
        label: "Pe ce dovezi se sprijină verdictul și care e următorul pas concret",
        placeholder: "Un rezultat negativ aflat acum te costă o săptămână. Aflat peste 8 luni te costă firma.",
      },
    ],
  },

  // ── Modulul 3 · Oferta și Fundația ─────────────────────────────────────────
  {
    exerciseId: "st-e-3-1",
    type: "form-fields",
    title: "Fișa ofertei",
    instructions:
      'Legat de Lecția 3.1. Alege segmentul și problema care au primit cele mai puternice dovezi în Săptămâna 3. Oferta se scrie pentru un client și o situație clară, nu pentru „toată lumea". Păstrează ipotezele separate de dovezi.',
    fields: [
      {
        id: "client",
        type: "input",
        label: "Clientul pentru care construiesc",
        placeholder: "Cine + situație, exact ca în nișa validată.",
      },
      {
        id: "situatie",
        type: "textarea",
        label: "Situația / declanșatorul relevant",
        placeholder: "Momentul în care problema devine urgentă pentru el.",
      },
      {
        id: "problema",
        type: "textarea",
        label: "Problema validată",
        placeholder: "Formulată în cuvintele oamenilor cu care ai vorbit.",
      },
      {
        id: "rezultat",
        type: "textarea",
        label: "Rezultatul principal dorit",
        placeholder: "Ce caută clientul de fapt — un rezultat, nu o listă de funcții.",
      },
      {
        id: "solutie",
        type: "textarea",
        label: "Soluția pe care o propun acum",
        placeholder: "Ce poți livra efectiv în forma actuală, nu peste 6 luni.",
      },
      {
        id: "oferta",
        type: "textarea",
        label: "Prima mea ofertă testabilă (o propoziție)",
        placeholder: "Ajut [client] care [situație] să obțină [rezultat] prin [soluție].",
      },
      {
        id: "dovada",
        type: "textarea",
        label: "Dovada din S3 care justifică această ofertă",
        placeholder: "Fapte, citate, comportamente — nu impresii.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Control final",
        options: [
          "Propoziția include clientul",
          "Include situația",
          "Include rezultatul",
          "Include soluția",
          "Se sprijină pe o dovadă reală din validare",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-3-2",
    type: "form-fields",
    title: "Structura pachetului inițial",
    instructions:
      "Legat de Lecția 3.2. Prima ofertă trebuie să livreze rezultatul principal fără supraîncărcare. Ce nu e obligatoriu pentru rezultat sau pentru încredere se mută în backlog.",
    fields: [
      {
        id: "rezultat",
        type: "textarea",
        label: "Rezultatul principal (copiat din Fișa ofertei)",
        placeholder: "Un singur rezultat.",
      },
      {
        id: "elemente",
        type: "dynamic-table",
        label: "Elementele ofertei",
        columns: [
          "Elementul",
          "Obligatoriu sau secundar?",
          "Dovada care îl justifică",
          "Contribuie la rezultat sau la încredere?",
        ],
        addLabel: "Adaugă un element",
      },
      {
        id: "backlog",
        type: "dynamic-table",
        label: "Backlog — elemente pentru mai târziu",
        columns: ["Elementul amânat", "Ce dovadă îl aduce înapoi în ofertă?"],
        addLabel: "Adaugă în backlog",
      },
      {
        id: "exclus",
        type: "textarea",
        label: "Ce este exclus explicit din prima ofertă",
        placeholder: "Scris clar, ca să nu creezi așteptări pe care nu le poți livra.",
      },
      {
        id: "limita",
        type: "textarea",
        label: "Limita ofertei",
        placeholder: "Până unde merge responsabilitatea ta: volum, durată, număr de revizuiri, acoperire.",
      },
      {
        id: "structura",
        type: "textarea",
        label: "Structura finală a pachetului",
        placeholder: "Enumeră, în ordine, ce primește clientul.",
      },
    ],
  },

  {
    exerciseId: "st-e-3-3",
    type: "form-fields",
    title: "Planul MVP / pilot",
    instructions:
      "Legat de Lecția 3.3. Alegi cea mai mică formă de soluție care poate testa ipoteza critică prin comportament real. Manual e permis și de multe ori preferabil — nu construiești ce încă nu are dovadă.",
    fields: [
      {
        id: "ipoteza",
        type: "textarea",
        label: "Ipoteza critică pe care o testez",
        placeholder: "Afirmație verificabilă: dacă asta e falsă, oferta nu are sens.",
      },
      {
        id: "forma",
        type: "checkboxes",
        label: "Forma testului",
        options: ["Prototip", "MVP", "Pilot cu un client real", "Livrare 100% manuală", "Combinație"],
      },
      {
        id: "primeste",
        type: "textarea",
        label: "Ce primește clientul concret",
        placeholder: "Descrie livrabilul, nu intenția.",
      },
      {
        id: "functioneze",
        type: "textarea",
        label: "Ce trebuie să funcționeze pentru ca rezultatul să fie credibil",
        placeholder: "Minimul de calitate fără de care testul nu e valid.",
      },
      {
        id: "manual",
        type: "dynamic-table",
        label: "Ce fac manual și ce amân",
        columns: ["Activitatea", "Manual acum / amânată", "De ce"],
        addLabel: "Adaugă o activitate",
      },
      {
        id: "masor",
        type: "textarea",
        label: "Comportamentul sau rezultatul pe care îl măsor",
        placeholder: "Un comportament observabil, nu o părere.",
      },
      {
        id: "criteriu",
        type: "textarea",
        label: "Criteriul de succes / dovada care îmi dă dreptul la următorul nivel",
        placeholder: "Ex.: 3 clienți plătesc avansul în 14 zile.",
      },
    ],
  },

  {
    exerciseId: "st-e-3-4",
    type: "form-fields",
    title: "Ipoteza de preț",
    instructions:
      "Legat de Lecția 3.4. Prețul inițial nu e definitiv — e o ipoteză argumentată, suficient de realistă ca să fie testată în vânzări reale. Se sprijină pe alternativele clientului și pe valoarea rezultatului.",
    fields: [
      {
        id: "alternative",
        type: "dynamic-table",
        label: "Alternativele pe care clientul le folosește acum",
        columns: ["Alternativa", "Cât îl costă (bani)", "Cât îl costă (timp / efort / risc)", "Ce nu rezolvă"],
        addLabel: "Adaugă o alternativă",
      },
      {
        id: "valoare",
        type: "textarea",
        label: "Valoarea rezultatului pentru client",
        placeholder: "Ce câștigă sau ce nu mai pierde, exprimat cât mai concret.",
      },
      {
        id: "pozitionare",
        type: "textarea",
        label: "Poziționarea primei oferte",
        placeholder: "Sub, la nivelul sau peste alternative — și de ce.",
      },
      { id: "pret", type: "input", label: "Prețul propus", placeholder: "O cifră, nu un interval vag." },
      {
        id: "conditie",
        type: "textarea",
        label: "Condiția de plată",
        placeholder: "Avans, integral, în rate, la livrare. Când intră banii efectiv.",
      },
      {
        id: "primeste",
        type: "textarea",
        label: "Ce primește clientul pentru acest preț",
        placeholder: "Legat direct de structura pachetului din 3.2.",
      },
      {
        id: "pastrez",
        type: "textarea",
        label: "Dovada care mă face să păstrez prețul",
        placeholder: "Ex.: oamenii plătesc fără să negocieze.",
      },
      {
        id: "reevaluez",
        type: "textarea",
        label: "Semnalul care mă face să reevaluez prețul",
        placeholder: "Ex.: toți cer reducere sau amână decizia din cauza prețului.",
      },
    ],
  },

  {
    exerciseId: "st-e-3-5",
    type: "form-fields",
    title: "Harta livrării",
    instructions:
      "Legat de Lecția 3.5. Vezi întregul traseu de la comandă la rezultat și identifici riscurile ÎNAINTE de prima vânzare. Fiecare pas al clientului are o acțiune vizibilă și una din spate.",
    fields: [
      {
        id: "trasee",
        type: "dynamic-table",
        label: "Traseul livrării",
        columns: ["Pasul clientului", "Acțiunea vizibilă a afacerii", "Acțiunea din spate", "Cât durează"],
        addLabel: "Adaugă un pas",
      },
      {
        id: "resurse",
        type: "dynamic-table",
        label: "Resurse și furnizori de care depind",
        columns: ["Resursa / furnizorul", "Pentru ce pas", "Ce se întâmplă dacă lipsește"],
        addLabel: "Adaugă o resursă",
      },
      {
        id: "riscuri",
        type: "dynamic-table",
        label: "Punctele de risc",
        columns: ["Riscul", "Unde apare în traseu", "Soluția minimă de rezervă"],
        addLabel: "Adaugă un risc",
      },
      {
        id: "standard",
        type: "textarea",
        label: "Standardul minim de livrare",
        placeholder: "Sub acest nivel nu livrez, oricât de grăbit aș fi.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Control final",
        options: [
          "Traseul e complet, de la comandă la rezultat",
          "Fiecare pas are un responsabil",
          "Riscurile principale au un plan B",
          "Pot executa traseul mâine, cu ce am acum",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-3-6",
    type: "form-fields",
    title: "Checklistul ofertei gata de vânzare",
    instructions:
      "Legat de Lecția 3.6. Verifici dacă poți accepta mâine un client, încasa banii și livra — fără investiții premature. Aspectele juridice și fiscale se confirmă local, cu specialistul potrivit.",
    fields: [
      {
        id: "produs",
        type: "textarea",
        label: "Produs / pilot gata — ce anume e livrabil azi",
        placeholder: "Legat de planul MVP din 3.3.",
      },
      {
        id: "pret",
        type: "textarea",
        label: "Preț și condiții",
        placeholder: "Copiate din 3.4, în forma pe care o comunici clientului.",
      },
      {
        id: "plata",
        type: "textarea",
        label: "Metoda efectivă de încasare",
        placeholder: "Cont, transfer, link de plată, numerar. Testată sau nu?",
      },
      {
        id: "admin",
        type: "dynamic-table",
        label: "Aspecte administrative de verificat local",
        columns: ["Ce trebuie verificat", "Cu cine confirm", "Termen"],
        addLabel: "Adaugă o verificare",
      },
      {
        id: "mesaj",
        type: "textarea",
        label: "Mesajul de confirmare și următorul pas pentru client",
        placeholder: 'Ce primește imediat după ce spune „da".',
      },
      {
        id: "start",
        type: "input",
        label: "Data sau modul de începere",
        placeholder: "Ex.: în maximum 48 de ore de la plată.",
      },
      {
        id: "livrare",
        type: "checkboxes",
        label: "Livrarea poate fi executată",
        options: [
          "Harta livrării e completă",
          "Resursele necesare există",
          "Am testat cel puțin o dată traseul, cap-coadă",
          "Standardul minim e definit",
        ],
      },
      {
        id: "risc",
        type: "textarea",
        label: "Riscul principal și planul B",
        placeholder: "Ce te poate opri și ce faci atunci.",
      },
      {
        id: "aman",
        type: "dynamic-table",
        label: "Ce amân până după dovadă",
        columns: ["Investiția amânată", "Ce dovadă o deblochează"],
        addLabel: "Adaugă o investiție",
      },
      {
        id: "verdict",
        type: "checkboxes",
        label: "Verdict",
        options: ["GATA — pot accepta un client mâine", "MAI AM DE REZOLVAT"],
      },
      {
        id: "motiv",
        type: "textarea",
        label: "Ce mai am de rezolvat și până când",
        placeholder: "Dacă verdictul e GATA, scrie prima persoană căreia îi faci oferta.",
      },
    ],
  },

  // ── Modulul 4 · Primele vânzări ────────────────────────────────────────────
  {
    exerciseId: "st-e-4-1",
    type: "form-fields",
    title: "Lista primilor 30 de potențiali clienți",
    instructions:
      "Legat de Lecția 4.1. Construiește o listă de 30 de prospecți care trec filtrul clientului și pot fi contactați în sprintul curent. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      {
        id: "prospecti",
        type: "dynamic-table",
        label: "Cei 30 de potențiali clienți",
        columns: [
          "Nume / companie",
          "Sursa (relație caldă / recomandare / comunitate / outreach direct)",
          "De ce trece filtrul",
          "Persoana / rolul relevant",
          "Canal de contact",
          "Prioritate (A / B / C)",
        ],
        addLabel: "Adaugă un prospect",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Am minimum 30 de prospecți nominalizați",
          "Pentru fiecare pot explica de ce este potrivit",
          "Lista include mai mult de o singură sursă de acces",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-4-2",
    type: "form-fields",
    title: "Cele 3 mesaje de contact",
    instructions:
      "Legat de Lecția 4.2. Scrie trei variante adaptate contextului: contact cald, recomandare și contact rece. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      { id: "info_cald", type: "info", text: "Mesajul 1 · Contact cald" },
      { id: "cald_context", type: "textarea", label: "Context", placeholder: "Cui scrii și pe ce canal." },
      {
        id: "cald_relevanta",
        type: "textarea",
        label: "Relevanța pentru persoană",
        placeholder: "De ce o contactezi tocmai pe ea.",
      },
      {
        id: "cald_problema",
        type: "textarea",
        label: "Problema sau rezultatul",
        placeholder: "Ce o interesează, în cuvintele ei.",
      },
      { id: "cald_cta", type: "input", label: "Call to action", placeholder: "Un singur pas următor." },
      { id: "cald_mesaj", type: "textarea", label: "Mesaj final", placeholder: "Textul exact pe care îl trimiți." },
      { id: "info_recomandare", type: "info", text: "Mesajul 2 · Recomandare" },
      { id: "recomandare_context", type: "textarea", label: "Context", placeholder: "Cui scrii și pe ce canal." },
      {
        id: "recomandare_relevanta",
        type: "textarea",
        label: "Relevanța pentru persoană",
        placeholder: "De ce o contactezi tocmai pe ea.",
      },
      {
        id: "recomandare_problema",
        type: "textarea",
        label: "Problema sau rezultatul",
        placeholder: "Ce o interesează, în cuvintele ei.",
      },
      { id: "recomandare_cta", type: "input", label: "Call to action", placeholder: "Un singur pas următor." },
      {
        id: "recomandare_mesaj",
        type: "textarea",
        label: "Mesaj final",
        placeholder: "Textul exact pe care îl trimiți.",
      },
      { id: "info_rece", type: "info", text: "Mesajul 3 · Contact rece" },
      { id: "rece_context", type: "textarea", label: "Context", placeholder: "Cui scrii și pe ce canal." },
      {
        id: "rece_relevanta",
        type: "textarea",
        label: "Relevanța pentru persoană",
        placeholder: "De ce o contactezi tocmai pe ea.",
      },
      {
        id: "rece_problema",
        type: "textarea",
        label: "Problema sau rezultatul",
        placeholder: "Ce o interesează, în cuvintele ei.",
      },
      { id: "rece_cta", type: "input", label: "Call to action", placeholder: "Un singur pas următor." },
      { id: "rece_mesaj", type: "textarea", label: "Mesaj final", placeholder: "Textul exact pe care îl trimiți." },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Mesajul explică de ce contactez persoana respectivă",
          "Are un singur pas următor",
          "Poate fi citit rapid și nu încearcă să vândă totul din primul contact",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-4-3",
    type: "form-fields",
    title: "Structura conversației de vânzare",
    instructions:
      "Legat de Lecția 4.3. Pregătește harta conversației astfel încât să descoperi situația și să califici înainte de pitch. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      {
        id: "deschidere",
        type: "textarea",
        label: "Deschidere și cadru",
        placeholder: "Cum începi și ce stabilești despre durata și scopul discuției.",
      },
      {
        id: "situatie",
        type: "textarea",
        label: "Întrebări despre situația actuală",
        placeholder: "Cum face acum, ce folosește.",
      },
      {
        id: "problema",
        type: "textarea",
        label: "Întrebări despre problemă și impact",
        placeholder: "Ce o costă problema — bani, timp, stres.",
      },
      {
        id: "rezultat",
        type: "textarea",
        label: "Întrebări despre rezultatul dorit",
        placeholder: "Cum arată „rezolvat” pentru client.",
      },
      {
        id: "calificare",
        type: "textarea",
        label: "Calificare și proces de decizie",
        placeholder: "Cine decide, buget, termen, potrivire.",
      },
      {
        id: "rezumat",
        type: "textarea",
        label: "Rezumat + permisiunea de a prezenta oferta",
        placeholder: "Formularea exactă cu care ceri voie.",
      },
      { id: "pas", type: "textarea", label: "Următor pas posibil", placeholder: "Ce propui la final." },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Structura pornește din situația clientului",
          "Am întrebări care verifică decizia și potrivirea",
          "Am o formulare clară pentru următorul pas",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-4-4",
    type: "form-fields",
    title: "Pitch-ul ofertei",
    instructions:
      "Legat de Lecția 4.4. Construiește pitch-ul scurt pe baza situației descoperite în conversație. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      {
        id: "recap",
        type: "textarea",
        label: "Recapitularea situației",
        placeholder: "Ce ai auzit de la client, pe scurt.",
      },
      { id: "rezultat", type: "textarea", label: "Rezultatul promis", placeholder: "Concret și verificabil." },
      {
        id: "mecanism",
        type: "textarea",
        label: "Mecanismul",
        placeholder: "Cum ajungi la rezultat — de ce funcționează.",
      },
      {
        id: "include",
        type: "textarea",
        label: "Ce include relevant",
        placeholder: "Doar ce contează pentru situația lui.",
      },
      { id: "pret", type: "input", label: "Preț", placeholder: "O cifră clară, nu un interval." },
      { id: "pas", type: "input", label: "Pas următor", placeholder: "Ce îi ceri să facă acum." },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Pitch-ul poate fi spus natural",
          "Prețul este formulat clar",
          "Oferta e legată de situația clientului, nu e o listă de caracteristici",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-4-5",
    type: "form-fields",
    title: "Harta obiecțiilor",
    instructions:
      "Legat de Lecția 4.5. Transformă obiecțiile întâlnite în date comerciale și pregătește răspunsuri fără manipulare. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      {
        id: "obiectii",
        type: "dynamic-table",
        label: "Obiecțiile și răspunsurile",
        columns: [
          "Formularea exactă a obiecției",
          "Cauza probabilă (încredere / urgență / valoare / bani / risc / altceva)",
          "Întrebarea de clarificare",
          "Răspuns / dovadă / opțiune",
          "Cum verific dacă s-a rezolvat",
        ],
        addLabel: "Adaugă o obiecție",
      },
      {
        id: "refuz",
        type: "textarea",
        label: "Situațiile în care răspunsul sănătos e acceptarea refuzului",
        placeholder: "Când clientul nu e potrivit și e corect să-l lași să plece.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Am folosit obiecții reale pe cât posibil",
          "Răspunsul tratează cauza, nu doar formularea",
          "Am marcat situațiile în care răspunsul sănătos este acceptarea refuzului",
        ],
      },
    ],
  },

  {
    exerciseId: "st-e-4-6",
    type: "form-fields",
    title: "Pipeline-ul primelor vânzări",
    instructions:
      "Construiește pipeline-ul sprintului și actualizează fiecare oportunitate cu etapa și următoarea acțiune. Completează cu informații reale din businessul tău: răspunsuri scurte, specifice și verificabile. Actualizează pe măsură ce apar date noi în sprint.",
    fields: [
      {
        id: "pipeline",
        type: "dynamic-table",
        label: "Pipeline-ul sprintului",
        columns: [
          "Prospect",
          "Sursa",
          "Etapa (prospect / discuție / ofertă / decizie / câștigat / pierdut)",
          "Ultima interacțiune",
          "Următoarea acțiune",
          "Data următoarei acțiuni",
          "Valoare",
          "Motiv pierdere / blocaj",
        ],
        addLabel: "Adaugă o oportunitate",
      },
      { id: "info_rezumat", type: "info", text: "Rezumatul sprintului" },
      { id: "n_prospecti", type: "input", label: "Prospecți", placeholder: "Un număr." },
      { id: "n_discutii", type: "input", label: "Discuții", placeholder: "Un număr." },
      { id: "n_oferte", type: "input", label: "Oferte", placeholder: "Un număr." },
      { id: "n_decizii", type: "input", label: "Decizii", placeholder: "Un număr." },
      { id: "n_castigate", type: "input", label: "Câștigate", placeholder: "Un număr." },
      {
        id: "pierdere",
        type: "textarea",
        label: "Etapa cu cea mai mare pierdere și de ce",
        placeholder: "Unde se opresc cei mai mulți și ce schimbi.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Criteriu de finalizare",
        options: [
          "Fiecare oportunitate activă are următor pas și dată",
          "Oportunitățile câștigate și pierdute sunt marcate clar",
          "Pot identifica etapa cu cea mai mare pierdere",
          "Am un rezumat al sprintului",
        ],
      },
    ],
  },

  // ── Modulul 5 · Marketing și Promovare (Planul de Marketing pe 30 de zile) ──
  {
    exerciseId: "st-e-5-1",
    type: "form-fields",
    title: "Harta simplă de marketing",
    instructions:
      "Legat de Lecția 5.1. Construiește traseul de bază prin care un om potrivit ajunge din piață în pipeline-ul tău. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      {
        id: "client",
        type: "textarea",
        label: "Clientul prioritar",
        placeholder: "Descrie-l prin criteriile deja validate.",
      },
      {
        id: "mesaj",
        type: "textarea",
        label: "Mesajul de bază",
        placeholder: "Ce idee trebuie să înțeleagă despre situația și rezultatul lui.",
      },
      {
        id: "canal",
        type: "textarea",
        label: "Canalul actual sau ipoteza de canal",
        placeholder: "Unde îl poți întâlni.",
      },
      { id: "actiune", type: "textarea", label: "Acțiunea", placeholder: "Ce pas observabil vrei să facă." },
      {
        id: "lead",
        type: "textarea",
        label: "Definiția leadului",
        placeholder: "Ce comportament înseamnă că persoana poate intra în pipeline.",
      },
      {
        id: "metrici",
        type: "textarea",
        label: "Metricile de început",
        placeholder: "Ce vei urmări ca să vezi dacă traseul se mișcă.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am harta completă: Client → Mesaj → Canal → Acțiune → Lead → Pipeline"],
      },
    ],
  },
  {
    exerciseId: "st-e-5-2",
    type: "form-fields",
    title: "Mesajul central",
    instructions:
      "Legat de Lecția 5.2. Transformă limbajul real al clientului într-un mesaj recognoscibil și testabil. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      {
        id: "situatie",
        type: "textarea",
        label: "Situația concretă în care problema devine relevantă",
        placeholder: "",
      },
      {
        id: "problema",
        type: "textarea",
        label: "Problema, în formulări apropiate de cele auzite de la clienți",
        placeholder: "",
      },
      { id: "rezultat", type: "textarea", label: "Rezultatul dorit, în termeni concreți", placeholder: "" },
      { id: "diferentiere", type: "textarea", label: "Diferențierea relevantă pentru problemă", placeholder: "" },
      { id: "dovada", type: "textarea", label: "Dovada care susține promisiunea", placeholder: "" },
      { id: "cta", type: "input", label: "Call to action", placeholder: "Un singur pas următor." },
      { id: "final", type: "textarea", label: "Mesajul central — varianta finală", placeholder: "2–4 propoziții." },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am mesajul central + dovada + call to action"],
      },
    ],
  },
  {
    exerciseId: "st-e-5-3",
    type: "form-fields",
    title: "Alegerea canalului principal",
    instructions:
      "Legat de Lecția 5.3. Alege un singur canal principal pentru următorul test, pe criterii clare. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      {
        id: "canale",
        type: "dynamic-table",
        label: "Canalele posibile (3–5)",
        columns: [
          "Canal",
          "Unde și cât de natural apare clientul",
          "Comportamentul clientului în canal",
          "Resursa principală cerută (timp / bani / competență / relații)",
          "Cum măsor o acțiune relevantă",
        ],
        addLabel: "Adaugă un canal",
      },
      { id: "principal", type: "textarea", label: "Canalul principal ales și motivul alegerii", placeholder: "" },
      { id: "sprijin", type: "textarea", label: "Canalul de sprijin (opțional) și rolul lui exact", placeholder: "" },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am canalul principal + motivul alegerii + modul de măsurare"],
      },
    ],
  },
  {
    exerciseId: "st-e-5-4",
    type: "form-fields",
    title: "Matricea de conținut",
    instructions:
      "Legat de Lecția 5.4. Construiește conținut cu rol comercial clar, pornind de la client și mesaj. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      {
        id: "matrice",
        type: "dynamic-table",
        label: "Matricea de conținut (5 teme reale)",
        columns: [
          "Temă (problemă / întrebare / obiecție / rezultat)",
          "Funcție (atenție / educație / demonstrație / încredere)",
          "Dovadă pe care o pot arăta",
          "Format",
          "Acțiunea spre care duce",
        ],
        addLabel: "Adaugă o temă",
      },
      {
        id: "executie",
        type: "textarea",
        label: "Materialele pe care le pot executa realist în următoarele 30 de zile",
        placeholder: "",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am matricea: Temă → Funcție → Dovadă → Format → Acțiune"],
      },
    ],
  },
  {
    exerciseId: "st-e-5-5",
    type: "form-fields",
    title: "Workflow AI pentru marketing",
    instructions:
      "Legat de Lecția 5.5. Construiește un flux repetabil în care AI accelerează munca, iar tu păstrezi controlul asupra adevărului și vocii. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      { id: "sarcina", type: "textarea", label: "Sarcina reală de marketing pe care o repet", placeholder: "" },
      {
        id: "input",
        type: "textarea",
        label: "Inputul real pe care îl ofer",
        placeholder: "Client, mesaj, notițe, exemple, date.",
      },
      {
        id: "instructiune",
        type: "textarea",
        label: "Instrucțiunea de lucru pentru AI",
        placeholder: "Obiectiv, context, format, criterii.",
      },
      { id: "verificare", type: "textarea", label: "Etapa de critică și verificare factuală", placeholder: "" },
      { id: "eu", type: "textarea", label: "Ce adaug eu", placeholder: "Voce, exemple, selecție, aprobare finală." },
      {
        id: "rezultate",
        type: "textarea",
        label: "Cum aduc rezultatele testului înapoi pentru analiză",
        placeholder: "",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am un workflow AI repetabil, cu verificare și aprobare umană"],
      },
    ],
  },
  {
    exerciseId: "st-e-5-6",
    type: "form-fields",
    title: "Planul de Marketing pe 30 de zile",
    instructions:
      "Legat de Lecția 5.6. Leagă toate livrabilele săptămânii într-un experiment executabil și măsurabil. Lucrează direct pe businessul tău: răspunsuri scurte, specifice și verificabile.",
    fields: [
      {
        id: "ipoteza",
        type: "textarea",
        label: "Ipoteza experimentului",
        placeholder: "Client, mesaj, canal, acțiune.",
      },
      { id: "sursa", type: "textarea", label: "Sursa principală de trafic sau atenție", placeholder: "" },
      { id: "continut", type: "textarea", label: "Conținutul / campania pe care o execut", placeholder: "" },
      { id: "lead", type: "textarea", label: "Ce înseamnă exact lead pentru acest experiment", placeholder: "" },
      {
        id: "followup",
        type: "textarea",
        label: "Procesul de follow-up și legătura cu pipeline-ul de vânzări",
        placeholder: "",
      },
      { id: "metrici", type: "textarea", label: "Cele 3–5 metrici pe care le urmăresc", placeholder: "" },
      { id: "ritm", type: "textarea", label: "Ritmul de execuție pe 30 de zile", placeholder: "" },
      {
        id: "review",
        type: "textarea",
        label: "Review-ul săptămânal",
        placeholder: "Ce am executat, ce am observat, ce schimb.",
      },
      {
        id: "decizie",
        type: "textarea",
        label: "Criteriul de decizie la final",
        placeholder: "Continui, modific sau schimb ipoteza.",
      },
      {
        id: "control",
        type: "checkboxes",
        label: "Livrabil final",
        options: ["Am Planul de Marketing pe 30 de zile — documentul final al săptămânii"],
      },
    ],
  },

  // ── Modulul 6 · Banii Afacerii (Workbook Săptămâna 7) ─────────────────────
  {
    exerciseId: "st-e-6-1",
    type: "form-fields",
    title: "Fișa Financiară Lunară START",
    instructions:
      "Legat de Lecția 6.1. Alege o lună încheiată și folosește aceeași perioadă pentru rezultat și mișcarea banilor. Pregătește evidența livrărilor, cheltuielilor, încasărilor și plăților. Folosește date reale; marchează ipotezele și verifică tratamentul contabil și fiscal cu contabilul.",
    fields: [
      { id: "perioada", type: "input", label: "Luna / perioada analizată", placeholder: "Ex.: octombrie 2026" },
      { id: "moneda", type: "input", label: "Moneda folosită în toate calculele", placeholder: "Ex.: MDL" },
      {
        id: "exemplu",
        type: "info",
        text: "Exemplul lui Ion: venit 10.000 lei, cheltuieli 8.000 lei, profit 2.000 lei. Cash inițial 5.000 lei + încasări 7.000 lei − plăți 6.000 lei = cash final 6.000 lei. Mai are de încasat 3.000 lei și de plătit 2.000 lei. Un avans pentru o livrare viitoare crește cash-ul, nu automat profitul lunii; aduce obligația de a livra.",
      },
      {
        id: "a",
        type: "info",
        text: "Partea A · Rezultatul businessului. Venit − cheltuieli = profit. Pentru fiecare sumă notează calculul sau sursa.",
      },
      { id: "venit", type: "input", label: "Venit din produse sau servicii livrate" },
      { id: "venit_sursa", type: "textarea", label: "Cum am calculat venitul / sursa" },
      { id: "cheltuieli", type: "input", label: "Cheltuieli ale perioadei" },
      { id: "cheltuieli_sursa", type: "textarea", label: "Cum am calculat cheltuielile / sursa" },
      { id: "profit", type: "input", label: "Profit sau pierdere" },
      { id: "profit_sursa", type: "textarea", label: "Calculul profitului / pierderii" },
      {
        id: "b",
        type: "info",
        text: "Partea B · Mișcarea banilor. Cash la început + încasări − plăți = cash la final.",
      },
      { id: "cash_initial", type: "input", label: "Cash la început" },
      { id: "cash_initial_sursa", type: "textarea", label: "Sursa cash-ului inițial" },
      { id: "incasari", type: "input", label: "Încasări efective" },
      { id: "incasari_sursa", type: "textarea", label: "Cum am calculat încasările / sursa" },
      { id: "plati", type: "input", label: "Plăți efective" },
      { id: "plati_sursa", type: "textarea", label: "Cum am calculat plățile / sursa" },
      { id: "cash_final", type: "input", label: "Cash la final" },
      { id: "cash_final_sursa", type: "textarea", label: "Calculul cash-ului final" },
      {
        id: "c",
        type: "info",
        text: "Partea C · Ce explică diferența dintre profit și cash? Notează suma și explicația fiecărei poziții.",
      },
      { id: "de_incasat", type: "input", label: "Bani de încasat de la clienți" },
      { id: "de_incasat_exp", type: "textarea", label: "Explicația banilor de încasat" },
      { id: "de_platit", type: "input", label: "Bani de plătit furnizorilor / alte obligații" },
      { id: "de_platit_exp", type: "textarea", label: "Explicația banilor de plătit" },
      { id: "avansuri", type: "input", label: "Avansuri primite pentru livrări viitoare" },
      { id: "avansuri_exp", type: "textarea", label: "Ce trebuie să livrez pentru avansurile primite" },
      { id: "d", type: "info", text: "Partea D · Cele șase întrebări de final de lună." },
      { id: "q1", type: "textarea", label: "1. Cât am vândut?" },
      { id: "q2", type: "textarea", label: "2. Cât m-a costat activitatea?" },
      { id: "q3", type: "textarea", label: "3. Ce profit sau pierdere am produs?" },
      { id: "q4", type: "textarea", label: "4. Cât cash am efectiv disponibil?" },
      { id: "q5", type: "textarea", label: "5. Ce bani mai am de încasat?" },
      { id: "q6", type: "textarea", label: "6. Ce bani mai am de plătit?" },
      {
        id: "e",
        type: "info",
        text: "Partea E · Interpretarea. Alege situația care descrie cel mai bine perioada analizată.",
      },
      {
        id: "situatie",
        type: "checkboxes",
        label: "Situația perioadei — bifează o singură variantă",
        options: [
          "Profit pozitiv + cash confortabil",
          "Profit pozitiv + cash mic / tensionat",
          "Profit slab sau negativ + cash încă mare",
          "Profit slab sau negativ + cash mic",
        ],
      },
      { id: "interpretare", type: "textarea", label: "Ce îmi spune combinația aceasta despre business?" },
      { id: "decizie", type: "textarea", label: "O decizie concretă pe care o iau după această analiză" },
    ],
  },
  {
    exerciseId: "st-e-6-2",
    type: "form-fields",
    title: "Economia Vânzării START",
    instructions:
      "Legat de Lecția 6.2. Calculează cât contribuie o vânzare la susținerea businessului și câte unități trebuie vândute pentru a acoperi costurile fixe. Folosește o singură monedă și marchează separat datele reale și ipotezele.",
    fields: [
      {
        id: "exemplu",
        type: "info",
        text: "Exemplul lui Ion: preț 100 lei, cost variabil 60 lei, contribuție 40 lei. Costuri fixe 2.000 lei → prag 50 pachete. La 100 pachete rezultatul operațional este 2.000 lei.",
      },
      {
        id: "unitate",
        type: "input",
        label: "Pasul 1 · Unitatea analizată",
        placeholder: "Produs, comandă, procedură, proiect, abonament…",
      },
      { id: "moneda", type: "input", label: "Moneda folosită" },
      { id: "p2", type: "info", text: "Pasul 2 · Preț − cost variabil = contribuția unei vânzări." },
      { id: "pret", type: "input", label: "Preț pe unitate" },
      {
        id: "costuri_variabile",
        type: "dynamic-table",
        label: "Cost variabil 1, 2, 3 și alte costuri variabile",
        columns: ["Costul variabil", "Valoare"],
        addLabel: "Adaugă un cost variabil",
      },
      { id: "cost_variabil_total", type: "input", label: "Cost variabil total pe unitate" },
      { id: "contributie", type: "input", label: "Contribuție pe vânzare" },
      {
        id: "control_cost",
        type: "textarea",
        label: "Dacă mai vând încă o unitate, ce cost suplimentar apare exact pentru acea vânzare?",
      },
      {
        id: "p3",
        type: "info",
        text: "Pasul 3 · Costuri fixe / contribuție pe vânzare = prag de rentabilitate. Pentru unități indivizibile rotunjește pragul în sus. Dacă contribuția este zero sau negativă, nu există un prag finit care să acopere costuri fixe pozitive; revizuiește oferta. Rezultat estimat = volum × contribuție − costuri fixe.",
      },
      { id: "costuri_fixe", type: "input", label: "Costuri fixe lunare" },
      { id: "contributie_prag", type: "input", label: "Contribuție pe vânzare folosită la prag" },
      { id: "prag", type: "input", label: "Prag de rentabilitate în unități" },
      { id: "volum", type: "input", label: "Volumul pe care îl estimez acum" },
      { id: "rezultat", type: "input", label: "Rezultatul estimat la acest volum" },
      {
        id: "p4",
        type: "info",
        text: "Pasul 4 · Testează trei schimbări, câte una pe rând. Completează patru rânduri: modelul actual; dacă modific prețul; dacă se modifică costul variabil; dacă adaug un cost fix nou.",
      },
      {
        id: "scenarii",
        type: "dynamic-table",
        label: "Modelul actual și cele trei schimbări",
        columns: ["Scenariu", "Preț", "Cost variabil", "Costuri fixe", "Contribuție", "Prag de rentabilitate"],
        addLabel: "Adaugă un scenariu",
      },
      { id: "p5", type: "info", text: "Pasul 5 · Verifică realismul modelului." },
      {
        id: "marketing",
        type: "textarea",
        label: "Pot atrage numărul de clienți necesar pentru prag cu sistemul actual de marketing?",
      },
      { id: "conversie", type: "textarea", label: "Pot converti suficienți dintre ei în vânzări?" },
      { id: "capacitate", type: "textarea", label: "Pot livra volumul necesar cu capacitatea actuală?" },
      {
        id: "fragilitate",
        type: "textarea",
        label: "Care variabilă face modelul cel mai fragil: prețul, costul variabil sau costurile fixe?",
      },
      { id: "decizie", type: "textarea", label: "Ce trebuie să modific prima dată în economia ofertei mele?" },
    ],
  },
  {
    exerciseId: "st-e-6-3",
    type: "form-fields",
    title: "Planul Financiar START pe 90 de zile",
    instructions:
      "Legat de Lecția 6.3. Pornește de la rezultatele 6.1 și 6.2. Proiectează cash-ul pe trei luni și folosește imaginea pentru o decizie de investiție. Pune fiecare încasare și plată în luna în care banii se mișcă efectiv, nu în luna facturării.",
    fields: [
      { id: "luni", type: "input", label: "Cele trei luni analizate și moneda folosită" },
      {
        id: "exemplu",
        type: "info",
        text: "Exemplul lui Ion: cash 6.000 lei, echipament 4.000 lei, sold minim protejat 3.000 lei. La 50 / 100 / 130 pachete rezultatul operațional este aproximativ 0 / 2.000 / 3.200 lei. Ion amână investiția până are dovadă de capacitate și poate păstra soldul minim.",
      },
      {
        id: "a",
        type: "info",
        text: "Partea A · Harta cash-ului. Completează cinci rânduri: cash la început; încasări estimate; plăți operaționale; investiții / plăți importante; cash la final. Cash final = cash inițial + încasări − plăți operaționale − investiții. Soldul final al unei luni devine soldul inițial al următoarei.",
      },
      {
        id: "cashflow",
        type: "dynamic-table",
        label: "Harta cash-ului pe 90 de zile",
        columns: ["Indicator", "Luna 1", "Luna 2", "Luna 3"],
        addLabel: "Adaugă un indicator",
      },
      {
        id: "b",
        type: "info",
        text: "Partea B · Trei scenarii. Schimbă în primul rând volumul; păstrează prețul, costul variabil și costurile fixe din 6.2, exceptând schimbările cunoscute. Completează: volum, venit, cost variabil total, contribuție totală, costuri fixe, rezultat operațional, cel mai mic cash estimat. Scenariul realist se sprijină pe date, nu pe preferințe.",
      },
      {
        id: "scenarii",
        type: "dynamic-table",
        label: "Scenarii pe aceeași perioadă",
        columns: ["Indicator", "Conservator", "Realist", "Optimist"],
        addLabel: "Adaugă un indicator",
      },
      { id: "dovezi_scenarii", type: "textarea", label: "Datele / ipotezele care susțin cele trei scenarii" },
      { id: "c", type: "info", text: "Partea C · Decizia de investiție." },
      { id: "investitie", type: "input", label: "Decizia pe care o analizez" },
      { id: "suma", type: "input", label: "Suma necesară" },
      { id: "problema", type: "textarea", label: "1. Ce problemă concretă rezolvă banii aceștia?" },
      { id: "dovada", type: "textarea", label: "2. Ce dovadă am că problema există acum?" },
      {
        id: "capital_expus",
        type: "textarea",
        label: "3. Cât capital accept să expun până primesc următoarea dovadă?",
      },
      { id: "cash_slab", type: "textarea", label: "4. Cât cash îmi rămâne într-un scenariu mai slab după investiție?" },
      { id: "sold_minim", type: "input", label: "Soldul minim de cash pe care vreau să-l protejez" },
      { id: "plafon_risc", type: "input", label: "Plafonul meu de risc pentru această decizie" },
      { id: "d", type: "info", text: "Partea D · Regula mea de decizie." },
      { id: "conditie", type: "textarea", label: "Condiția în care voi face investiția" },
      { id: "oprire", type: "textarea", label: "Criteriul în care voi amâna / opri" },
      {
        id: "decizie",
        type: "checkboxes",
        label: "Decizia de astăzi — bifează o singură variantă",
        options: [
          "Fac investiția acum",
          "O reduc / o fragmentez",
          "O amân până apare dovada",
          "Testez o variantă mai mică și mai reversibilă",
        ],
      },
      { id: "motiv", type: "textarea", label: "De ce iau această decizie?" },
      {
        id: "rezumat_info",
        type: "info",
        text: "Tabloul Financiar START · Rezumat. Completează cele șapte rânduri: profitul perioadei; cash-ul disponibil; contribuția pe vânzare; pragul de rentabilitate; cel mai mic cash estimat în 90 de zile; soldul minim protejat; următoarea decizie financiară. Împreună cu 6.1 și 6.2, planul și regula de investiție formează livrabilul săptămânii.",
      },
      {
        id: "rezumat",
        type: "dynamic-table",
        label: "Tabloul Financiar START",
        columns: ["Indicator / decizie", "Cifra / concluzia mea"],
        addLabel: "Adaugă un indicator",
      },
    ],
  },

  // ── Modulul 7 · Recepția Afacerii + 90 de zile (Workbook Săptămâna 8) ──────
  {
    exerciseId: "st-e-7-1",
    type: "form-fields",
    title: "Harta Afacerii START: recepția businessului",
    instructions:
      "Legat de Lecția 7.1. Separă ce este ipoteză, ce are dovadă și ce începe să fie repetabil. Folosește dovezi și cifre din săptămânile anterioare; unde încă nu ai date, scrie explicit IPOTEZĂ.",
    fields: [
      {
        id: "pas1",
        type: "info",
        text: "Pasul 1 · Completează recepția celor șase zone. Pentru fiecare scrie o afirmație scurtă despre situația actuală, dovada observată și ce mai trebuie verificat. Statutul poate fi IPOTEZĂ, DOVADĂ sau REPETABIL.",
      },
      {
        id: "receptie",
        type: "dynamic-table",
        label:
          "Completează șase rânduri: Clientul și problema · Oferta și prețul · Atragerea · Vânzarea · Livrarea · Banii",
        columns: ["Zonă", "Ce afirm despre business", "Dovada observată + statut", "Ce mai trebuie verificat"],
        addLabel: "Adaugă o zonă",
      },
      {
        id: "pas2",
        type: "info",
        text: "Pasul 2 · Verifică traseul în ordine și identifică prima verigă importantă care împiedică sistemul să producă rezultatul dorit.",
      },
      {
        id: "traseu",
        type: "dynamic-table",
        label: "Completează șase rânduri: Client și problemă · Ofertă și preț · Atragere · Vânzare · Livrare · Bani",
        columns: ["Verigă", "Întrebarea de control", "Semnal / cifră observată", "Este blocaj acum?"],
        addLabel: "Adaugă o verigă",
      },
      {
        id: "intrebari_control",
        type: "info",
        text: "Întrebări de control: Oamenii potriviți au problema și acționează pentru a o rezolva? Oferta este înțeleasă și produce decizii la prețul testat? Poți aduce suficient de constant oameni care trec filtrul clientului? Oamenii potriviți avansează prin conversație până la decizie? Poți produce rezultatul promis la standardul și capacitatea actuală? Economia și cash-ul permit repetarea modelului?",
      },
      { id: "pas3", type: "info", text: "Pasul 3 · Formulează blocajul. Folosește fapte, nu explicații neverificate." },
      { id: "blocaj", type: "textarea", label: "Blocajul principal acum" },
      { id: "dovada_blocaj", type: "textarea", label: "Dovada că acesta este blocajul" },
      { id: "rezultat_blocat", type: "textarea", label: "Ce rezultat blochează" },
      { id: "cauza_ipoteza", type: "textarea", label: "Ce cred că îl cauzează (ipoteză)" },
      { id: "conditie_progres", type: "textarea", label: "Ce trebuie să devină adevărat pentru a trece mai departe" },
      {
        id: "livrabil",
        type: "info",
        text: "Livrabil 7.1 · Harta Afacerii START completată + blocajul principal formulat într-o propoziție.",
      },
    ],
  },
  {
    exerciseId: "st-e-7-2",
    type: "form-fields",
    title: "Planul START pe 90 de zile",
    instructions:
      "Legat de Lecția 7.2. Transformă blocajul principal într-un singur rezultat de 90 de zile, maximum trei priorități și un ritm săptămânal de control.",
    fields: [
      {
        id: "pas1",
        type: "info",
        text: "Pasul 1 · Alege modul de lucru: TESTEZ dacă mai există o ipoteză critică fără suficientă dovadă; STABILIZEZ dacă mecanismul funcționează, dar rezultatul variază sau depinde de improvizație; AMPLIFIC dacă mecanismul este suficient de repetabil și poate suporta mai mult volum.",
      },
      {
        id: "mod",
        type: "checkboxes",
        label: "Modul meu de lucru în următoarele 90 de zile — bifează o singură variantă",
        options: ["TESTEZ", "STABILIZEZ", "AMPLIFIC"],
      },
      { id: "dovada_mod", type: "textarea", label: "Dovada pe care se bazează alegerea" },
      {
        id: "pas2",
        type: "info",
        text: "Pasul 2 · Definește un singur rezultat principal, legat direct de blocaj și verificabil la finalul perioadei.",
      },
      { id: "blocaj", type: "textarea", label: "Blocajul principal" },
      { id: "rezultat_90", type: "textarea", label: "Rezultatul meu la 90 de zile" },
      { id: "verificare_rezultat", type: "textarea", label: "Cum voi ști că rezultatul este obținut" },
      { id: "pas3", type: "info", text: "Pasul 3 · Stabilește maximum trei priorități." },
      {
        id: "prioritati",
        type: "dynamic-table",
        label: "Cele maximum trei priorități",
        columns: ["Prioritate", "Ce schimbare trebuie să producă", "Primele acțiuni", "Punct de control / termen"],
        addLabel: "Adaugă o prioritate",
      },
      {
        id: "pas4",
        type: "info",
        text: "Pasul 4 · Alege 3–5 cifre care îți arată dacă blocajul se rezolvă și dacă businessul rămâne sănătos.",
      },
      {
        id: "scorecard",
        type: "dynamic-table",
        label: "Scorecard săptămânal — 3–5 indicatori",
        columns: ["Indicator", "Definiție exactă", "Sursa datelor", "Reper / țintă", "Ce decizie poate schimba"],
        addLabel: "Adaugă un indicator",
      },
      { id: "pas5", type: "info", text: "Pasul 5 · Review-ul săptămânal." },
      { id: "review_intentie", type: "textarea", label: "1. Ce am vrut să se întâmple?" },
      { id: "review_realitate", type: "textarea", label: "2. Ce s-a întâmplat în realitate?" },
      { id: "review_diferenta", type: "textarea", label: "3. Unde este diferența?" },
      { id: "review_blocaj", type: "textarea", label: "4. Care este blocajul acum?" },
      { id: "review_schimbare", type: "textarea", label: "5. Ce schimb în săptămâna următoare?" },
      {
        id: "review_program",
        type: "input",
        label: "Ziua și ora review-ului săptămânal",
        placeholder: "Ex.: vineri, 16:00",
      },
      {
        id: "pas6",
        type: "info",
        text: "Pasul 6 · Protejează focusul. În acest ciclu aleg conștient să NU fac proiectele de mai jos.",
      },
      {
        id: "amanate",
        type: "dynamic-table",
        label: "Idei și proiecte amânate",
        columns: ["Idee / proiect amânat", "De ce nu este prioritar acum", "Când îl reevaluez"],
        addLabel: "Adaugă un proiect amânat",
      },
      {
        id: "data_receptie",
        type: "input",
        label: "Data următoarei recepții a businessului",
        placeholder: "Ex.: 19.02.2027",
      },
      {
        id: "livrabil",
        type: "info",
        text: "Livrabil 7.2 · Planul START pe 90 de zile + scorecard-ul și ritualul de review săptămânal. Împreună cu Harta Afacerii START, formează rezultatul final al practicumului.",
      },
    ],
  },

  // ── Modulul 8 · Investiții ─────────────────────────────────────────────────
  {
    exerciseId: "st-e-8-1",
    type: "form-fields",
    title: "Executive summary și autoevaluarea de investabilitate",
    instructions:
      "Poate nu cauți investiție mâine. Dar dacă nu știi cum funcționează acum, vei lua decizii proaste când momentul vine.",
    fields: [
      {
        id: "capital",
        type: "checkboxes",
        label: "Tipul de capital potrivit pentru stadiul meu",
        options: [
          "Credit bancar",
          "Grant / program public",
          "Investiție cu diluare de equity",
          "Parteneriat strategic",
          "Accelerator / incubator",
          "Crowdfunding sau pre-vânzare",
          "Familie și prieteni — cu contract",
        ],
      },
      {
        id: "capital_de_ce",
        type: "textarea",
        label: "De ce acesta și nu altul",
        placeholder: "Ce dau și ce primesc. Ce mă costă pe termen lung.",
      },
      {
        id: "evaluare",
        type: "input",
        label: "Evaluarea mea prin Revenue Multiple",
        placeholder: "venit anual proiectat la 12 luni × multiplicator (2–4x pentru servicii)",
      },
      {
        id: "info_criterii",
        type: "info",
        text: "La early stage investitorii finanțează oameni, nu produse. Dar sistemul contează: dacă afacerea funcționează doar cu tine, valoarea ei pentru orice terț e aproape zero. Exact de aceea Modulul 3 nu e teoretic.",
      },
      {
        id: "criterii",
        type: "dynamic-table",
        label: "Autoevaluare pe cele 6 criterii",
        columns: ["Criteriul", "Unde sunt (1–5)", "Ce îmi lipsește concret"],
        addLabel: "Adaugă un criteriu",
      },
      {
        id: "exec_summary",
        type: "textarea",
        label: "Executive summary — 1 pagină",
        placeholder: "Problemă · soluție · piață · model de business · tracțiune · echipă · ce ceri.",
      },
      {
        id: "risc",
        type: "textarea",
        label: "Riscul principal al afacerii mele în fața unui investitor și cum îl adresez",
        placeholder: "Due diligence-ul descoperă orice mizerie. Mai bine o știi tu întâi.",
      },
    ],
  },
];
