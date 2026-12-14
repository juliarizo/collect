// Textos de la interfície en català, castellà i anglès.
// El català és la llengua de referència: qualsevol clau que falti en un altre
// idioma es mostra en català.
const catalan = {
  'app.title': 'Collect · Cursa de recol·lecció',
  'app.mapLabel': 'Mapa 3D de Collect',

  'language.change': 'Canvia l’idioma',
  'language.label': 'Idioma',

  'account.login': 'Inicia sessió',
  'account.register': 'Crea un compte',
  'account.logout': 'Tanca la sessió',
  'account.active': 'Compte actiu',
  'account.avatar': 'Personalitza el personatge',
  'account.preview': 'Previsualització 3D',
  'account.turnLeft': 'Gira a l’esquerra',
  'account.turnRight': 'Gira a la dreta',

  'room.copy': 'Copia l’enllaç de la sala',
  'room.soloBadge': 'MODE DE PROVA',
  'room.leave': 'Surt',

  'home.tagline': 'Cursa de recol·lecció',
  'home.pitch1': 'Recull cada objecte i porta’l al seu lloc.',
  'home.pitch2': 'La primera persona a 50 punts guanya!',
  'home.name': 'El teu nom',
  'home.namePlaceholder': 'P. ex. Júlia',
  'home.create': 'Crea una sala · 2–4',
  'home.code': 'Codi de sala',
  'home.join': 'Entra',
  'home.solo': 'Prova en solitari',
  'home.android': 'Descarrega per a Android',
  'home.windows': 'Descarrega per a Windows',

  'wallet.coins': '{n} monedes',
  'wallet.unavailable': 'Saldo no disponible',
  'wallet.guestTitle': 'Saldo de convidat d’aquesta pestanya',
  'wallet.accountTitle': 'Saldo del teu compte',

  'lobby.eyebrow': 'MULTIJUGADOR',
  'lobby.title1': 'Sala',
  'lobby.title2': 'd’espera',
  'lobby.share': 'Comparteix el codi amb les persones que vulguin jugar.',
  'lobby.players': 'Jugadors',
  'lobby.start': 'Vota el mapa',
  'lobby.needTwo': 'Calen almenys dos jugadors.',
  'lobby.hostWillVote': 'L’amfitrió obrirà la votació.',
  'lobby.host': 'Amfitrió',
  'lobby.you': '{name} (tu)',

  'vote.title': 'Vota el mapa',
  'vote.soloTitle': 'Tria el mapa',
  'vote.playHere': 'Juga aquí ▶',
  'vote.one': '{n} vot',
  'vote.many': '{n} vots',
  'vote.status': '{voted} de {total} han votat',
  'vote.soloStatus': 'Mode de prova',
  'vote.help': 'Pots canviar el vot fins que tothom voti o s’acabi el temps. En cas d’empat, es farà un sorteig.',
  'vote.soloHelp': 'Selecciona un escenari per començar.',
  'vote.maps': 'Mapes disponibles',

  'hud.label': 'Partida',
  'hud.basket': 'La teva cistella',
  'hud.score': 'Marcador',
  'hud.goal': 'Fins a 50',
  'hud.round': 'Ronda {round} · {done}/{total} guardats',
  'hud.inBasket': 'a la cistella',
  'hud.deliveredAria': '{item} guardat',
  'hud.points': '{n} pts',
  'hud.or': 'o',
  'hud.move': 'Mou-te',
  'hud.collect': 'Recull',
  'hud.deliver': 'Guarda',
  'hud.touch': 'Controls tàctils',
  'hud.up': 'Amunt',
  'hud.down': 'Avall',
  'hud.left': 'Esquerra',
  'hud.right': 'Dreta',
  'hud.pickupTouch': '{item} a l’abast',
  'hud.pickupKeyboard': '{item} · Recull amb E',
  'hud.deliverTouch': 'Guarda · {item}',
  'hud.deliverKeyboard': 'E · Guarda · {item}',
  'hud.direction': '{arrow} {station} · {item} · {distance} m',
  'hud.timeLeft': 'Temps restant de la ronda',

  'result.roundLabel': 'FINAL DE LA RONDA',
  'result.winner': 'Guanya {name}!',
  'result.points': '+5 punts · La ronda següent començarà de seguida.',
  'result.timeout': 'Temps esgotat!',
  'result.noPoints': 'Ronda sense punts. La següent començarà de seguida.',

  'final.label': 'FINAL DE LA PARTIDA',
  'final.replay': 'Torna a jugar',
  'final.podium': 'Classificació final',
  'final.rank1': '1r',
  'final.rank2': '2n',
  'final.rank3': '3r',
  'final.rank4': '4t',
  'final.coins': '{n} monedes guanyades',

  'auth.nickname': 'Nom de jugador',
  'auth.nicknamePlaceholder': 'El nom que veuran els altres',
  'auth.email': 'Correu electrònic',
  'auth.password': 'Contrasenya',
  'auth.passwordMin': 'Mínim 6 caràcters',
  'auth.close': 'Tanca',
  'auth.errorEmail': 'Revisa el correu electrònic.',
  'auth.errorEmailUsed': 'Aquest correu ja té un compte. Prova d’iniciar sessió.',
  'auth.errorWeak': 'Tria una contrasenya més llarga.',
  'auth.errorRequirements': 'La contrasenya ha de complir els requisits del projecte.',
  'auth.errorTooMany': 'Massa intents. Torna-ho a provar més tard.',
  'auth.errorNetwork': 'Revisa la connexió i torna-ho a provar.',
  'auth.errorNotAllowed': 'Cal activar el registre amb correu i contrasenya a Firebase.',
  'auth.errorCredentials': 'El correu o la contrasenya són incorrectes.',
  'auth.errorGeneric': 'No s’ha pogut accedir al compte. Torna-ho a provar.',
  'auth.nameRequired': 'Escriu el nom de jugador.',
  'auth.switchToLogin': 'Ja tinc un compte',
  'auth.created': 'Compte creat. Escriu el nom de jugador al menú perquè no s’ha pogut desar.',

  'wardrobe.title': 'El teu personatge',
  'wardrobe.models': 'Models',
  'wardrobe.accessories': 'Accessoris',
  'wardrobe.outfits': 'Roba',
  'wardrobe.furColor': 'Color del personatge',
  'wardrobe.hairColor': 'Color dels cabells',
  'wardrobe.brightness': 'Lluminositat',
  'wardrobe.wheel': 'Roda de color. Fes servir les fletxes per moure el selector.',
  'wardrobe.cancel': 'Cancel·la',
  'wardrobe.save': 'Desa els canvis',
  'wardrobe.onlyTab': 'El personatge només es conservarà en aquesta pestanya.',

  'notice.expired': 'La sala ha caducat. Pots crear-ne una de nova.',
  'notice.connection': 'S’ha perdut la connexió. Intentant reconnectar…',
  'notice.codeLength': 'Escriu el codi de cinc caràcters.',
  'notice.copied': 'Enllaç de la sala copiat.',
  'notice.shareCode': 'Comparteix el codi de sala {code}.',
  'notice.firebase': 'No s’ha pogut carregar Firebase. Pots jugar com a convidat.',

  'scene.you': 'TU',
  'default.name': 'Granger',

  'error.notFound': 'Pàgina inexistent.',
  'error.format': 'Format incorrecte.',
  'error.badMessage': 'Missatge incorrecte.',
  'error.name': 'Escriu el teu nom.',
  'error.serverFull': 'El servidor és ple. Torna-ho a provar.',
  'error.roomNotFound': 'No hem trobat aquesta sala.',
  'error.mode': 'Tria si vols crear una sala o entrar-hi.',
  'error.accountInRoom': 'Aquest compte ja és a la sala.',
  'error.roomFull': 'La sala és plena.',
  'error.started': 'La partida ja ha començat.',
  'error.expired': 'La teva plaça a la sala ha caducat.',
  'error.start': 'Calen dos jugadors i que l’amfitrió iniciï la partida.',
  'error.vote': 'El vot no és vàlid o la votació ha acabat.',
  'error.walletSave': 'No s’han pogut desar les monedes. Torna a prémer Guarda.',
  'error.unknown': 'Acció desconeguda.',
  'error.refresh': 'Actualitza la pàgina per obrir el moneder.',
  'error.balance': 'No s’ha pogut consultar el saldo.',
  'error.walletConnecting': 'Connectant amb el moneder. Torna-ho a provar en uns segons.',
  'error.walletUnavailable': 'Moneder no disponible ({reason}).',
  'error.session': 'La sessió no és vàlida. Torna a iniciar sessió.',
  'error.firebase': 'No s’ha pogut contactar amb Firebase. Torna-ho a provar.',

  'character.cat': 'Gat',
  'character.dog': 'Gos',
  'character.turtle': 'Tortuga',
  'character.hamster': 'Hàmster',
  'character.man': 'Home',
  'character.woman': 'Dona',
  'character.unisex': 'Unisex',

  'accessory.none': 'Cap',
  'accessory.straw': 'Barret de palla',
  'accessory.cap': 'Gorra',
  'accessory.helmet': 'Casc de construcció',
  'accessory.glasses': 'Ulleres amb bigoti',

  'outfit.farmer': 'Roba de granger',
  'outfit.flowers': 'Vestit amb flors',
  'outfit.overalls': 'Camisa groga amb granota blava',
  'outfit.smile': 'Samarreta amb cara',

  'item.carrot': 'Pastanaga',
  'item.corn': 'Panotxa',
  'item.apple': 'Poma',
  'item.pumpkin': 'Carabassa',
  'item.berry': 'Maduixa',
  'item.flower': 'Gira-sol',
  'item.red': 'Vermell',
  'item.blue': 'Blau',
  'item.green': 'Verd',
  'item.yellow': 'Groc',
  'item.purple': 'Lila',
  'item.pink': 'Rosa',
  'item.donut': 'Dònut',
  'item.cake': 'Pastís',
  'item.cookie': 'Galeta',
  'item.cupcake': 'Magdalena',
  'item.flan': 'Flam',
  'item.macaron': 'Macaró',
  'item.goldStar': 'Estel daurat',
  'item.iceStar': 'Estel blau',
  'item.roseStar': 'Estel rosa',
  'item.emerald': 'Maragda',
  'item.amethyst': 'Ametista',
  'item.ruby': 'Robí',

  'map.farm.name': 'Granja',
  'map.farm.goal': 'Collita',
  'map.farm.station': 'Caixa de collita',
  'map.library.name': 'Biblioteca',
  'map.library.goal': 'Llibres de colors',
  'map.library.station': 'Prestatgeria',
  'map.bakery.name': 'Fleca',
  'map.bakery.goal': 'Postres',
  'map.bakery.station': 'Taulell de comandes',
  'map.moon.name': 'Lluna',
  'map.moon.goal': 'Estrelles i minerals',
  'map.moon.station': 'Plataforma lunar',
};

