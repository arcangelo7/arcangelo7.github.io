---
title: index
editUrl: false
---

## La Novitade

### Meta

Il fix di Mr Hahyeong Lee ha portato 2.05 milioni di citazioni nuove.

#### Crossref

| Metrica                | Valore                                              |
| ---------------------- | --------------------------------------------------- |
| File elaborati         | 1                                                   |
| Durata totale          | 2 g 13 h 10 min                                     |
| Record elaborati       | 6,34 milioni                                        |
| Nuove entità           | 56,7 milioni (circa 8,9 per record)                 |
| Throughput             | 28,8 record/s (circa 104.000/h, 2,5 milioni/giorno) |
| Picco di memoria (RSS) | 103,4 GB                                            |

Ho individuato una serie di bug che mi hanno costretto a rilanciare l'ingestione e a pianificare la futura correzione degli errori che hanno causato in passato.

1. Quando una riga aveva sia il volume che la issue veniva eseguita una query soltanto per la coppia volume più issue. La query ritornava qualcosa solo se la issue esisteva già. Quando la issue era nuova il volume esistente non veniva caricato e quindi ne veniva creato uno duplicato.
2. La regola per cui in presenza di più match veniva comunque selezionato uno dei match anziché creare un nuovo duplicato veniva rispettata da tutte le entità meno che dalle venue per le quali continuavano a essere creati i duplicati.
3. Il curator processa l'intero CSV in memoria dopodiché il creator funziona in batch da 100.000 righe, ma ogni batch legge lo stato prima dell'ingestione. Di conseguenza, entità create in batch precedenti apparivano come nuove e per esse veniva generato uno snapshot identico al precedente.

### Documentazione SKG-IF su RAMOSE

![Pasted image 20261204195942.png](../../../assets/notes/attachments/pasted-image-20261204195942.png)

![Pasted image 20261204204311.png](../../../assets/notes/attachments/pasted-image-20261204204311.png)

![Pasted image 20261204203928.png](../../../assets/notes/attachments/pasted-image-20261204203928.png)

![Pasted image 20261204204221.png](../../../assets/notes/attachments/pasted-image-20261204204221.png)

![Pasted image 20261204204358.png](../../../assets/notes/attachments/pasted-image-20261204204358.png)

![Pasted image 20261204204500.png](../../../assets/notes/attachments/pasted-image-20261204204500.png)

### QLevermore

#### qEndpoint

QLever ha completato i quattro passaggi del benchmark in 4 ore e 50 minuti. A qEndpoint ne servono già più di 18 solo per la fase preliminare in cui vado a verificare che le risposte a tutte le chiamate abbiano il contenuto atteso.

| Misura                                           | QLever       | qEndpoint   |
| ------------------------------------------------ | ------------ | ----------- |
| Costruzione indice Index                         | 8 h 27 min   | 43 h 56 min |
| Costruzione indice Meta                          | 7 h 6 min    | 21 h 53 min |
| Disco Index                                      | 141 GB       | 125 GB      |
| Disco Meta                                       | 116 GB       | 139 GB      |
| Cattura risposte (2326 chiamate, 4 in parallelo) | circa 30 min | interrotta  |
| Query in timeout durante la cattura              | 0            | 923         |

Direi che siamo a posto così

#### MillenniumDB

Interessante perché in un confronto indipendente ([studio di Patel-Schneider](https://www.wikidata.org/wiki/Wikidata:Scaling_Wikidata/Benchmarking/Existing_Benchmarks)) ha battuto QLever su qualcosa, ovvero le query semplici, che sono gran parte delle chiamate di oc_api. Implementa inoltre quasi tutto SPARQL 1.1

![Pasted image 20261207170250.png](../../../assets/notes/attachments/pasted-image-20261207170250.png)

| Misura                         | QLever     | qEndpoint              | MillenniumDB                    |
| ------------------------------ | ---------- | ---------------------- | ------------------------------- |
| Costruzione Index              | 8 h 27 min | 43 h 56 min            | 14 h 35 min                     |
| Costruzione Meta               | 7 h 6 min  | 21 h 53 min            | 9 h 4 min                       |
| Disco Index                    | 141 GB     | 125 GB                 | 362 GB                          |
| Disco Meta                     | 116 GB     | 139 GB                 | 330 GB                          |
| Benchmark completo senza cache | 4 h 50 min | non avviato            | interrotto, stima di circa 45 h |
| Query in timeout               | 0          | 923 durante la cattura | 123 nelle prime 592 chiamate    |
| Anche qui, niente da fare.     |

#### .rete

Rete è un formato di file e insieme il programma che lo interroga. L'intero grafo RDF sta in un solo file .rete immutabile che contiene già tutti gli indici. Non c'è un server database che tiene i dati e li aggiorna: c'è un file e chi vuole interrogarlo ne legge solo i pezzi che servono.

| Misura                         | QLever     | qEndpoint   | MillenniumDB                 | rete        |
| ------------------------------ | ---------- | ----------- | ---------------------------- | ----------- |
| Costruzione Index              | 8 h 27 min | 43 h 56 min | 14 h 35 min                  | 10 h 9 min  |
| Costruzione Meta               | 7 h 6 min  | 21 h 53 min | 9 h 4 min                    | 9 h 17 min  |
| Disco Index                    | 141 GB     | 125 GB      | 362 GB                       | 61 GB       |
| Disco Meta                     | 116 GB     | 139 GB      | 330 GB                       | 51 GB       |
| Benchmark completo senza cache | 4 h 52 min | non avviato | interrotto                   | 41 h 56 min |
| Query in timeout               | 0          | 923         | 123 nelle prime 592 chiamate | 228         |

I file occupano meno della metà dello spazio e le chiamate puntuali, se arrivano una alla volta, rispondono più in fretta che con QLever. Ma le ricerche testuali e le aggregazioni superano spesso il limite di 60 secondi di ramose e il benchmark completo ha richiesto 41 ore e 56 minuti contro le 4 ore e 52 minuti di QLever.

#### Fluree

[https://fluree.github.io/db/](https://fluree.github.io/db/)

Si presenta come "A semantic graph database with time travel, branching, and verifiable data. Fluree DB is a single binary that stores your data as an RDF knowledge graph, queryable with SPARQL, JSON-LD Query, Cypher, or GraphQL, with every commit immutably recorded so you can travel back to any prior state. It supports git-style branching and merging, signed and policy-gated transactions, SHACL validation, OWL/RDFS reasoning, and full-text and vector search."

[https://fluree.github.io/db/reference/license-faq.html?highlight=license#contributing-and-commercial-licensing](https://fluree.github.io/db/reference/license-faq.html?highlight=license#contributing-and-commercial-licensing)

BUSL!

"You may use Fluree DB in production, for free, for almost anything. The one thing you may not do without a commercial license is offer Fluree itself to others as a hosted or managed database, which the license calls a *Database Service*."

## Domande

* Mi sono accorto di un'incoerenza in SKG-IF per Ramose. Mentre i convenience filters vengono cercati in maniera case insensitive, gli attribute filters vengono cercati in maniera case sensitive. Il motivo è che questi ultimi sono specificati direttamente tramite query SPARQL all'interno del file YAML. SPARQL permette di fare query casing sensitive, ad esempio `?agent foaf:familyName ?fn . FILTER(LCASE(STR(?fn)) = LCASE("{{value}}"))`. Il problema è che questa query va in Time Out. Come si fa?

## Memo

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
