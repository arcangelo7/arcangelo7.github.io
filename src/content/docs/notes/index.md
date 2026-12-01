---
title: index
editUrl: false
---

## La Novitade

### Meta

* Lo Zenodico DOI-ORCID Index 2026 [https://doi.org/10.5281/zenodo.24499341](https://doi.org/10.5281/zenodo.24499341)

### SKG-IF

Ottimizzazione sulla ricerca testuale. Togliere le parole vuote, che costano moltissimo e non filtrano nulla (of, the, and, in). Quelle diventano REGEX in fondo sui pochi titoli rimasti e non usano l'indice testuale

Anzi, dato che escludere le stop word in maniera agnostica rispetto alla lingua di partenza è un'operazione computazionalmente non banale e la cui precisione sarebbe tutta da dimostrare, facciamo che cerchiamo nell'indice testuale solo la parola più lunga tra quelle cercate e tutte le altre vengono filtrate tramite una regex sui risultati della prima query testuale.

| Rivista                                                           | Prima in locale con i limiti di produzione | Ora in produzione | Risultati |
| ----------------------------------------------------------------- | ------------------------------------------ | ----------------- | --------- |
| Molecular And Cellular Biology                                    | Meta ucciso                                | 11,8 s            | 3339      |
| Royal Society Open Science                                        | Meta ucciso                                | 11,2 s            | 157       |
| Journal Of Internal Medicine                                      | Meta ucciso                                | 10,1 s            | 1982      |
| Toxicology And Industrial Health                                  | Meta ucciso                                | 7,5 s             | 11        |
| Composites Part B: Engineering                                    | Meta ucciso                                | 11,6 s            | 13        |
| Applied Animal Behaviour Science                                  | Meta ucciso                                | 10,7 s            | 15        |
| Revue Internationale De Géomatique                                | Meta ucciso                                | 5,8 s             | 17        |
| The Journal Of Business                                           | Meta ucciso                                | 11,1 s            | 1793      |
| Irish Journal Of Medical Science (1971 -)                         | 408                                        | 10,9 s            | 116       |
| The International Journal Of Oral & Maxillofacial Implants        | 408                                        | 17,7 s            | 47        |
| Proceedings Of The National Academy Of Sciences                   | 408                                        | 11,9 s            | 531       |
| International Journal Of Environmental Research And Public Health | 408                                        | 17,1 s            | 7906      |

### Alternative a QLever

Campione: 150 citazioni prese a caso dall'Index e 150 DOI presi a caso da Meta, cioè 450 entità con i loro ORCID, ISSN, editori e venue. In più, 100 ORCID di curatori presi a caso da Meta e 50 DOI casuali aggiunti per arrivare a 100 nomi di editori distinti
Chiamate: 2,326 chiamate HTTP a oc_api che coprono tutte le 28 operazioni di index v1, index v2, meta v1 e skg-if.
Passaggi:

* Riscaldamento: un giro completo delle chiamate, che non entra nei risultati
* Due passaggi in sequenza, misurati
* Un passaggio con 20 chiamate in parallelo

Varietà dei parametri: per ogni operazione uso fino a 100 valori diversi. Dove l'operazione accetta più tipi di identificativo, ci sono DOI in maggioranza, un 10% di OMID e un 10% di PMID
Nessuna cache di QLever né di oc_api. La cache dei file del sistema operativo viene svuotata all'avvio e si riempie durante il riscaldamento

#### Baseline

Una richiesta alla volta

| Endpoint                                                             | Richieste | Mediana (s) | 95° percentile (s) | Richieste in timeout |
| -------------------------------------------------------------------- | --------- | ----------- | ------------------ | -------------------- |
| /index/v1/citation/{oci}                                             | 100       | 1,5         | 1,7                | 0                    |
| /index/v1/citation-count/{doi}                                       | 100       | 0,1         | 0,5                | 0                    |
| /index/v1/citations/{doi}                                            | 100       | 1,8         | 2,5                | 0                    |
| /index/v1/reference-count/{doi}                                      | 100       | 0,1         | 0,2                | 0                    |
| /index/v1/references/{doi}                                           | 100       | 1,8         | 2,0                | 0                    |
| /index/v2/citation/{oci}                                             | 100       | 1,5         | 1,7                | 0                    |
| /index/v2/citation-count/{id}                                        | 100       | 0,1         | 0,3                | 0                    |
| /index/v2/citation-count/{id} con ISSN                               | 5         | 0,1         | 0,1                | 0                    |
| /index/v2/citations/{id}                                             | 100       | 1,8         | 2,2                | 0                    |
| /index/v2/citations/{id} con ISSN                                    | 5         | 0,2         | 0,3                | 0                    |
| /index/v2/reference-count/{id}                                       | 100       | 0,2         | 0,3                | 0                    |
| /index/v2/reference-count/{id} con ISSN                              | 5         | 0,1         | 0,2                | 0                    |
| /index/v2/references/{id}                                            | 100       | 1,8         | 2,0                | 0                    |
| /index/v2/references/{id} con ISSN                                   | 5         | 0,2         | 0,2                | 0                    |
| /index/v2/venue-citation-count/{id}                                  | 100       | 5,7         | 11,6               | 0                    |
| /meta/v1/author/{id}                                                 | 100       | 2,6         | 3,6                | 0                    |
| /meta/v1/editor/{id}                                                 | 100       | 2,1         | 2,4                | 0                    |
| /meta/v1/metadata/{ids}                                              | 100       | 2,2         | 2,3                | 0                    |
| /skg-if/v1/products/{local_identifier}                               | 100       | 2,9         | 3,2                | 0                    |
| /skg-if/v1/persons/{local_identifier}                                | 100       | 0,1         | 0,1                | 0                    |
| /skg-if/v1/organisations/{local_identifier}                          | 100       | 0,8         | 3,8                | 0                    |
| /skg-if/v1/venues/{local_identifier}                                 | 100       | 0,8         | 1,3                | 0                    |
| /skg-if/v1/products?filter=cf.search.title, una parola               | 100       | 4,3         | 5,4                | 0                    |
| /skg-if/v1/products?filter=cf.search.title, titolo completo          | 100       | 4,3         | 6,2                | 0                    |
| /skg-if/v1/persons?filter=cf.search.given_name,cf.search.family_name | 100       | 5,1         | 10,4               | 0                    |
| /skg-if/v1/organisations?filter=cf.search.name                       | 100       | 4,9         | 7,5                | 0                    |
| /skg-if/v1/venues?filter=cf.search.name                              | 100       | 3,6         | 4,9                | 0                    |

20 richieste alla volta

| Endpoint                                                             | Richieste | Mediana (s) | 95° percentile (s) | Richieste in timeout |
| -------------------------------------------------------------------- | --------- | ----------- | ------------------ | -------------------- |
| /index/v1/citation/{oci}                                             | 100       | 10,9        | 18,3               | 0                    |
| /index/v1/citation-count/{doi}                                       | 100       | 0,5         | 4,1                | 0                    |
| /index/v1/citations/{doi}                                            | 100       | 11,9        | 21,0               | 0                    |
| /index/v1/reference-count/{doi}                                      | 100       | 0,6         | 2,1                | 0                    |
| /index/v1/references/{doi}                                           | 100       | 11,6        | 20,0               | 0                    |
| /index/v2/citation/{oci}                                             | 100       | 9,3         | 19,4               | 0                    |
| /index/v2/citation-count/{id}                                        | 100       | 0,6         | 3,9                | 0                    |
| /index/v2/citation-count/{id} con ISSN                               | 5         | 0,4         | 0,4                | 0                    |
| /index/v2/citations/{id}                                             | 100       | 11,7        | 18,7               | 0                    |
| /index/v2/citations/{id} con ISSN                                    | 5         | 0,6         | 0,7                | 0                    |
| /index/v2/reference-count/{id}                                       | 100       | 0,8         | 2,3                | 0                    |
| /index/v2/reference-count/{id} con ISSN                              | 5         | 0,4         | 0,4                | 0                    |
| /index/v2/references/{id}                                            | 100       | 12,2        | 19,0               | 0                    |
| /index/v2/references/{id} con ISSN                                   | 5         | 0,7         | 0,7                | 0                    |
| /index/v2/venue-citation-count/{id}                                  | 100       | 11,9        | 47,1               | 0                    |
| /meta/v1/author/{id}                                                 | 100       | 19,9        | 34,7               | 0                    |
| /meta/v1/editor/{id}                                                 | 100       | 14,3        | 20,7               | 0                    |
| /meta/v1/metadata/{ids}                                              | 100       | 14,8        | 24,7               | 0                    |
| /skg-if/v1/products/{local_identifier}                               | 100       | 20,0        | 31,8               | 0                    |
| /skg-if/v1/persons/{local_identifier}                                | 100       | 0,3         | 0,5                | 0                    |
| /skg-if/v1/organisations/{local_identifier}                          | 100       | 8,8         | 44,8               | 0                    |
| /skg-if/v1/venues/{local_identifier}                                 | 100       | 11,3        | 17,3               | 0                    |
| /skg-if/v1/products?filter=cf.search.title, una parola               | 100       | 32,0        | 45,2               | 0                    |
| /skg-if/v1/products?filter=cf.search.title, titolo completo          | 100       | 32,5        | 52,7               | 0                    |
| /skg-if/v1/persons?filter=cf.search.given_name,cf.search.family_name | 100       | 54,0        | 138,9              | 4                    |
| /skg-if/v1/organisations?filter=cf.search.name                       | 100       | 54,1        | 117,0              | 1                    |
| /skg-if/v1/venues?filter=cf.search.name                              | 100       | 38,4        | 63,0               | 0                    |

#### Test 1

\--only-pso-and-pos-permutations

Seq

| Endpoint                                                             | Mediana baseline (s) | Mediana PSO e POS (s) | Variazione | Timeout baseline | Timeout PSO e POS |
| -------------------------------------------------------------------- | -------------------- | --------------------- | ---------- | ---------------- | ----------------- |
| /index/v1/citation/{oci}                                             | 1,5                  | 1,5                   | -2%        | 0                | 0                 |
| /index/v1/citation-count/{doi}                                       | 0,1                  | 0,1                   | -5%        | 0                | 0                 |
| /index/v1/citations/{doi}                                            | 1,8                  | 1,7                   | -2%        | 0                | 0                 |
| /index/v1/reference-count/{doi}                                      | 0,1                  | 0,1                   | -2%        | 0                | 0                 |
| /index/v1/references/{doi}                                           | 1,8                  | 1,7                   | -2%        | 0                | 0                 |
| /index/v2/citation/{oci}                                             | 1,5                  | 1,5                   | -1%        | 0                | 0                 |
| /index/v2/citation-count/{id}                                        | 0,1                  | 0,1                   | -2%        | 0                | 0                 |
| /index/v2/citation-count/{id} con ISSN                               | 0,1                  | 0,1                   | 0%         | 0                | 0                 |
| /index/v2/citations/{id}                                             | 1,8                  | 1,7                   | -2%        | 0                | 0                 |
| /index/v2/citations/{id} con ISSN                                    | 0,2                  | 0,2                   | -12%       | 0                | 0                 |
| /index/v2/reference-count/{id}                                       | 0,2                  | 0,1                   | -9%        | 0                | 0                 |
| /index/v2/reference-count/{id} con ISSN                              | 0,1                  | 0,1                   | -19%       | 0                | 0                 |
| /index/v2/references/{id}                                            | 1,8                  | 1,7                   | -2%        | 0                | 0                 |
| /index/v2/references/{id} con ISSN                                   | 0,2                  | 0,2                   | +1%        | 0                | 0                 |
| /index/v2/venue-citation-count/{id}                                  | 5,7                  | 5,7                   | 0%         | 0                | 0                 |
| /meta/v1/author/{id}                                                 | 2,6                  | 2,6                   | -1%        | 0                | 0                 |
| /meta/v1/editor/{id}                                                 | 2,1                  | 2,1                   | -1%        | 0                | 0                 |
| /meta/v1/metadata/{ids}                                              | 2,2                  | 2,1                   | -1%        | 0                | 0                 |
| /skg-if/v1/products/{local_identifier}                               | 2,9                  | 2,9                   | -1%        | 0                | 0                 |
| /skg-if/v1/persons/{local_identifier}                                | 0,1                  | 0,1                   | +1%        | 0                | 0                 |
| /skg-if/v1/organisations/{local_identifier}                          | 0,8                  | 0,8                   | 0%         | 0                | 0                 |
| /skg-if/v1/venues/{local_identifier}                                 | 0,8                  | 0,7                   | -5%        | 0                | 0                 |
| /skg-if/v1/products?filter=cf.search.title, una parola               | 4,3                  | 4,2                   | -1%        | 0                | 0                 |
| /skg-if/v1/products?filter=cf.search.title, titolo completo          | 4,3                  | 4,2                   | -1%        | 0                | 0                 |
| /skg-if/v1/persons?filter=cf.search.given_name,cf.search.family_name | 5,1                  | 5,1                   | 0%         | 0                | 0                 |
| /skg-if/v1/organisations?filter=cf.search.name                       | 4,9                  | 4,9                   | +1%        | 0                | 0                 |
| /skg-if/v1/venues?filter=cf.search.name                              | 3,6                  | 3,6                   | 0%         | 0                | 0                 |

Conc20

| Endpoint                                                             | Mediana baseline (s) | Mediana PSO e POS (s) | Variazione | Timeout baseline | Timeout PSO e POS |
| -------------------------------------------------------------------- | -------------------- | --------------------- | ---------- | ---------------- | ----------------- |
| /index/v1/citation/{oci}                                             | 10,9                 | 10,8                  | -1%        | 0                | 0                 |
| /index/v1/citation-count/{doi}                                       | 0,5                  | 0,5                   | 0%         | 0                | 0                 |
| /index/v1/citations/{doi}                                            | 11,9                 | 11,8                  | -1%        | 0                | 0                 |
| /index/v1/reference-count/{doi}                                      | 0,6                  | 0,5                   | -7%        | 0                | 0                 |
| /index/v1/references/{doi}                                           | 11,6                 | 11,5                  | 0%         | 0                | 0                 |
| /index/v2/citation/{oci}                                             | 9,3                  | 9,8                   | +5%        | 0                | 0                 |
| /index/v2/citation-count/{id}                                        | 0,6                  | 0,6                   | +5%        | 0                | 0                 |
| /index/v2/citation-count/{id} con ISSN                               | 0,4                  | 0,3                   | -15%       | 0                | 0                 |
| /index/v2/citations/{id}                                             | 11,7                 | 12,3                  | +5%        | 0                | 0                 |
| /index/v2/citations/{id} con ISSN                                    | 0,6                  | 0,7                   | +20%       | 0                | 0                 |
| /index/v2/reference-count/{id}                                       | 0,8                  | 0,8                   | 0%         | 0                | 0                 |
| /index/v2/reference-count/{id} con ISSN                              | 0,4                  | 0,4                   | +3%        | 0                | 0                 |
| /index/v2/references/{id}                                            | 12,2                 | 12,0                  | -2%        | 0                | 0                 |
| /index/v2/references/{id} con ISSN                                   | 0,7                  | 0,7                   | -2%        | 0                | 0                 |
| /index/v2/venue-citation-count/{id}                                  | 11,9                 | 12,4                  | +4%        | 0                | 0                 |
| /meta/v1/author/{id}                                                 | 19,9                 | 20,3                  | +2%        | 0                | 0                 |
| /meta/v1/editor/{id}                                                 | 14,3                 | 14,8                  | +4%        | 0                | 0                 |
| /meta/v1/metadata/{ids}                                              | 14,8                 | 15,1                  | +2%        | 0                | 0                 |
| /skg-if/v1/products/{local_identifier}                               | 20,0                 | 19,7                  | -2%        | 0                | 0                 |
| /skg-if/v1/persons/{local_identifier}                                | 0,3                  | 0,3                   | 0%         | 0                | 0                 |
| /skg-if/v1/organisations/{local_identifier}                          | 8,8                  | 8,7                   | 0%         | 0                | 0                 |
| /skg-if/v1/venues/{local_identifier}                                 | 11,3                 | 11,3                  | 0%         | 0                | 0                 |
| /skg-if/v1/products?filter=cf.search.title, una parola               | 32,0                 | 32,4                  | +1%        | 0                | 0                 |
| /skg-if/v1/products?filter=cf.search.title, titolo completo          | 32,5                 | 32,0                  | -1%        | 0                | 0                 |
| /skg-if/v1/persons?filter=cf.search.given_name,cf.search.family_name | 54,0                 | 55,6                  | +3%        | 4                | 4                 |
| /skg-if/v1/organisations?filter=cf.search.name                       | 54,1                 | 52,7                  | -3%        | 1                | 2                 |
| /skg-if/v1/venues?filter=cf.search.name                              | 38,4                 | 39,1                  | +2%        | 0                | 0                 |

Memoria a riposo

| Server | Indice completo | Solo PSO e POS | Differenza |
| ------ | --------------- | -------------- | ---------- |
| Index  | 0,97 GB         | 0,74 GB        | −0,23 GB   |
| Meta   | 4,16 GB         | 4,00 GB        | −0,16 GB   |

Memoria delle 5 query che consumano di più

| Endpoint                                                             | Indice completo | Solo PSO e POS |
| -------------------------------------------------------------------- | --------------- | -------------- |
| /skg-if/v1/persons?filter=cf.search.given_name,cf.search.family_name | 7,2 GB          | 7,3 GB         |
| /skg-if/v1/products?filter=cf.search.title, titolo completo          | 3,7 GB          | 3,9 GB         |
| /meta/v1/author/{id}                                                 | 1,9 GB          | 1,9 GB         |
| /skg-if/v1/products?filter=cf.search.title, una parola               | 1,8 GB          | 1,8 GB         |
| /index/v2/venue-citation-count/{id}                                  | 1,7 GB          | 1,7 GB         |

| Database | RAM di picco, completa | RAM di picco, solo PSO e POS | CPU media, completa | CPU media, solo PSO e POS |
| -------- | ---------------------- | ---------------------------- | ------------------- | ------------------------- |
| Index    | 30,0 GB                | 16,1 GB                      | 386%                | 386%                      |
| Meta     | 34,3 GB                | 26,1 GB                      | 238%                | 208%                      |

| Database | Build completa | Build solo PSO e POS | Tempo risparmiato | Dimensione completa | Dimensione solo PSO e POS | Spazio risparmiato |
| -------- | -------------- | -------------------- | ----------------- | ------------------- | ------------------------- | ------------------ |
| Index    | 8 h 27 min     | 6 h 57 min           | 1 h 29 min (18%)  | 141,0 GB            | 75,8 GB                   | 65,2 GB (46%)      |
| Meta     | 7 h 06 min     | 5 h 54 min           | 1 h 11 min (17%)  | 116,0 GB            | 64,5 GB                   | 51,5 GB (44%)      |
| Totale   | 15 h 32 min    | 12 h 52 min          | 2 h 41 min (17%)  | 257,0 GB            | 140,3 GB                  | 116,6 GB (45%)     |

Quindi dovremmo utilizzare l'indice di ridotto in produzione? Forse, sicuramente ci sarebbero più query SPARQL che rispondono lentamente se uno interroga l'indice su sparql.opencitations.net. Bisognerebbe anche ottimizzare le query di LDD.

Purtroppo questa ottimizzazione non si può sfruttare in fase di ingestione, perché il software di Meta fa delle query con predicato variabile per caricare nel grafo locale tutte le entità a partire da una determinata entità. Ho provato a riscrivere quelle query con delle UNION con predicati espliciti, ma sono 7 volte più lente.

#### Test 2

qEndpoint: [https://github.com/the-qa-company/qEndpoint](https://github.com/the-qa-company/qEndpoint)

qEndpoint è un triple store open source sviluppato da The QA Company, una startup francese fondata nel 2019 e guidata da tale Dennis Diefenbach, il cui prodotto di punta è QAnswer, una piattaforma di IA generativa e question-answering sovrana per aziende e istituzioni. qEndpoint è distribuito con licenza GPL-3.0. qEndpoint query SPARQL 1.1 attraverso RDF4J, mentre i dati stanno in un file HDT: un formato binario compresso, in sola lettura, che il server interroga senza decomprimerlo. Le eventuali modifiche finiscono in un piccolo archivio RDF4J separato, che il server riversa periodicamente nell'HDT. La ricerca testuale è affidata a un indice Lucene affiancato all'HDT. Tra gli utilizzatori ci sono il portale Kohesio della Commissione europea. L'ultima versione, la 2.5.4, è del dicembre 2025.

L'unico confronto pubblicato con QLever è degli stessi autori (WWW 2023, ripreso nel Semantic Web Journal nel 2024, [https://doi.org/10.3233/SW-243616](https://doi.org/10.3233/SW-243616)) e usa 10.000 query estratte dai log di Wikidata. qEndpoint richiede 10 GB di RAM contro 128 e un indice di 294 GB contro 823, ma impiega 50 ore per caricare Wikidata, contro 14,3. È più veloce di QLever nel 44% delle query, il che significa che QLever lo è nel restante 56%. Va inoltre in timeout su 808 query, l'8% del totale, mentre QLever su nessuna; gli autori attribuiscono i casi più lenti a problemi di ottimizzazione delle query. All'epoca qEndpoint non supportava MINUS, e QLever, nella versione del 2022, non riusciva a interpretare 4.174 query, escluse dal confronto. Soprattutto, QLever, Virtuoso e Blazegraph sono stati interrogati attraverso le loro demo pubbliche, mentre qEndpoint girava in locale: rete, carico e versioni dei sistemi erano diversi.

Per accelerare l'ingestione, riportano un metodo che chiamano **k-HDTCat**:

1. spezza il flusso di triple in tanti pezzi;
2. costruisce un HDT piccolo per ogni pezzo;
3. fonde gli HDT 20 alla volta (con k = 20) fino a ottenerne uno solo.

Con questo metodo riportano di aver ingerito le 19,2 miliardi di triple di Wikidata a febbraio 2024 in 52 h vs 14,3 h di QLever.

| Database | QLever completo | QLever ridotto | qEndpoint   |
| -------- | --------------- | -------------- | ----------- |
| Meta     | 7 h 6 min       | 5 h 54 min     | 21 h 52 min |
| Index    | 8 h 27 min      | 6 h 57 min     | in corso    |

### Time-Agnostic-Library

![Pasted image 20261127223611.png](../../../assets/notes/attachments/pasted-image-20261127223611.png)

Vedrò compirsi il miracolo.

Su BEAR-B-instant le versioni passano da 1.299 a 21.046, cioè 16 volte tanto rispetto a hourly, ma i tempi quasi non ne risentono: le query su una singola versione rallentano di 1,2 volte (da 273 a 328 ms di media) e quelle su tutte le versioni di 1,4 volte (da 487 a 676 ms). Solo le query di delta peggiorano di 9 volte (da 0,7 a 6,4 secondi), ma il 79% di quel tempo è colpa di un singolo pattern (?s dbp:wikiPageUsesTemplate ?o).

Quindi cosa manca?

Dato che sono un cretino devo rilanciare il benchmark su instant perché ho separato il benchmark che misura i tempi da quello che misura la memoria. Questo eccesso di pignoleria poteva anche essere accettabile per i benchmark che durano tre giorni, ma potevo risparmiarmelo per quello da 20. In ogni caso la scadenza è il 15 gennaio. Potrei addirittura valutare di infilarci BEAR C.

### oc_ds_converter

Ho trovato e corretto un bug (causato da me medesmo) che si verificava in presenza di DOI con pattern di errori tipici, tipo il punto finale, per cui dopo aver tentato la riparazione e verificato che il DOI riparato esisteva, veniva messo nel CSV il DOI corrotto, e se lo stesso DOI compariva altre volte, lo stesso tentativo di riparazione veniva rifatto e lo stesso DOI corrotto veniva messo di nuovo nel CSV.

Me ne sono appunto accorto perché nonostante mi aspettassi zero duplicati nei CSV risultanti c'erano comunque dei duplicati.

## Domande

* Siamo d'accordo che `/skg-if/v1/organisations?filter=cf.search.name:Impact Journals, Llc` non sia una query valida perché il nome che si sta cercando contiene una virgola, che viene già usata da SGK-IF per separare le query? Questa cosa è scritta nella documentazione? Oppure è talmente ovvia che non c'è bisogno di scriverlo?
* Gli studenti hanno chiesto a gran voce almeno un laboratorio extra.

## Memo

GRAPHIA

* Bisogna aggiungere un convenience filter per i prodotto per venue. L'input è l'id, che sia local.

META

* Disambiguare gli editori. Inserirla nel processo di patch. Completare il merge.
* Prossimo dump. Eliminare citazioni duplicate.

RAMOSE

* Confronto performance
* Aggiungere connextion
* Chiarire di non usare LIMIT con @@page
* Gestire la memoria a livello di API
* Rimuovere le ridondanze in oc_api
* Consentire a Ramose di essere controllato tramite variabili d'ambiente

TAL

* Aggiungere skolemizzazione

Vizioso

* [https://en.wikipedia.org/wiki/Compilers:\_Principles,\_Techniques,\_and_Tools](https://en.wikipedia.org/wiki/Compilers:_Principles,_Techniques,_and_Tools)
* [https://en.wikipedia.org/wiki/GNU_Bison](https://en.wikipedia.org/wiki/GNU_Bison)
* [https://en.wikipedia.org/wiki/Yacc](https://en.wikipedia.org/wiki/Yacc)

HERITRACE

* anni: essere meno stretto sugli anni. Problema ISO per 999. 0999?
* Timer massimo. Timer configurabile. Messaggio in caso si stia per toccare il timer massimo.
* Riflettere su @lang. SKOS come use case. skos:prefLabel, skos:altLabel
* Possibilità di specificare l’URI a mano in fase di creazione
* description con l'entità e stata modificata. Tipo commit
* display name è References Cited by VA bene
* Avvertire l'utente del disastro imminente nel caso in cui provi a cancellare un volume
* Separare presentazione e modello nello SHACL

Meta

* Usare il triplestore di provenance per fare 303 in caso di entità mergiate o mostrare la provenance in caso di cancellazione e basta.

oc_ocdm

* Automatizzare mark_as_restored di default. è possibile disabilitare e fare a mano mark_as_restored.
* [https://opencitations.net/meta/api/v1/metadata/doi:10.1093/acprof:oso/9780199977628.001.0001](https://opencitations.net/meta/api/v1/metadata/doi:10.1093/acprof:oso/9780199977628.001.0001)
* DELETE con variabile
* Modificare Meta sulla base della tabella di Elia
* embodiment multipli devono essere purgati a monte
* Modificare documentazione API aggiungendo omid
* aggiungere Relation sovraclasse di Citazione e Menzione

Crowdsourcing

* Quando dobbiamo ingerire Crossref stoppo manualmente OJS. Si mette una nota nel repository per dire le cose. Ogni mese.
* Aggiornamenti al dump incrementali. Si usa un nuovo prefisso e si aggiungono dati solo a quel CSV.
* Bisogna usare il DOI di Zenodo come primary source. Un unico DOI per batch process.
* Bisogna fare l’aggiornamento sulla copia e poi bisogna automatizzare lo switch
* Documentare come mettere su il repo di crowdsourcing, ad esempio la gestione dei secreti

Citazioni

* Fare diff DataCite per togliere le citazioni che non sono più citazioni. è da fare in post. Snapshot 2 di provenance. Fare lo snapshot 3 con la creazione con il derived from al nuovo dump. La lineage viene data dallo specialization of. Colleghi sia al 2 che al dump.
* Repo cerotti. meta/index/sorgenti

OC di converter

* Riguardare perché viene fuori una seconda tabella object per DataCite.
