# Stile Blood Bowl

Guida per Claude Code. Descrive lo stile visivo del viewer dei replay, da applicare ad altre interfacce. Leggila prima di scrivere HTML o CSS, poi apri `esempio.html` per vedere i componenti.

## File
| File | Contenuto |
|---|---|
| `tokens.css` | Colori, gradienti e font come variabili CSS. È la fonte dei valori: non riscriverli a mano. |
| `componenti.css` | Cornici, tabellone, targa, testate, pulsanti, interruttori, tabella, banner. Tutto sotto la classe `.bb`. |
| `grafica.js` | `elmo()` e `spuntoni()`: SVG generati, nessuna dipendenza. |
| `font.css` | Alfa Slab One e Barlow Condensed incorporati (licenza SIL OFL, sottoinsieme latino). Funziona offline. |
| `esempio.html` | Tutti i componenti insieme. Si apre con doppio clic. |

Ordine di caricamento: `font.css`, `tokens.css`, `componenti.css`. Con React, Tailwind o altro, porta i valori di `tokens.css` nel tema e ricrea i componenti: non cambiare i valori.

## L'idea
Copertina di un gioco da tavolo sportivo e brutale: colori saturi, forte contrasto, metallo, spuntoni. L'effetto sta nella **cornice**; i **dati** restano sobri. Se tutto brilla, non si legge niente.

- **Decorato:** bordi, testate, pulsanti, punteggio, targa del titolo, bordo tra campo e pannelli.
- **Sobrio:** campo, tabelle, elenchi, testo corrente. Fondi piatti, nessun gradiente, nessuna texture.

## Regole
1. **Contorno nero** (`--k`) da 2px su cornici, targhe e tabelle. Separa i colori saturi, che senza contorno vibrano.
2. **Ombre dure**, mai sfocate: `0 2px 0 var(--k)`. Le uniche luci sono i filetti interni.
3. **Metallo:** `--steel` solo sui pulsanti, `--chrome` solo sulle cifre del punteggio, `--cromo-piatto` sulle targhe. Il cromo pieno ha una banda scura a metà: non metterci sopra del testo.
4. **Oro** (`--gold`) vuol dire "selezionato" o "in azione". Il pulsante dorato (`--oro`) è uno solo per schermata. Il fondo giallo-arancio sta dietro i pannelli, mai sotto le tabelle.
5. **Rosso e blu** (`--a`, `--b`) appartengono alle due squadre. Non usarli per errori, link o avvisi: si confondono. In un'app senza squadre usa il blu notte come base, l'oro per lo stato attivo e il rosso come accento unico.
6. **Spuntoni:** una sola fila per schermata, sul confine principale.
7. **Angoli:** vivi su pannelli e tabelle, 6px sui pulsanti.
8. **Non affidarti solo al colore:** chi subisce ha anche il bordo, chi è a terra è capovolto.

## Caratteri
- **Alfa Slab One** (`--slab`): titoli, nomi di squadra, punteggio. Solo peso 400, da 14px in su, mai per testo corrente.
- **Barlow Condensed** (`--cond`): tutto il resto. 500 testo, 600 pulsanti, 700 nomi e selezione, 800 numeri. È stretto: 15px è la misura minima comoda.
- Numeri in colonna con `font-variant-numeric: tabular-nums`.

## Significato degli stati
| Riga in tabella | Aspetto | Classe |
|---|---|---|
| Agisce | oro pieno | `.agisce` |
| Subisce o riceve | giallo chiaro con bordo arancio | `.subisce` |
| Sotto il mouse | nero, testo bianco | `.attivo` |

Chi è selezionato con un clic ha la stessa riga oro di chi agisce. Lo stato del giocatore (Prone, KO'd…) è un'etichetta `.bb-stato` accanto al nome.

| Elmo | Significato |
|---|---|
| Colore pieno | in piedi |
| Spento, grigiastro | ha già agito |
| Capovolto e scuro | a terra |
| Capovolto con stella gialla | stordito |
| Più grande, con le corna | ST 5 o più |
| Con "?" | in piedi ma senza zona di marcatura |
| Ellisse bianca dietro | sotto il mouse (classe `hl` sul gruppo) |
| Ellisse oro dietro | agisce o è selezionato (classi `hl oro`) |

Le squadre si guardano: la 0 verso destra, la 1 verso sinistra. Restano così anche quando il campo è in verticale: l'elmo non ruota.

## Banner e impostazioni
- **Banner** (`.bb-banner`): annuncia un momento della partita al centro del campo, poi sparisce da solo. Una riga sopra, titolo in Alfa Slab One, una riga sotto. Sfondo nel colore della squadra quando il momento è di una squadra (touchdown, turnover), blu notte negli altri casi (kick-off, intervallo). Uno alla volta, e non blocca mai il mouse.
- **Interruttore** (`.bb-interruttore`): per le opzioni acceso/spento. Oro e cursore a destra = acceso.

## Campo e zone di marcatura
- Fasce alterne `--campo-1` e `--campo-2`; aree di meta nel colore della squadra al 90%; linee bianche.
- Le zone sono **opache**, colore squadra mescolato col bianco: 34%, 54%, 76%, 96% per 1, 2, 3, 4 o più giocatori. Non usare la trasparenza: rosso e blu sopra il verde diventano marrone e petrolio.
- Casella contesa: divisa in diagonale tra i due colori.
- Caselle raggiungibili dal giocatore selezionato: bordo oro con contorno nero, continuo per il movimento e tratteggiato con i Rush. Il velo bianco c'è solo a zone spente, perché ne falserebbe i colori.
- Pedine: numero bianco con contorno nero, leggibile su ogni colore. Le caselle sono più larghe che alte; sotto i 25px di altezza gli elmi si toccano. Il numero non scende mai sotto i 12px.
- Telefono in verticale: il campo ruota di un quarto in senso orario, con la squadra 0 in alto. È una rotazione, non uno specchio: ruotando il telefono in senso antiorario le pedine restano dove sono.

## Limiti
- Stile solo scuro: non esiste una versione chiara.
- Servono browser con `color-mix()` (Chrome 111, Safari 16.2, Firefox 113 in su).
- Grafica originale, ispirata al genere. Non aggiungere logo, nome stilizzato o illustrazioni ufficiali di Blood Bowl: sono marchi di Games Workshop.