const spanish = {
  'app.title': 'Collect · Carrera de recolección',
  'app.mapLabel': 'Mapa 3D de Collect',

  'language.change': 'Cambia el idioma',
  'language.label': 'Idioma',

  'account.login': 'Inicia sesión',
  'account.register': 'Crea una cuenta',
  'account.logout': 'Cierra la sesión',
  'account.active': 'Cuenta activa',
  'account.avatar': 'Personaliza el personaje',
  'account.preview': 'Vista previa 3D',
  'account.turnLeft': 'Gira a la izquierda',
  'account.turnRight': 'Gira a la derecha',

  'room.copy': 'Copia el enlace de la sala',
  'room.soloBadge': 'MODO DE PRUEBA',
  'room.leave': 'Sal',

  'home.tagline': 'Carrera de recolección',
  'home.pitch1': 'Recoge cada objeto y llévalo a su sitio.',
  'home.pitch2': '¡La primera persona en llegar a 50 puntos gana!',
  'home.name': 'Tu nombre',
  'home.namePlaceholder': 'P. ej. Júlia',
  'home.create': 'Crea una sala · 2–4',
  'home.code': 'Código de sala',
  'home.join': 'Entrar',
  'home.solo': 'Juega en solitario',
  'home.android': 'Descargar para Android',
  'home.windows': 'Descargar para Windows',

  'wallet.coins': '{n} monedas',
  'wallet.unavailable': 'Saldo no disponible',
  'wallet.guestTitle': 'Saldo de invitado de esta pestaña',
  'wallet.accountTitle': 'Saldo de tu cuenta',

  'lobby.eyebrow': 'MULTIJUGADOR',
  'lobby.title1': 'Sala',
  'lobby.title2': 'de espera',
  'lobby.share': 'Comparte el código con quienes quieran jugar.',
  'lobby.players': 'Jugadores',
  'lobby.start': 'Vota el mapa',
  'lobby.needTwo': 'Se necesitan al menos dos jugadores.',
  'lobby.hostWillVote': 'El anfitrión abrirá la votación.',
  'lobby.host': 'Anfitrión',
  'lobby.you': '{name} (tú)',

  'vote.title': 'Vota el mapa',
  'vote.soloTitle': 'Elige el mapa',
  'vote.playHere': 'Juega aquí ▶',
  'vote.one': '{n} voto',
  'vote.many': '{n} votos',
  'vote.status': '{voted} de {total} han votado',
  'vote.soloStatus': 'Modo de prueba',
  'vote.help': 'Puedes cambiar tu voto hasta que todos voten o se acabe el tiempo. En caso de empate, se hará un sorteo.',
  'vote.soloHelp': 'Selecciona un escenario para empezar.',
  'vote.maps': 'Mapas disponibles',

  'hud.label': 'Partida',
  'hud.basket': 'Tu cesta',
  'hud.score': 'Marcador',
  'hud.goal': 'Hasta 50',
  'hud.round': 'Ronda {round} · {done}/{total} guardados',
  'hud.inBasket': 'en la cesta',
  'hud.deliveredAria': '{item} guardado',
  'hud.points': '{n} pts',
  'hud.or': 'o',
  'hud.move': 'Muévete',
  'hud.collect': 'Recoge',
  'hud.deliver': 'Guarda',
  'hud.touch': 'Controles táctiles',
  'hud.up': 'Arriba',
  'hud.down': 'Abajo',
  'hud.left': 'Izquierda',
  'hud.right': 'Derecha',
  'hud.pickupTouch': '{item} al alcance',
  'hud.pickupKeyboard': '{item} · Recoge con E',
  'hud.deliverTouch': 'Guarda · {item}',
  'hud.deliverKeyboard': 'E · Guarda · {item}',
  'hud.direction': '{arrow} {station} · {item} · {distance} m',
  'hud.timeLeft': 'Tiempo restante de la ronda',

  'result.roundLabel': 'FINAL DE LA RONDA',
  'result.winner': '¡Gana {name}!',
  'result.points': '+5 puntos · La siguiente ronda empezará enseguida.',
  'result.timeout': '¡Tiempo agotado!',
  'result.noPoints': 'Ronda sin puntos. La siguiente empezará enseguida.',

  'final.label': 'FINAL DE LA PARTIDA',
  'final.replay': 'Volver a jugar',
  'final.podium': 'Clasificación final',
  'final.rank1': '1.º',
  'final.rank2': '2.º',
  'final.rank3': '3.º',
  'final.rank4': '4.º',
  'final.coins': '{n} monedas ganadas',

  'auth.nickname': 'Nombre de jugador',
  'auth.nicknamePlaceholder': 'El nombre que verán los demás',
  'auth.email': 'Correo electrónico',
  'auth.password': 'Contraseña',
  'auth.passwordMin': 'Mínimo 6 caracteres',
  'auth.close': 'Cierra',
  'auth.errorEmail': 'Revisa el correo electrónico.',
  'auth.errorEmailUsed': 'Este correo ya tiene una cuenta. Prueba a iniciar sesión.',
  'auth.errorWeak': 'Elige una contraseña más larga.',
  'auth.errorRequirements': 'La contraseña debe cumplir los requisitos del proyecto.',
  'auth.errorTooMany': 'Demasiados intentos. Vuelve a intentarlo más tarde.',
  'auth.errorNetwork': 'Revisa la conexión y vuelve a intentarlo.',
  'auth.errorNotAllowed': 'Hay que activar el registro con correo y contraseña en Firebase.',
  'auth.errorCredentials': 'El correo o la contraseña son incorrectos.',
  'auth.errorGeneric': 'No se ha podido acceder a la cuenta. Vuelve a intentarlo.',
  'auth.nameRequired': 'Escribe el nombre de jugador.',
  'auth.switchToLogin': 'Ya tengo una cuenta',
  'auth.created': 'Cuenta creada. Escribe el nombre de jugador en el menú porque no se ha podido guardar.',

  'wardrobe.title': 'Tu personaje',
  'wardrobe.models': 'Modelos',
  'wardrobe.accessories': 'Accesorios',
  'wardrobe.outfits': 'Ropa',
  'wardrobe.furColor': 'Color del personaje',
  'wardrobe.hairColor': 'Color del pelo',
  'wardrobe.brightness': 'Brillo',
  'wardrobe.wheel': 'Rueda de color. Usa las flechas para mover el selector.',
  'wardrobe.cancel': 'Cancela',
  'wardrobe.save': 'Guarda los cambios',
  'wardrobe.onlyTab': 'El personaje solo se conservará en esta pestaña.',

  'notice.expired': 'La sala ha caducado. Puedes crear una nueva.',
  'notice.connection': 'Se ha perdido la conexión. Intentando reconectar…',
  'notice.codeLength': 'Escribe el código de cinco caracteres.',
  'notice.copied': 'Enlace de la sala copiado.',
  'notice.shareCode': 'Comparte el código de sala {code}.',
  'notice.firebase': 'No se ha podido cargar Firebase. Puedes jugar como invitado.',

  'scene.you': 'TÚ',
  'default.name': 'Granjero',

  'error.notFound': 'Página inexistente.',
  'error.format': 'Formato incorrecto.',
  'error.badMessage': 'Mensaje incorrecto.',
  'error.name': 'Escribe tu nombre.',
  'error.serverFull': 'El servidor está lleno. Vuelve a intentarlo.',
  'error.roomNotFound': 'No hemos encontrado esta sala.',
  'error.mode': 'Elige si quieres crear una sala o entrar en una.',
  'error.accountInRoom': 'Esta cuenta ya está en la sala.',
  'error.roomFull': 'La sala está llena.',
  'error.started': 'La partida ya ha empezado.',
  'error.expired': 'Tu plaza en la sala ha caducado.',
  'error.start': 'Se necesitan dos jugadores y que el anfitrión inicie la partida.',
  'error.vote': 'El voto no es válido o la votación ha terminado.',
  'error.walletSave': 'No se han podido guardar las monedas. Vuelve a pulsar Guarda.',
  'error.unknown': 'Acción desconocida.',
  'error.refresh': 'Actualiza la página para abrir el monedero.',
  'error.balance': 'No se ha podido consultar el saldo.',
  'error.walletConnecting': 'Conectando con el monedero. Vuelve a intentarlo en unos segundos.',
  'error.walletUnavailable': 'Monedero no disponible ({reason}).',
  'error.session': 'La sesión no es válida. Vuelve a iniciar sesión.',
  'error.firebase': 'No se ha podido contactar con Firebase. Vuelve a intentarlo.',

  'character.cat': 'Gato',
  'character.dog': 'Perro',
  'character.turtle': 'Tortuga',
  'character.hamster': 'Hámster',
  'character.man': 'Hombre',
  'character.woman': 'Mujer',
  'character.unisex': 'Unisex',

  'accessory.none': 'Ninguno',
  'accessory.straw': 'Sombrero de paja',
  'accessory.cap': 'Gorra',
  'accessory.helmet': 'Casco de construcción',
  'accessory.glasses': 'Gafas con bigote',

  'outfit.farmer': 'Ropa de granjero',
  'outfit.flowers': 'Vestido con flores',
  'outfit.overalls': 'Camisa amarilla con peto azul',
  'outfit.smile': 'Camiseta con cara',

  'item.carrot': 'Zanahoria',
  'item.corn': 'Mazorca',
  'item.apple': 'Manzana',
  'item.pumpkin': 'Calabaza',
  'item.berry': 'Fresa',
  'item.flower': 'Girasol',
  'item.red': 'Rojo',
  'item.blue': 'Azul',
  'item.green': 'Verde',
  'item.yellow': 'Amarillo',
  'item.purple': 'Lila',
  'item.pink': 'Rosa',
  'item.donut': 'Dónut',
  'item.cake': 'Pastel',
  'item.cookie': 'Galleta',
  'item.cupcake': 'Magdalena',
  'item.flan': 'Flan',
  'item.macaron': 'Macarrón',
  'item.goldStar': 'Estrella dorada',
  'item.iceStar': 'Estrella azul',
  'item.roseStar': 'Estrella rosa',
  'item.emerald': 'Esmeralda',
  'item.amethyst': 'Amatista',
  'item.ruby': 'Rubí',

  'map.farm.name': 'Granja',
  'map.farm.goal': 'Cosecha',
  'map.farm.station': 'Caja de cosecha',
  'map.library.name': 'Biblioteca',
  'map.library.goal': 'Libros de colores',
  'map.library.station': 'Mostrador de préstamos',
  'map.bakery.name': 'Panadería',
  'map.bakery.goal': 'Postres',
  'map.bakery.station': 'Mostrador de pedidos',
  'map.moon.name': 'Luna',
  'map.moon.goal': 'Estrellas y minerales',
  'map.moon.station': 'Plataforma lunar',
};

