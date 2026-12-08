# M&S Labs

Il sito di **M&S Labs**, lo studio di **Denver Manalili** e **Davide Scozzi**.
Facciamo simulatori per imparare l'informatica:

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
- una voce nella striscia che scorre;
- i suoi due colori nei puntini del logo.

Con `status: 'soon'` diventa una scheda "In lavorazione", senza link.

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

Il sito si pubblica con GitHub Pages dalla cartella principale del ramo
`main` (Impostazioni → Pages → *Deploy from a branch*). Il file `.nojekyll`
serve a pubblicare i file così come sono.
