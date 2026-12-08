/* M&S Labs: the product catalogue.
   This is the only file to touch to add a product. Each entry becomes:
   a card in "Prodotti", a row in the catalogue, a link in the footer, a word
   in the ticker, and its two colours join the dots of the logo in the hero.
   Every link of a product goes to its own site (links.site).

   Fields
     id          short name, used for element ids and image names
     name        product name as written on screen
     kind        what it is, in a few words
     category    the family it belongs to, e.g. 'Didattica', 'Strumenti', 'Giochi'
     tagline     one sentence, shown big on the card
     description two or three sentences
     year        year of the first version, or the school year as text
                 (e.g. 'a.s. 2025/2026')
     status      'online' (available) or 'soon' (being built: shown only as a
                 line in "In lavorazione", with its name and kind if given)
     platforms   where it runs
     features    three short points
     colors      bg: card background, main: first colour, accent: second colour,
                 ink: text on the main colour (for the main button)
     icon        square image; iconBg: background behind it, if it is transparent
     images      desktop: 16:10 screenshot, phone: portrait screenshot
     links       site: the product's own page (every link points here),
                 code: source code, used only for "Segnala un problema"
     en          the same texts in English, for the English pages: kind,
                 category, tagline, description, platforms, features, alt
                 (the screenshot), site (the English page of the product)
*/
(function () {
  'use strict';
  window.MS_PRODUCTS = [
    {
      id: 'tasm2',
      name: 'TASM2',
      kind: "IDE e simulatore per l'Assembly 8086",
      category: 'Didattica',
      tagline: "Impara l'Assembly 8086 un'istruzione alla volta.",
      description: "Scrivi il programma e lo esegui un'istruzione alla volta, guardando registri, flag, stack e memoria. Se ti perdi, torni indietro.",
      year: 'a.s. 2025/2026',
      status: 'online',
      platforms: ['Windows', 'macOS', 'Linux', 'Browser', 'Telefono', 'VS Code', 'Terminale'],
      features: [
        "Esecuzione passo passo, anche all'indietro",
        'Errori spiegati in italiano, con un suggerimento',
        'Diagramma di flusso del programma'
      ],
      colors: { bg: '#0A1729', main: '#4A93E0', accent: '#F08A4B', ink: '#06101D' },
      icon: 'assets/img/products/tasm2-icon.png',
      iconBg: '#FFFFFF',
      images: {
        desktop: 'assets/img/products/tasm2-desktop.webp',
        phone: 'assets/img/products/tasm2-phone.webp',
        alt: "TASM2 mentre esegue un programma: registri, flag, codice con l'istruzione corrente, stack e variabili"
      },
      links: {
        site: 'https://davisco8967.github.io/tasm2/',
        code: 'https://github.com/Davisco8967/tasm2'
      },
      en: {
        kind: 'IDE and simulator for 8086 Assembly',
        category: 'Education',
        tagline: '8086 Assembly, one instruction at a time.',
        description: 'Write the program and run it one instruction at a time, watching registers, flags, stack and memory. If you get lost, step back.',
        year: 'School year 2025/2026',
        platforms: ['Windows', 'macOS', 'Linux', 'Browser', 'Phone', 'VS Code', 'Terminal'],
        features: [
          'Step-by-step execution, backwards too',
          'Errors explained in plain words, with a hint',
          "Flowchart of the program"
        ],
        alt: 'TASM2 running a program: registers, flags, code with the current instruction, stack and variables',
        site: 'https://davisco8967.github.io/tasm2/en/'
      }
    },
    {
      id: 'tms2',
      name: 'TMS2',
      kind: 'Simulatore di macchine di Turing',
      category: 'Didattica',
      tagline: 'Macchine di Turing, un passo alla volta.',
      description: 'Scrivi le quintuple come le scrivi in classe, premi play e segui la macchina sul nastro. Ogni passo è spiegato in italiano.',
      year: 2026,
      status: 'online',
      platforms: ['Browser', 'Telefono'],
      features: [
        'Nastro animato, avanti e indietro',
        'Diagramma degli stati e tabella delle regole',
        'Esercizi con verifica automatica'
      ],
      colors: { bg: '#04130D', main: '#2EF2A0', accent: '#FF4D94', ink: '#03140C' },
      icon: 'assets/img/products/tms2-icon.png',
      images: {
        desktop: 'assets/img/products/tms2-desktop.webp',
        phone: 'assets/img/products/tms2-phone.webp',
        alt: 'TMS2 mentre esegue una macchina: quintuple a sinistra, nastro con la testina, diagramma degli stati'
      },
      links: {
        site: 'https://davisco8967.github.io/Turing-Machine-Simulator-2/',
        code: 'https://github.com/Davisco8967/Turing-Machine-Simulator-2'
      },
      en: {
        kind: 'Turing machine simulator',
        category: 'Education',
        tagline: 'Turing machines, one step at a time.',
        description: 'Write the quintuples the way you write them in class, press play and follow the machine along the tape. Every step is explained in plain words.',
        platforms: ['Browser', 'Phone'],
        features: [
          'Animated tape, forwards and backwards',
          'State diagram and rule table',
          'Exercises with automatic checking'
        ],
        alt: 'TMS2 running a machine: quintuples on the left, tape with the head, state diagram',
        site: 'https://davisco8967.github.io/Turing-Machine-Simulator-2/en/'
      }
    }
  ];
})();
