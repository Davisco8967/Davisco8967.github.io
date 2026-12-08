# M&S Labs

Il sito di **M&S Labs**, lo studio di software di **Earl Denver Balitaan Manalili** e
**Davide Scozzi**. I programmi pubblicati finora:

- **TASM2**: IDE e simulatore per l'Assembly 8086 ([sito](https://davisco8967.github.io/tasm2/))
- **TMS2**: simulatore di macchine di Turing ([sito](https://davisco8967.github.io/Turing-Machine-Simulator-2/))

È un sito statico: HTML, CSS e JavaScript, senza librerie e senza passaggi di
compilazione. Per provarlo in locale:

```sh
python3 -m http.server
```

e apri http://localhost:8000.

## Aggiungere un prodotto

Basta modificare un solo file, `assets/js/products.js`: aggiungi un oggetto
all'elenco `MS_PRODUCTS` (i campi sono spiegati in cima al file) e metti le
immagini in `assets/img/products/`.

Il nuovo prodotto compare da solo in tutti i punti del sito:

- una scheda nella sezione Prodotti;
- una riga nel catalogo;
- un link in fondo alla pagina;
- una voce nella striscia che scorre, insieme alle sue piattaforme;
- le sue piattaforme nel riquadro "Dove serve";
- i suoi due colori nei puntini del logo, e un bottone sotto il logo che lo
  colora solo con i suoi.

Tutti i link di un prodotto portano al suo sito (`links.site`). Il link al
codice (`links.code`) serve solo per "Segnala un problema".

Con `status: 'soon'` il prodotto non ha una scheda: compare solo, con nome e
descrizione breve, nella riga "In lavorazione".

## Struttura

```
index.html                 la pagina
404.html                   pagina non trovata
assets/css/site.css        stile
assets/js/products.js      i prodotti
assets/js/site.js          animazioni e interazioni
assets/fonts/              caratteri (licenze in THIRD_PARTY_NOTICES.md)
assets/img/                immagini dei prodotti e anteprima per i social
```

## Pubblicazione

Il sito è pubblicato con GitHub Pages da questo repository, che si chiama
`Davisco8967.github.io`: per questo è all'indirizzo
https://davisco8967.github.io/. I siti dei prodotti restano dove sono, nei
loro repository (`/tasm2/` e `/Turing-Machine-Simulator-2/`).

Impostazioni di Pages: *Deploy from a branch*, ramo `main`, cartella
`/ (root)`. Ogni modifica caricata su `main` va online da sola in un paio di
minuti. Il file `.nojekyll` serve a pubblicare i file così come sono.
