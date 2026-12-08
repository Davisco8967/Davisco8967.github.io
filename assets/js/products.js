/* M&S Labs: the product catalogue.
   This is the only file to touch to add a product. Each entry becomes:
   a card in "Prodotti", a row in the catalogue, a link in the footer, a word
   in the ticker, and its two colours join the dots of the logo in the hero.

   Fields
     id          short name, used for element ids and image names
     name        product name as written on screen
     kind        what it is, in a few words
     tagline     one sentence, shown big on the card
     description two or three sentences
     year        year of the first version
     status      'online' (available) or 'soon' (being built: no links needed)
     platforms   where it runs
     features    three or four short points
     colors      bg: card background, main: first colour, accent: second colour,
                 ink: text on the main colour (for the main button)
     icon        square image; iconBg: background behind it, if it is transparent
     images      desktop: 16:10 screenshot, phone: portrait screenshot
     links       app: try it, site: product page, code: source, download: optional
*/
(function () {
  'use strict';
  window.MS_PRODUCTS = [
    {
      id: 'tasm2',
      name: 'TASM2',
      kind: "IDE e simulatore per l'Assembly 8086",
      tagline: "Impara l'Assembly 8086 un'istruzione alla volta.",
      description: "Scrivi il programma, leggi le spiegazioni mentre digiti e lo esegui un'istruzione alla volta, guardando registri, flag, stack e memoria. Se ti perdi, torni indietro.",
      year: 2026,
      status: 'online',
      platforms: ['Windows', 'macOS', 'Linux', 'Browser', 'Telefono', 'VS Code'],
      features: [
        "Esecuzione passo passo, anche all'indietro",
        'Errori spiegati in italiano, con un suggerimento',
        'Diagramma di flusso del programma',
        'Guida su istruzioni, registri e servizi DOS'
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
        app: 'https://davisco8967.github.io/tasm2/app/',
        site: 'https://davisco8967.github.io/tasm2/',
        code: 'https://github.com/Davisco8967/tasm2',
        download: 'https://github.com/Davisco8967/tasm2/releases/latest'
      }
    },
    {
      id: 'tms2',
      name: 'TMS2',
      kind: 'Simulatore di macchine di Turing',
      tagline: 'Macchine di Turing, un passo alla volta.',
      description: 'Scrivi le quintuple come le scrivi in classe, premi play e segui la macchina sul nastro. Ogni passo è spiegato in italiano e puoi sempre tornare indietro.',
      year: 2026,
      status: 'online',
      platforms: ['Browser', 'Telefono', 'LIM', 'Offline'],
      features: [
        'Nastro animato, avanti e indietro',
        'Diagramma degli stati e tabella delle regole',
        'Esercizi con verifica automatica',
        'Programmi condivisi con un link o un QR'
      ],
      colors: { bg: '#04130D', main: '#2EF2A0', accent: '#FF4D94', ink: '#03140C' },
      icon: 'assets/img/products/tms2-icon.png',
      images: {
        desktop: 'assets/img/products/tms2-desktop.webp',
        phone: 'assets/img/products/tms2-phone.webp',
        alt: 'TMS2 mentre esegue una macchina: quintuple a sinistra, nastro con la testina, diagramma degli stati'
      },
      links: {
        app: 'https://davisco8967.github.io/Turing-Machine-Simulator-2/app/',
        site: 'https://davisco8967.github.io/Turing-Machine-Simulator-2/',
        code: 'https://github.com/Davisco8967/Turing-Machine-Simulator-2'
      }
    }
  ];
})();
