# Collect · Cursa de recol·lecció

**[Juga a Collect](https://collect-production-ad12c399.up.railway.app/)**

Joc web de recol·lecció per a **2–4 jugadors**, amb quatre escenaris 3D, personatges personalitzables i una càmera que segueix el jugador. Cada sala vota l’escenari i comparteix el mapa, els objectes, les posicions dels jugadors i el marcador.

## Com jugar

1. Obre el joc i inicia sessió o escriu el teu nom per jugar com a convidat.
2. Prem **Crea una sala** i comparteix el codi que apareix a la part superior.
3. Els altres jugadors han d’obrir el joc, introduir el codi i prémer **Entra**.
4. Quan sigueu entre 2 i 4, l’amfitrió prem **Vota el mapa**. Teniu 15 segons per votar. La partida comença quan tothom ha votat o s’esgota el temps. Mou-te amb **WASD** o les **fletxes** i prem **E** a prop d’un objecte. En pantalles tàctils hi ha fletxes i un botó **Recull**.
5. Cada ronda dura com a màxim **20 segons**. El comptador es torna rosa quan en queden 5. Si s’esgota el temps, la ronda acaba sense punts i la següent comença automàticament.
6. La cistella demana **4 tipus** d’objectes a les rondes 1–3, **5 tipus** a les rondes 4–6 i **6 tipus** a partir de la ronda 7. Pots tornar els objectes d’un en un o portar-ne diversos alhora. Segueix la fletxa fins al lloc de retorn indicat i prem **E** o **Guarda** dins de l’anell verd. Cada acció guarda només l’objecte corresponent. Qui guardi primer tots els objectes demanats guanya **5 punts**. Qui arribi primer a **50 punts** guanya la partida.

Al centre de cada mapa hi ha sis llocs de retorn fixos. A la granja cada producte té la seva caixa, a la biblioteca cada llibre va a la prestatgeria del seu color i a la fleca cada postre té el seu taulell. A la Lluna porta cada mostra a la plataforma del centre amb el símbol corresponent. A la vinyeta, la fletxa groga indica què portes i la marca verda indica què ja has guardat.

## Idiomes

El menú principal té un selector d’idioma (🌐) amb **Català**, **Español** i **English**. La tria es desa al navegador i tradueix tot el joc: menús, botons, mapes, objectes, avisos i missatges del servidor. Si no hi ha cap preferència desada, s’usa l’idioma del navegador; si no és cap dels tres, es mostra en català.

## Monedes

Al menú principal, entra a **Botiga** per veure els cosmètics amb el teu personatge. Selecciona l’article, prem **Compra** i després **Equipa**. També pots canviar-lo al vestidor. Tots els models, accessoris i vestits originals continuen sent gratuïts.

| Categoria | Articles | Monedes |
| --- | --- | --- |
| Aures | Menta, corall, blau cel o violeta | 10 cadascuna |
| Aures | Fulles o estrelles | 25 / 30 |
| Roba | Samarreta marinera, de cor o de llamp | 15 / 20 / 20 |
| Roba | Disfressa de plàtan | 40 |
| Accessoris | Barret de granota, ales de papallona o d’àngel | 25 / 45 / 50 |

Les compres es desen al moneder de cada compte (`owned` a Firestore). Com a convidat, els articles i les monedes només duren la sessió de la pestanya.

Al final de cada partida, el primer lloc rep **20 monedes**, el segon **15**, el tercer **10** i el quart **5**. Els empats comparteixen posició i premi. En solitari, completar la partida dona 20 monedes. El podi mostra el premi i el menú principal mostra el saldo.

Inicia sessió abans d’entrar a la sala per acumular monedes al teu compte de Firebase des de qualsevol dispositiu. Els convidats tenen un moneder temporal per pestanya. Els premis del convidat es mantenen separats dels del compte.

## Votació i mapes

Pots canviar el vot mentre la votació estigui oberta. Guanya el mapa més votat. En cas d’empat es tria a l’atzar entre els empatats. Si ningú vota, entren tots tres al sorteig. El mapa es manté fins al final de la partida i es torna a votar a la revenja.

- **Granja** — recull productes de l’hort i gira-sols.
- **Biblioteca** — busca llibres dels colors indicats entre prestatgeries i taules de lectura.
- **Fleca** — busca dònuts, pastissos, galetes, magdalenes, flams i macarons entre forns i taulells.
- **Lluna** — recull estels daurats, blaus i roses, maragdes, ametistes i robins entre cràters i vehicles lunars.

Cada jugador porta la seva cistella i pot recollir el mateix tipus d’objecte que els altres. Entre rondes, les cistelles es buiden i el mapa rep un nou conjunt d’objectes.

## Personalització

Les mascotes tenen formes angulars d’estil low-poly. També hi ha **colom** (25 monedes), **ànec** (30), **gallina** (25) i **ovella** (35), amb colors, siluetes i animacions pròpies.

La botiga inclou la secció **Mascotes**: aranya (20 monedes), gatet (25), gosset (25), ratolí (20), ocell (30), núvol amb ulls (40) i mini os (35). Compra’n una i prem **Equipa**. Són petits companys animats que segueixen el teu recorregut durant la partida i que els altres jugadors també poden veure. Al vestidor pots canviar de mascota o seleccionar **Sense mascota**. L’ocell i el núvol floten; les altres caminen.

Al menú principal, prem **Personalitza el personatge**. Pots escollir Gat, Gos, Tortuga, Hàmster, Home, Dona o Unisex. Tria la roba i afegeix-hi un accessori. En els tres models humans, la roda de color modifica els cabells. Arrossega el selector per la roda de color i ajusta la lluminositat amb el lliscador. Gira el model amb les fletxes i prem **Desa els canvis**. La selecció queda desada al navegador i es comparteix en entrar a la sala. El mocador identifica el color de cada jugador.

## Mode de prova

Prem **Prova en solitari** i selecciona un mapa sense límit de temps per començar una partida privada. Pots escriure el teu nom o deixar el camp buit. El mapa, els controls i les regles de puntuació són els mateixos que al multijugador.

## Comptes amb Firebase Authentication

El joc fa servir la configuració web de **collect-18bac**. Activa [Authentication → Sign-in method → Email/Password](https://console.firebase.google.com/project/collect-18bac/authentication/providers) i desa els canvis. Aquesta configuració identifica l’aplicació web. El moneder de Firestore necessita també la credencial del servidor.

Per fer servir un altre projecte, defineix conjuntament les tres primeres variables al servidor i torna a desplegar.

| Variable | Valor de firebaseConfig |
| --- | --- |
| FIREBASE_API_KEY | apiKey |
| FIREBASE_PROJECT_ID | projectId |
| FIREBASE_APP_ID | appId |
| FIREBASE_AUTH_DOMAIN | authDomain (opcional) |

Quan hi ha configuració, al menú apareixen **Inicia sessió** i **Crea un compte**. Firebase desa la sessió al navegador. El servidor consulta el perfil en entrar a una sala i només mostra el nom de jugador. Per jugar com a convidat, escriu un nom directament al menú. Els personatges continuen desats al navegador.

## Servidor i proves

### Monedes a Cloud Firestore

1. A [Firestore Database](https://console.firebase.google.com/project/collect-18bac/firestore), crea la base `(default)` en mode natiu, ubicació Madrid (`europe-southwest1`) i mode de producció. Mantén les escriptures del navegador bloquejades.
2. Configura un compte de servei del projecte amb permisos de lectura i escriptura de dades de Firestore. A Railway, desa el contingut JSON complet com a variable privada `FIREBASE_SERVICE_ACCOUNT_JSON` del servei de Collect. El fitxer privat no ha de formar part del repositori.
3. Desplega amb Node.js 24, `npm install` i `npm start`. Comprova que els registres indiquin **Moneders de Collect · Firestore**.

Comprova el [sistema de moneders actiu](https://collect-production-ad12c399.up.railway.app/wallet-status). Amb Firestore actiu, en iniciar sessió o tornar a obrir el menú amb el compte connectat, la primera consulta del saldo crea `wallets/{uid}` amb `coins: 0` si encara no existeix. Els convidats tenen una col·lecció separada, `guestWallets`. Cada partida genera un comprovant a `matchRewards` en la mateixa transacció que actualitza els saldos.

Sense la variable privada es conserva el funcionament anterior amb SQLite. En activar Firestore, el servidor importa els premis de `collect.sqlite` si el fitxer encara és accessible a `RAILWAY_VOLUME_MOUNT_PATH` o `./data`. Conserva el volum anterior durant la migració i comprova els saldos. Els desplegaments posteriors amb Firestore no necessiten el volum.

- El servidor conserva les sales en memòria mentre el procés està engegat.
- Executa `npm test` per verificar les regles de partida.

## Tipografia

Pixel Digivolve i Pixel Digivolve Italic, de Neale Davidson (Pixel Sagas), incrustades al web. La llicència permet l’ús personal no comercial. Per a ús comercial cal adquirir la llicència a [Pixel Sagas](https://www.pixelsagas.com/).

## So

La música comença amb la primera interacció. Prem l’altaveu al costat de l’idioma per canviar el volum de la música (10 %) i dels efectes (45 %). El valor zero silencia cada canal. Les preferències es desen al navegador i l’àudio es pausa quan la pestanya queda oculta.

La banda sonora és una adaptació sintetitzada de la primera secció del *Minuet en sol major*, BWV Anh. 114, de Christian Petzold. Font de domini públic: quadern d’Anna Magdalena Bach de 1725, [Bach-Gesellschaft, volum 43.2, 1894](https://imslp.org/wiki/Notebooks_for_Anna_Magdalena_Bach_(Bach,_Johann_Sebastian)). El joc genera el so amb Web Audio sense fer servir enregistraments externs.