const english = {
  'app.title': 'Collect · Harvest race',
  'app.mapLabel': 'Collect 3D map',

  'language.change': 'Change language',
  'language.label': 'Language',

  'account.login': 'Log in',
  'account.register': 'Create an account',
  'account.logout': 'Log out',
  'account.active': 'Active account',
  'account.avatar': 'Customise your character',
  'account.preview': '3D preview',
  'account.turnLeft': 'Turn left',
  'account.turnRight': 'Turn right',

  'room.copy': 'Copy the room link',
  'room.soloBadge': 'PRACTICE MODE',
  'room.leave': 'Leave',

  'home.tagline': 'Harvest race',
  'home.pitch1': 'Collect every object and take it to its place.',
  'home.pitch2': 'The first player to 50 points wins!',
  'home.name': 'Your name',
  'home.namePlaceholder': 'e.g. Júlia',
  'home.create': 'Create a room · 2–4',
  'home.code': 'Room code',
  'home.join': 'Join',
  'home.solo': 'Play solo',
  'home.android': 'Download for Android',
  'home.windows': 'Download for Windows',

  'wallet.coins': '{n} coins',
  'wallet.unavailable': 'Balance unavailable',
  'wallet.guestTitle': 'Guest balance for this tab',
  'wallet.accountTitle': 'Your account balance',

  'lobby.eyebrow': 'MULTIPLAYER',
  'lobby.title1': 'Waiting',
  'lobby.title2': 'room',
  'lobby.share': 'Share the code with anyone who wants to play.',
  'lobby.players': 'Players',
  'lobby.start': 'Vote for a map',
  'lobby.needTwo': 'At least two players are needed.',
  'lobby.hostWillVote': 'The host will open the vote.',
  'lobby.host': 'Host',
  'lobby.you': '{name} (you)',

  'vote.title': 'Vote for a map',
  'vote.soloTitle': 'Choose a map',
  'vote.playHere': 'Play here ▶',
  'vote.one': '{n} vote',
  'vote.many': '{n} votes',
  'vote.status': '{voted} of {total} voted',
  'vote.soloStatus': 'Practice mode',
  'vote.help': 'You can change your vote until everyone votes or time runs out. Ties are broken by a random draw.',
  'vote.soloHelp': 'Select a setting to start.',
  'vote.maps': 'Available maps',

  'hud.label': 'Game',
  'hud.basket': 'Your basket',
  'hud.score': 'Scoreboard',
  'hud.goal': 'First to 50',
  'hud.round': 'Round {round} · {done}/{total} stored',
  'hud.inBasket': 'in your basket',
  'hud.deliveredAria': '{item} stored',
  'hud.points': '{n} pts',
  'hud.or': 'or',
  'hud.move': 'Move',
  'hud.collect': 'Collect',
  'hud.deliver': 'Store',
  'hud.touch': 'Touch controls',
  'hud.up': 'Up',
  'hud.down': 'Down',
  'hud.left': 'Left',
  'hud.right': 'Right',
  'hud.pickupTouch': '{item} within reach',
  'hud.pickupKeyboard': '{item} · Collect with E',
  'hud.deliverTouch': 'Store · {item}',
  'hud.deliverKeyboard': 'E · Store · {item}',
  'hud.direction': '{arrow} {station} · {item} · {distance} m',
  'hud.timeLeft': 'Time left in the round',

  'result.roundLabel': 'END OF ROUND',
  'result.winner': '{name} wins!',
  'result.points': '+5 points · The next round starts right away.',
  'result.timeout': 'Time’s up!',
  'result.noPoints': 'No points this round. The next one starts right away.',

  'final.label': 'END OF GAME',
  'final.replay': 'Play again',
  'final.podium': 'Final standings',
  'final.rank1': '1st',
  'final.rank2': '2nd',
  'final.rank3': '3rd',
  'final.rank4': '4th',
  'final.coins': '{n} coins earned',

  'auth.nickname': 'Player name',
  'auth.nicknamePlaceholder': 'The name others will see',
  'auth.email': 'Email address',
  'auth.password': 'Password',
  'auth.passwordMin': 'At least 6 characters',
  'auth.close': 'Close',
  'auth.errorEmail': 'Check the email address.',
  'auth.errorEmailUsed': 'This email already has an account. Try logging in.',
  'auth.errorWeak': 'Choose a longer password.',
  'auth.errorRequirements': 'The password must meet the project requirements.',
  'auth.errorTooMany': 'Too many attempts. Try again later.',
  'auth.errorNetwork': 'Check your connection and try again.',
  'auth.errorNotAllowed': 'Email and password sign-in must be enabled in Firebase.',
  'auth.errorCredentials': 'The email or password is incorrect.',
  'auth.errorGeneric': 'Could not access the account. Please try again.',
  'auth.nameRequired': 'Enter the player name.',
  'auth.switchToLogin': 'I already have an account',
  'auth.created': 'Account created. Type your player name in the menu because it could not be saved.',

  'wardrobe.title': 'Your character',
  'wardrobe.models': 'Models',
  'wardrobe.accessories': 'Accessories',
  'wardrobe.outfits': 'Clothes',
  'wardrobe.furColor': 'Character colour',
  'wardrobe.hairColor': 'Hair colour',
  'wardrobe.brightness': 'Brightness',
  'wardrobe.wheel': 'Colour wheel. Use the arrow keys to move the selector.',
  'wardrobe.cancel': 'Cancel',
  'wardrobe.save': 'Save changes',
  'wardrobe.onlyTab': 'The character will only be kept for this tab.',

  'notice.expired': 'The room has expired. You can create a new one.',
  'notice.connection': 'Connection lost. Trying to reconnect…',
  'notice.codeLength': 'Enter the five-character code.',
  'notice.copied': 'Room link copied.',
  'notice.shareCode': 'Share the room code {code}.',
  'notice.firebase': 'Firebase could not be loaded. You can play as a guest.',

  'scene.you': 'YOU',
  'default.name': 'Farmer',

  'error.notFound': 'Page not found.',
  'error.format': 'Invalid format.',
  'error.badMessage': 'Invalid message.',
  'error.name': 'Enter your name.',
  'error.serverFull': 'The server is full. Please try again.',
  'error.roomNotFound': 'We could not find that room.',
  'error.mode': 'Choose whether to create a room or join one.',
  'error.accountInRoom': 'This account is already in the room.',
  'error.roomFull': 'The room is full.',
  'error.started': 'The game has already started.',
  'error.expired': 'Your place in the room has expired.',
  'error.start': 'Two players are needed and the host must start the game.',
  'error.vote': 'The vote is invalid or voting has ended.',
  'error.walletSave': 'The coins could not be saved. Press Store again.',
  'error.unknown': 'Unknown action.',
  'error.refresh': 'Refresh the page to open the wallet.',
  'error.balance': 'The balance could not be checked.',
  'error.walletConnecting': 'Connecting to the wallet. Try again in a few seconds.',
  'error.walletUnavailable': 'Wallet unavailable ({reason}).',
  'error.session': 'The session is invalid. Please log in again.',
  'error.firebase': 'Could not reach Firebase. Please try again.',

  'character.cat': 'Cat',
  'character.dog': 'Dog',
  'character.turtle': 'Turtle',
  'character.hamster': 'Hamster',
  'character.man': 'Man',
  'character.woman': 'Woman',
  'character.unisex': 'Unisex',

  'accessory.none': 'None',
  'accessory.straw': 'Straw hat',
  'accessory.cap': 'Cap',
  'accessory.helmet': 'Hard hat',
  'accessory.glasses': 'Moustache glasses',

  'outfit.farmer': 'Farmer clothes',
  'outfit.flowers': 'Floral dress',
  'outfit.overalls': 'Yellow shirt with blue overalls',
  'outfit.smile': 'Smiley T-shirt',

  'item.carrot': 'Carrot',
  'item.corn': 'Corn',
  'item.apple': 'Apple',
  'item.pumpkin': 'Pumpkin',
  'item.berry': 'Strawberry',
  'item.flower': 'Sunflower',
  'item.red': 'Red',
  'item.blue': 'Blue',
  'item.green': 'Green',
  'item.yellow': 'Yellow',
  'item.purple': 'Purple',
  'item.pink': 'Pink',
  'item.donut': 'Donut',
  'item.cake': 'Cake',
  'item.cookie': 'Cookie',
  'item.cupcake': 'Cupcake',
  'item.flan': 'Flan',
  'item.macaron': 'Macaron',
  'item.goldStar': 'Golden star',
  'item.iceStar': 'Blue star',
  'item.roseStar': 'Pink star',
  'item.emerald': 'Emerald',
  'item.amethyst': 'Amethyst',
  'item.ruby': 'Ruby',

  'map.farm.name': 'Farm',
  'map.farm.goal': 'Harvest',
  'map.farm.station': 'Harvest crate',
  'map.library.name': 'Library',
  'map.library.goal': 'Colourful books',
  'map.library.station': 'Checkout desk',
  'map.bakery.name': 'Bakery',
  'map.bakery.goal': 'Desserts',
  'map.bakery.station': 'Order counter',
  'map.moon.name': 'Moon',
  'map.moon.goal': 'Stars and minerals',
  'map.moon.station': 'Lunar platform',
};

export const messages = {
  ca: catalan,
  es: { ...catalan, ...spanish },
  en: { ...catalan, ...english },
};

export const LANGUAGES = { ca: 'Català', es: 'Español', en: 'English' };
export const DEFAULT_LANGUAGE = 'ca';
const STORAGE_KEY = 'collect.lang';
const listeners = new Set();

const isLanguage = code => typeof code === 'string' && Object.hasOwn(LANGUAGES, code);

export function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Es pot jugar també amb l’emmagatzematge del navegador desactivat.
  }
  const tags = typeof navigator === 'undefined' ? [] :
    (navigator.languages?.length ? navigator.languages : [navigator.language]);
  for (const tag of tags) {
    const code = String(tag || '').toLowerCase().split('-')[0];
    if (isLanguage(code)) return code;
  }
  return DEFAULT_LANGUAGE;
}

let language = detectLanguage();

export function getLanguage() {
  return language;
}

export function t(key, vars) {
  const table = messages[language] ?? messages[DEFAULT_LANGUAGE];
  const text = table[key] ?? messages[DEFAULT_LANGUAGE][key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
}

export const itemName = type => t('item.' + type);
export const mapName = map => t('map.' + map + '.name');
export const mapGoal = map => t('map.' + map + '.goal');
export const stationName = map => t('map.' + map + '.station');
export const characterName = key => t('character.' + key);
export const accessoryName = key => t('accessory.' + key);
export const outfitName = key => t('outfit.' + key);

export function applyTranslations(root = document) {
  if (!root?.querySelectorAll) return;
  for (const element of root.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of root.querySelectorAll('[data-i18n-placeholder]')) {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  }
  for (const element of root.querySelectorAll('[data-i18n-title]')) {
    element.title = t(element.dataset.i18nTitle);
  }
  for (const element of root.querySelectorAll('[data-i18n-aria-label]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
  }
  if (root === document) document.title = t('app.title');
}

export function onLanguageChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLanguage(next) {
  if (!isLanguage(next) || next === language) return false;
  language = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // La llengua encara es manté durant la sessió.
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
    applyTranslations();
  }
  for (const listener of listeners) {
    try { listener(language); } catch { /* Un error d’un subscriptor no atura la resta. */ }
  }
  return true;
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = language;
  if (document.readyState !== 'loading') applyTranslations();
}
