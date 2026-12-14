/* Sainte-Ode 3D — Chasse au trésor « Les sept trésors d'Odilon »
   Module chargé seulement à la demande. Légende inventée pour le jeu. */
(function(){
'use strict';
const S=window.SO3D;if(!S)return;
const KEY='so3d-chasse';

/* ---------- lieux (réels et accessibles) ---------- */
const SPOTS=[
  {id:'fromage',x:86,y:2548,hx:81.6,hy:2521.8,ani:'🦊',obj:'🧀',col:'#f4a259'},
  {id:'cle',x:2098,y:2180,hx:2076.6,hy:2188.4,ani:'🦦',obj:'🗝️',col:'#8fc7e8'},
  {id:'cloche',x:74,y:155,hx:90.9,hy:153.8,ani:'🦉',hat:'🎧',obj:'🔔',col:'#f2c14e'},
  {id:'lanterne',x:3406,y:-249,hx:3403.7,hy:-233.3,ani:'🐟',obj:'🏮',col:'#5fa8d3'},
  {id:'chaudron',x:3208,y:-3801,hx:3190.2,hy:-3817.4,ani:'🐗',obj:'🍲',col:'#9c6644'},
  {id:'plume',x:-1315,y:4809,hx:-1311.9,hy:4825.0,ani:'🐿️',obj:'🪶',col:'#b5838d'},
  {id:'cruche',x:-1975,y:6458,hx:-1983.8,hy:6473.3,ani:'🦌',obj:'🏺',col:'#6a994e'}];
const GARD={id:'gardien',x:-1660,y:6579,hx:-1655.5,hy:6575.5,ani:'🦡',obj:'🧰',col:'#ffd166'};

/* ---------- textes ---------- */
const TX={
fr:{title:'Chasse au trésor',sub:"Les sept trésors d'Odilon",
  intro:"Il y a très longtemps, Odilon, un colporteur un peu distrait, traversait les villages de Sainte-Ode avec sa charrette. Une nuit d'orage, sept objets tombèrent du chariot… et sept animaux du pays décidèrent de les garder en secret. Personne ne les a jamais retrouvés. Certains prétendent même qu'ils sont encore là…",
  disc:"Légende inventée pour le jeu : Odilon et ses animaux ne font pas partie de l'histoire réelle de la commune. Les lieux, eux, existent bel et bien !",
  how:"Les trésors se trouvent l'un après l'autre : chaque trésor découvert révèle le suivant. Ils se cherchent à pied (mode « à pied » sur la carte), dans les alentours du lieu indiqué. Plus vous approchez, plus ça chauffe ! Sur place avec votre téléphone, touchez « Je suis sur place ».",
  rec:"Le chrono démarre au début de la chasse. Trouvez les huit trésors et inscrivez votre nom au tableau des chasseurs de trésors !",
  start:'Commencer la chasse',prog:n=>`${n} / 7 trésors retrouvés`,hint:'Un indice',hint2:'Encore un indice',nohint:'Vous avez tous les indices.',
  onsite:'📍 Je suis sur place',locating:'Recherche de votre position…',nogeo:'Position indisponible sur cet appareil.',
  far:'Vous êtes loin de Sainte-Ode… la chasse se joue aussi sur la carte !',cold:'Brrr… froid. Le trésor n\'est pas par ici.',tepid:'Tiède… le trésor se cache à quelques kilomètres.',warm:'Ça chauffe ! Le trésor est à moins de 600 m.',hot:'Brûlant ! Le trésor est tout près, cherchez autour de vous.',
  hHot:'🔥 Brûlant !',hWarm:'♨️ Chaud',hTepid:'🌤️ Tiède',foot:'🚶 Ce trésor se cherche à pied : passez en mode « à pied » près du lieu.',
  found:'Trouvé !',added:n=>`Ajouté à votre collection (${n}/7)`,onsiteB:'trouvé sur place',see:'Voir sur la carte',
  next:'À trouver maintenant',later:'Plus tard',chrono:'Chrono',
  reset:'Recommencer depuis le début',sure:'Votre collection et votre chrono seront effacés. Sûr ?',yes:'Oui, recommencer',no:'Non',
  replay:'🎬 Revoir la cinématique',close:'Fermer',back:'← Retour',secret:'Trésor secret',hidden:'Encore caché',keeper:'Gardien',
  skip:'Passer ⏭',accept:'Relever le défi',cineT:'Les sept gardiens de Sainte-Ode',cineR:"Les sept trésors d'Odilon sont enfin réunis…",
  b1:"Ah ! Vous avez retrouvé les sept autres… Mais moi, je suis le vrai gardien de Sainte-Ode !",
  b2:"Le vrai coffre d'Odilon, c'est moi qui l'ai caché. Là-haut, au printemps, un oiseau pond dans le nid des autres et chante son propre nom…",
  newq:'Nouvelle énigme secrète',finT:"Le coffre d'Odilon",
  finN:"Le coffre est vide… à part un petit mot d'Odilon : « Le vrai trésor, c'est tout le chemin que vous venez de faire. » Merci d'avoir visité Sainte-Ode, l'Ardenne authentique. N'hésitez pas à laisser un message dans le livre d'or !",
  dipl:"Gardien·ne d'honneur de Sainte-Ode",bravo:'Bravo !',done:'Chasse terminée',tap:'Touchez un trésor pour le revoir',
  yourT:x=>`Votre temps : ${x}`,recT:'Les chasseurs de trésors',recBtn:'🏆 Les chasseurs de trésors',recSign:'🏆 Inscrire mon nom',
  recForm:'Inscrivez votre nom au tableau des chasseurs de trésors',nom:'Prénom ou pseudo',orig:'Village, ville ou pays (facultatif)',mot:'Un petit mot (facultatif)',
  accord:"J'accepte que mon prénom ou pseudo et mon temps soient publiés sur la carte après relecture.",send:'Envoyer',sending:'Envoi…',
  sent:"Merci ! Votre nom apparaîtra au tableau après relecture par l'Office du Tourisme.",err:"L'envoi n'a pas fonctionné. Réessayez plus tard.",errR:"Trop d'envois depuis cette connexion, réessayez dans une heure.",errT:"Le temps n'est pas accepté : une chasse complète dure au moins 10 minutes.",errS:"Le parcours n'est pas complet : il faut avoir trouvé les huit trésors.",
  recEmpty:'Personne encore… à vous de jouer !',recOff:"Le tableau s'affiche sur la version en ligne de la carte.",loading:'Chargement…',ons:'📍 sur place',gb:"📖 Livre d'or",
  items:{
   fromage:{ani:'Gaston le renard',obj:'Le fromage qui chante',h:["Gaston rôde là où l'on vend les bons produits du terroir.","Au cœur du village de la maison communale.","À pied, autour de la place d'Amberloup, près du futur Office du Tourisme."],a:"Ce fromage fredonne quand on le coupe. Gaston refuse de dire quelle chanson… on soupçonne un air de fanfare."},
   cle:{ani:'Firmin la loutre',obj:"La clé qui n'ouvre rien",h:["Firmin aime l'eau qui chante sous les vieilles pierres.","Un pont ancien enjambe l'Ourthe dans un hameau dont le nom commence par F.","À pied, aux abords du pont de Fosset."],a:"Personne n'a jamais trouvé la serrure de cette clé. Firmin s'en sert pour casser des noisettes, et il trouve que c'est déjà très bien."},
   cloche:{ani:'Hortense la chouette',obj:'La cloche des matines',h:["Hortense dort le jour sous un toit pointu, là où l'on sonne les heures depuis des siècles.","Son village est connu pour une grosse pierre qui porte un nom… celle du Gayet.","À pied, faites le tour de l'église Saint-Ouen, à Tillet."],a:"Cette cloche sonne les matines tous les jours, dès 6 h du matin. Hortense a fini par porter un casque anti-bruit ! À Tillet, personne n'arrive jamais en retard : quand on est réveillé si tôt, impossible de traîner."},
   lanterne:{ani:'Léon le chabot',obj:'La lanterne des trois arches',h:["Léon, petit poisson à grosse tête, vit caché sous les cailloux, là où l'eau passe sous trois arches.","Un peintre a représenté ce pont en 1929. Il se trouve à l'est de la commune.","À pied, au bord de l'eau, près du pont de Rechrival."],a:"La lanterne ne s'allume que pour les promeneurs perdus. Léon, lui, n'en a pas besoin : un chabot passe sa vie sous les pierres et connaît la rivière par cœur."},
   chaudron:{ani:'Achille le sanglier',obj:'Le chaudron de soupe éternelle',h:["Achille garde son trésor près du saint patron des fermiers.","Tout au sud de la commune, pas loin d'une ferme d'antan.","À pied, autour de la chapelle Saint-Isidore, à Magerotte."],a:"Chaque soir, Achille y fait mijoter sa recette : les légumes du Marais d'Orti et, pourquoi pas, quelques légumes et champignons de la ferme des Ponts du Ciel, un bon morceau d'agneau de la ferme du Menil, la merveilleuse viande de la ferme de Julie, une pointe de fromage du Corti et quelques herbes cueillies en forêt. Au final, un repas de fête, à partager avec tous les gardiens."},
   plume:{ani:"Mélanie l'écureuil",obj:'La plume qui écrit toute seule',h:["Mélanie a choisi une église dédiée à deux saints à la fois.","Un village au bord de l'Ourthe, au nord de la commune.","À pied, autour de l'église de Lavacherie."],a:"La plume écrit toute seule les lettres qu'on n'ose pas envoyer. Mélanie s'en sert surtout pour sa liste de courses : noisettes, noisettes, noisettes."},
   cruche:{ani:'Clémence la biche',obj:'La cruche de la source',h:["Clémence boit à une source dont on dit qu'elle fait du bien aux yeux.","Au fond des bois, près d'une chapelle dédiée à la Bonne Dame.","À pied, près de la fontaine Sainte-Ode."],a:"Odilon remplissait sa cruche ici avant chaque voyage. Depuis, Clémence y voit si clair qu'elle repère les promeneurs à deux kilomètres… et se cache avant qu'ils arrivent."},
   gardien:{ani:'Barnabé le blaireau',obj:"Le coffre d'Odilon",h:["Barnabé a choisi un endroit où l'on entend, chaque printemps, un oiseau qui répète son propre nom.","Il faut monter : depuis son repaire, on domine la vallée de l'Ourthe… et une chapelle bien connue.","Ce n'est ni une église ni un pont : cherchez un tas de pierres dressées au bord d'un sentier, en surplomb."],a:"Barnabé se dit le vrai gardien de Sainte-Ode. Personne n'a osé le contredire."}}},
en:{title:'Treasure hunt',sub:"Odilon's seven treasures",
  intro:"Long, long ago, Odilon, a rather absent-minded pedlar, travelled through the villages of Sainte-Ode with his cart. One stormy night, seven objects fell off… and seven local animals decided to guard them in secret. Nobody has ever found them. Some even say they are still there…",
  disc:"A legend made up for the game: Odilon and his animals are not part of the real history of the municipality. The places, however, are very real!",
  how:"The treasures are found one after another: each treasure you find reveals the next one. You search for them on foot (“on foot” mode on the map), around the place given in the clue. The closer you get, the warmer it gets! On site with your phone, tap “I'm on site”.",
  rec:"The stopwatch starts when the hunt begins. Find all eight treasures and put your name on the treasure hunters' board!",
  start:'Start the hunt',prog:n=>`${n} / 7 treasures found`,hint:'A clue',hint2:'Another clue',nohint:'You have all the clues.',
  onsite:"📍 I'm on site",locating:'Finding your position…',nogeo:'Position not available on this device.',
  far:'You are far from Sainte-Ode… the hunt can also be played on the map!',cold:'Brrr… cold. The treasure is not around here.',tepid:'Lukewarm… the treasure is hiding a few kilometres away.',warm:'Getting warm! The treasure is less than 600 m away.',hot:'Hot! The treasure is very close, search around you.',
  hHot:'🔥 Hot!',hWarm:'♨️ Warm',hTepid:'🌤️ Lukewarm',foot:'🚶 This treasure must be searched for on foot: switch to “on foot” mode near the place.',
  found:'Found!',added:n=>`Added to your collection (${n}/7)`,onsiteB:'found on site',see:'Show on the map',
  next:'To find now',later:'Later',chrono:'Stopwatch',
  reset:'Start again from scratch',sure:'Your collection and your time will be erased. Sure?',yes:'Yes, start again',no:'No',
  replay:'🎬 Watch the cutscene again',close:'Close',back:'← Back',secret:'Secret treasure',hidden:'Still hidden',keeper:'Keeper',
  skip:'Skip ⏭',accept:'Take up the challenge',cineT:'The seven keepers of Sainte-Ode',cineR:"Odilon's seven treasures are together at last…",
  b1:"Ha! You found the seven others… But I am the real keeper of Sainte-Ode!",
  b2:"I hid Odilon's real chest myself. Up there, every spring, a bird lays its eggs in other birds' nests and sings its own name…",
  newq:'New secret riddle',finT:"Odilon's chest",
  finN:"The chest is empty… except for a little note from Odilon: “The real treasure is the whole journey you just made.” Thank you for visiting Sainte-Ode, the authentic Ardennes. Feel free to leave a message in the guestbook!",
  dipl:'Honorary keeper of Sainte-Ode',bravo:'Well done!',done:'Hunt complete',tap:'Tap a treasure to see it again',
  yourT:x=>`Your time: ${x}`,recT:'The treasure hunters',recBtn:'🏆 The treasure hunters',recSign:'🏆 Add my name',
  recForm:"Put your name on the treasure hunters' board",nom:'First name or nickname',orig:'Village, town or country (optional)',mot:'A short message (optional)',
  accord:'I agree that my first name or nickname and my time may be published on the map after review.',send:'Send',sending:'Sending…',
  sent:'Thank you! Your name will appear on the board after review by the Tourist Office.',err:'Sending failed. Please try again later.',errR:'Too many submissions from this connection, try again in an hour.',errT:'This time cannot be accepted: a complete hunt takes at least 10 minutes.',errS:'The hunt is not complete: all eight treasures must be found.',
  recEmpty:'Nobody yet… your turn!',recOff:'The board is shown on the online version of the map.',loading:'Loading…',ons:'📍 on site',gb:'📖 Guestbook',
  items:{
   fromage:{ani:'Gaston the fox',obj:'The singing cheese',h:["Gaston prowls where good local produce is sold.","In the heart of the village with the town hall.","On foot, around the Amberloup square, near the future Tourist Office."],a:"This cheese hums when you cut it. Gaston refuses to say which song… people suspect a brass-band tune."},
   cle:{ani:'Firmin the otter',obj:'The key that opens nothing',h:["Firmin loves the water singing under old stones.","An old bridge crosses the Ourthe in a hamlet whose name starts with F.","On foot, around the Fosset bridge."],a:"Nobody ever found the lock for this key. Firmin uses it to crack hazelnuts, and he thinks that's quite good enough."},
   cloche:{ani:'Hortense the owl',obj:'The matins bell',h:["Hortense sleeps by day under a pointed roof, where the hours have rung for centuries.","Her village is known for a big stone with a name… the Gayet stone.","On foot, walk around Saint-Ouen church, in Tillet."],a:"This bell rings for matins every day, from 6 in the morning. Hortense ended up wearing ear defenders! In Tillet nobody is ever late: when you are woken up that early, there is no way to dawdle."},
   lanterne:{ani:'Léon the bullhead',obj:'The lantern of the three arches',h:["Léon, a little big-headed fish, lives hidden under the pebbles, where the water flows under three arches.","A painter depicted this bridge in 1929. It is in the east of the municipality.","On foot, at the water's edge, near the Rechrival bridge."],a:"The lantern only lights up for lost walkers. Léon doesn't need it: a bullhead spends its life under the stones and knows the river by heart."},
   chaudron:{ani:'Achille the boar',obj:'The cauldron of everlasting soup',h:["Achille guards his treasure near the patron saint of farmers.","In the far south of the municipality, not far from an old-time farm.","On foot, around Saint-Isidore chapel, in Magerotte."],a:"Every evening Achille simmers his recipe in it: vegetables from the Marais d'Orti and, why not, a few vegetables and mushrooms from the Ponts du Ciel farm, a good piece of lamb from the Menil farm, the wonderful meat from Julie's farm, a little cheese from the Corti and a few herbs picked in the forest. The result: a feast, shared with all the keepers."},
   plume:{ani:'Mélanie the squirrel',obj:'The quill that writes by itself',h:["Mélanie chose a church dedicated to two saints at once.","A village on the Ourthe, in the north of the municipality.","On foot, around the church of Lavacherie."],a:"The quill writes by itself the letters you don't dare to send. Mélanie mostly uses it for her shopping list: hazelnuts, hazelnuts, hazelnuts."},
   cruche:{ani:'Clémence the doe',obj:'The jug from the spring',h:["Clémence drinks from a spring said to be good for the eyes.","Deep in the woods, near a chapel dedicated to the Bonne Dame.","On foot, near the Sainte-Ode fountain."],a:"Odilon filled his jug here before every journey. Since then, Clémence sees so clearly that she spots walkers two kilometres away… and hides before they arrive."},
   gardien:{ani:'Barnabé the badger',obj:"Odilon's chest",h:["Barnabé chose a place where, every spring, you can hear a bird repeating its own name.","You have to climb: from his lair you look down on the Ourthe valley… and a well-known chapel.","It is neither a church nor a bridge: look for a heap of upright stones at the edge of a path, high above."],a:"Barnabé calls himself the real keeper of Sainte-Ode. Nobody has dared to argue."}}},
nl:{title:'Schattenjacht',sub:'De zeven schatten van Odilon',
  intro:"Heel lang geleden trok Odilon, een ietwat verstrooide marskramer, met zijn kar door de dorpen van Sainte-Ode. In een stormachtige nacht vielen er zeven voorwerpen van zijn kar… en zeven dieren uit de streek besloten ze in het geheim te bewaken. Niemand heeft ze ooit teruggevonden. Sommigen beweren dat ze er nog altijd zijn…",
  disc:'Een legende die voor het spel is verzonnen: Odilon en zijn dieren horen niet bij de echte geschiedenis van de gemeente. De plekken bestaan wel echt!',
  how:'De schatten vind je een voor een: elke gevonden schat onthult de volgende. Je zoekt ze te voet (modus „te voet” op de kaart), in de buurt van de aangegeven plek. Hoe dichterbij, hoe warmer! Ter plaatse met je telefoon? Tik op „Ik ben ter plaatse”.',
  rec:'De chrono start bij het begin van de jacht. Vind de acht schatten en zet je naam op het bord van de schattenjagers!',
  start:'Begin de jacht',prog:n=>`${n} / 7 schatten gevonden`,hint:'Een hint',hint2:'Nog een hint',nohint:'Je hebt alle hints.',
  onsite:'📍 Ik ben ter plaatse',locating:'Je positie wordt gezocht…',nogeo:'Positie niet beschikbaar op dit toestel.',
  far:'Je bent ver van Sainte-Ode… de jacht kan ook op de kaart!',cold:'Brrr… koud. De schat ligt hier niet.',tepid:'Lauw… de schat ligt een paar kilometer verder.',warm:'Warm! De schat ligt op minder dan 600 m.',hot:'Heet! De schat is heel dichtbij, zoek goed rond.',
  hHot:'🔥 Heet!',hWarm:'♨️ Warm',hTepid:'🌤️ Lauw',foot:'🚶 Deze schat zoek je te voet: schakel bij de plek over naar „te voet”.',
  found:'Gevonden!',added:n=>`Toegevoegd aan je verzameling (${n}/7)`,onsiteB:'ter plaatse gevonden',see:'Tonen op de kaart',
  next:'Nu te vinden',later:'Later',chrono:'Chrono',
  reset:'Opnieuw beginnen',sure:'Je verzameling en je tijd worden gewist. Zeker?',yes:'Ja, opnieuw',no:'Nee',
  replay:'🎬 Filmpje opnieuw bekijken',close:'Sluiten',back:'← Terug',secret:'Geheime schat',hidden:'Nog verborgen',keeper:'Bewaker',
  skip:'Overslaan ⏭',accept:'Uitdaging aangaan',cineT:'De zeven bewakers van Sainte-Ode',cineR:'De zeven schatten van Odilon zijn eindelijk samen…',
  b1:'Ha! Jullie hebben de zeven anderen gevonden… Maar ík ben de echte bewaker van Sainte-Ode!',
  b2:'De echte kist van Odilon heb ik zelf verstopt. Daarboven legt in de lente een vogel zijn eieren in andermans nest en zingt hij zijn eigen naam…',
  newq:'Nieuw geheim raadsel',finT:'De kist van Odilon',
  finN:'De kist is leeg… op een briefje van Odilon na: „De echte schat is de hele tocht die je net gemaakt hebt.” Bedankt voor je bezoek aan Sainte-Ode, de authentieke Ardennen. Laat gerust een bericht achter in het gastenboek!',
  dipl:'Erebewaker van Sainte-Ode',bravo:'Bravo!',done:'Jacht voltooid',tap:'Tik op een schat om hem opnieuw te bekijken',
  yourT:x=>`Jouw tijd: ${x}`,recT:'De schattenjagers',recBtn:'🏆 De schattenjagers',recSign:'🏆 Mijn naam toevoegen',
  recForm:'Zet je naam op het bord van de schattenjagers',nom:'Voornaam of bijnaam',orig:'Dorp, stad of land (facultatief)',mot:'Een woordje (facultatief)',
  accord:'Ik ga ermee akkoord dat mijn voornaam of bijnaam en mijn tijd na nalezing op de kaart worden gepubliceerd.',send:'Versturen',sending:'Versturen…',
  sent:'Bedankt! Je naam verschijnt op het bord na nalezing door het Toerismebureau.',err:'Versturen is mislukt. Probeer het later opnieuw.',errR:'Te veel inzendingen vanaf deze verbinding, probeer het over een uur opnieuw.',errT:'Deze tijd wordt niet aanvaard: een volledige jacht duurt minstens 10 minuten.',errS:'De jacht is niet volledig: alle acht schatten moeten gevonden zijn.',
  recEmpty:'Nog niemand… aan jou!',recOff:'Het bord wordt getoond in de online versie van de kaart.',loading:'Laden…',ons:'📍 ter plaatse',gb:'📖 Gastenboek',
  items:{
   fromage:{ani:'Gaston de vos',obj:'De zingende kaas',h:['Gaston sluipt rond waar lekkere streekproducten verkocht worden.','In het hart van het dorp met het gemeentehuis.','Te voet, rond het plein van Amberloup, bij het toekomstige Toerismebureau.'],a:'Deze kaas neuriet als je hem snijdt. Gaston wil niet zeggen welk liedje… men vermoedt een fanfaredeuntje.'},
   cle:{ani:'Firmin de otter',obj:'De sleutel die niets opent',h:['Firmin houdt van het water dat zingt onder oude stenen.','Een oude brug over de Ourthe, in een gehucht dat met een F begint.','Te voet, rond de brug van Fosset.'],a:'Niemand vond ooit het slot van deze sleutel. Firmin kraakt er hazelnoten mee, en dat vindt hij al heel wat.'},
   cloche:{ani:'Hortense de uil',obj:'De metteklok',h:['Hortense slaapt overdag onder een puntig dak, waar al eeuwen de uren slaan.','Haar dorp is bekend om een grote steen met een naam… die van Gayet.','Te voet, rond de Sint-Ouenkerk in Tillet.'],a:'Deze klok luidt elke dag de metten, vanaf 6 uur ’s ochtends. Hortense draagt intussen een gehoorbeschermer! In Tillet komt niemand ooit te laat: wie zo vroeg gewekt wordt, kan onmogelijk treuzelen.'},
   lanterne:{ani:'Léon de rivierdonderpad',obj:'De lantaarn van de drie bogen',h:['Léon, een visje met een grote kop, leeft verstopt onder de kiezels, waar het water onder drie bogen stroomt.','Een schilder heeft deze brug in 1929 afgebeeld. Ze ligt in het oosten van de gemeente.','Te voet, aan de waterkant, bij de brug van Rechrival.'],a:'De lantaarn gaat alleen aan voor verdwaalde wandelaars. Léon heeft hem niet nodig: een rivierdonderpad leeft onder de stenen en kent de rivier op zijn duimpje.'},
   chaudron:{ani:'Achille het everzwijn',obj:'De ketel met eeuwige soep',h:['Achille bewaakt zijn schat bij de beschermheilige van de boeren.','Helemaal in het zuiden van de gemeente, niet ver van een boerderij van vroeger.','Te voet, rond de Sint-Isidoruskapel in Magerotte.'],a:'Elke avond laat Achille er zijn recept in sudderen: groenten van de Marais d’Orti en, waarom niet, wat groenten en paddenstoelen van de boerderij Ponts du Ciel, een mooi stuk lamsvlees van de boerderij van Menil, het heerlijke vlees van de boerderij van Julie, een stukje kaas van de Corti en wat kruiden uit het bos. Het resultaat: een feestmaal, gedeeld met alle bewakers.'},
   plume:{ani:'Mélanie de eekhoorn',obj:'De veer die vanzelf schrijft',h:['Mélanie koos een kerk die aan twee heiligen tegelijk is gewijd.','Een dorp aan de Ourthe, in het noorden van de gemeente.','Te voet, rond de kerk van Lavacherie.'],a:'De veer schrijft vanzelf de brieven die je niet durft te versturen. Mélanie gebruikt hem vooral voor haar boodschappenlijstje: hazelnoten, hazelnoten, hazelnoten.'},
   cruche:{ani:'Clémence de hinde',obj:'De kruik van de bron',h:['Clémence drinkt uit een bron die goed zou zijn voor de ogen.','Diep in het bos, bij een kapel gewijd aan de Bonne Dame.','Te voet, bij de fontein van Sainte-Ode.'],a:'Odilon vulde hier zijn kruik voor elke reis. Sindsdien ziet Clémence zo scherp dat ze wandelaars op twee kilometer opmerkt… en zich verstopt voor ze aankomen.'},
   gardien:{ani:'Barnabé de das',obj:'De kist van Odilon',h:['Barnabé koos een plek waar je elke lente een vogel zijn eigen naam hoort herhalen.','Je moet klimmen: vanuit zijn schuilplaats kijk je uit over de Ourthevallei… en een bekende kapel.','Het is geen kerk en geen brug: zoek een hoop rechtopstaande stenen langs een pad, hoog boven de vallei.'],a:'Barnabé noemt zichzelf de echte bewaker van Sainte-Ode. Niemand durfde hem tegen te spreken.'}}},
de:{title:'Schatzsuche',sub:'Die sieben Schätze von Odilon',
  intro:'Vor sehr langer Zeit zog Odilon, ein etwas zerstreuter Hausierer, mit seinem Karren durch die Dörfer von Sainte-Ode. In einer stürmischen Nacht fielen sieben Gegenstände vom Wagen… und sieben Tiere der Gegend beschlossen, sie heimlich zu hüten. Niemand hat sie je gefunden. Manche behaupten sogar, sie seien noch immer da…',
  disc:'Eine für das Spiel erfundene Legende: Odilon und seine Tiere gehören nicht zur echten Geschichte der Gemeinde. Die Orte aber gibt es wirklich!',
  how:'Die Schätze werden nacheinander gefunden: Jeder gefundene Schatz verrät den nächsten. Gesucht wird zu Fuß (Modus „zu Fuß“ auf der Karte), rund um den angegebenen Ort. Je näher, desto heißer! Vor Ort mit dem Handy? Tippe auf „Ich bin vor Ort“.',
  rec:'Die Stoppuhr läuft ab Beginn der Suche. Finde alle acht Schätze und trag deinen Namen in die Tafel der Schatzsucher ein!',
  start:'Schatzsuche starten',prog:n=>`${n} / 7 Schätze gefunden`,hint:'Ein Hinweis',hint2:'Noch ein Hinweis',nohint:'Du hast alle Hinweise.',
  onsite:'📍 Ich bin vor Ort',locating:'Position wird gesucht…',nogeo:'Position auf diesem Gerät nicht verfügbar.',
  far:'Du bist weit weg von Sainte-Ode… die Suche geht auch auf der Karte!',cold:'Brrr… kalt. Der Schatz ist nicht hier.',tepid:'Lauwarm… der Schatz liegt ein paar Kilometer entfernt.',warm:'Warm! Der Schatz ist weniger als 600 m entfernt.',hot:'Heiß! Der Schatz ist ganz nah, such ringsum.',
  hHot:'🔥 Heiß!',hWarm:'♨️ Warm',hTepid:'🌤️ Lauwarm',foot:'🚶 Dieser Schatz wird zu Fuß gesucht: Wechsle beim Ort in den Modus „zu Fuß“.',
  found:'Gefunden!',added:n=>`Zu deiner Sammlung hinzugefügt (${n}/7)`,onsiteB:'vor Ort gefunden',see:'Auf der Karte zeigen',
  next:'Jetzt zu finden',later:'Später',chrono:'Stoppuhr',
  reset:'Ganz von vorn beginnen',sure:'Deine Sammlung und deine Zeit werden gelöscht. Sicher?',yes:'Ja, neu beginnen',no:'Nein',
  replay:'🎬 Film noch einmal ansehen',close:'Schließen',back:'← Zurück',secret:'Geheimer Schatz',hidden:'Noch versteckt',keeper:'Hüter',
  skip:'Überspringen ⏭',accept:'Herausforderung annehmen',cineT:'Die sieben Hüter von Sainte-Ode',cineR:'Die sieben Schätze von Odilon sind endlich vereint…',
  b1:'Ha! Ihr habt die sieben anderen gefunden… Aber ich bin der wahre Hüter von Sainte-Ode!',
  b2:'Die echte Truhe von Odilon habe ich selbst versteckt. Dort oben legt im Frühling ein Vogel seine Eier in fremde Nester und singt seinen eigenen Namen…',
  newq:'Neues geheimes Rätsel',finT:'Die Truhe von Odilon',
  finN:'Die Truhe ist leer… bis auf einen kleinen Zettel von Odilon: „Der wahre Schatz ist der ganze Weg, den du gerade gegangen bist.“ Danke für deinen Besuch in Sainte-Ode, den echten Ardennen. Hinterlass gern eine Nachricht im Gästebuch!',
  dipl:'Ehrenhüter·in von Sainte-Ode',bravo:'Bravo!',done:'Schatzsuche beendet',tap:'Tippe auf einen Schatz, um ihn wieder anzusehen',
  yourT:x=>`Deine Zeit: ${x}`,recT:'Die Schatzsucher',recBtn:'🏆 Die Schatzsucher',recSign:'🏆 Meinen Namen eintragen',
  recForm:'Trag deinen Namen in die Tafel der Schatzsucher ein',nom:'Vorname oder Spitzname',orig:'Dorf, Stadt oder Land (freiwillig)',mot:'Ein kurzes Wort (freiwillig)',
  accord:'Ich bin einverstanden, dass mein Vorname oder Spitzname und meine Zeit nach Prüfung auf der Karte veröffentlicht werden.',send:'Senden',sending:'Wird gesendet…',
  sent:'Danke! Dein Name erscheint nach Prüfung durch das Fremdenverkehrsamt auf der Tafel.',err:'Das Senden hat nicht geklappt. Versuch es später noch einmal.',errR:'Zu viele Einsendungen von dieser Verbindung, versuch es in einer Stunde erneut.',errT:'Diese Zeit wird nicht angenommen: Eine vollständige Suche dauert mindestens 10 Minuten.',errS:'Die Suche ist nicht vollständig: Alle acht Schätze müssen gefunden sein.',
  recEmpty:'Noch niemand… du bist dran!',recOff:'Die Tafel wird in der Online-Version der Karte angezeigt.',loading:'Wird geladen…',ons:'📍 vor Ort',gb:'📖 Gästebuch',
  items:{
   fromage:{ani:'Gaston der Fuchs',obj:'Der singende Käse',h:['Gaston schleicht dort herum, wo gute regionale Produkte verkauft werden.','Im Herzen des Dorfes mit dem Gemeindehaus.','Zu Fuß, rund um den Platz von Amberloup, beim künftigen Fremdenverkehrsamt.'],a:'Dieser Käse summt, wenn man ihn anschneidet. Gaston verrät nicht, welches Lied… man vermutet eine Blasmusik-Melodie.'},
   cle:{ani:'Firmin der Otter',obj:'Der Schlüssel, der nichts öffnet',h:['Firmin liebt das Wasser, das unter alten Steinen singt.','Eine alte Brücke über die Ourthe, in einem Weiler, der mit F beginnt.','Zu Fuß, rund um die Brücke von Fosset.'],a:'Niemand hat je das Schloss zu diesem Schlüssel gefunden. Firmin knackt damit Haselnüsse und findet das schon ganz prima.'},
   cloche:{ani:'Hortense die Eule',obj:'Die Mettenglocke',h:['Hortense schläft tagsüber unter einem spitzen Dach, wo seit Jahrhunderten die Stunden schlagen.','Ihr Dorf ist für einen großen Stein mit Namen bekannt… den Gayet.','Zu Fuß, rund um die Kirche Saint-Ouen in Tillet.'],a:'Diese Glocke läutet jeden Tag ab 6 Uhr morgens zur Mette. Hortense trägt inzwischen einen Gehörschutz! In Tillet kommt niemand zu spät: Wer so früh geweckt wird, kann gar nicht trödeln.'},
   lanterne:{ani:'Léon die Groppe',obj:'Die Laterne der drei Bögen',h:['Léon, ein kleiner Fisch mit dickem Kopf, lebt versteckt unter den Kieseln, dort wo das Wasser unter drei Bögen fließt.','Ein Maler hat diese Brücke 1929 dargestellt. Sie liegt im Osten der Gemeinde.','Zu Fuß, am Ufer, bei der Brücke von Rechrival.'],a:'Die Laterne leuchtet nur für verirrte Wanderer. Léon braucht sie nicht: Eine Groppe lebt unter den Steinen und kennt den Fluss in- und auswendig.'},
   chaudron:{ani:'Achille das Wildschwein',obj:'Der Kessel mit der ewigen Suppe',h:['Achille hütet seinen Schatz beim Schutzheiligen der Bauern.','Ganz im Süden der Gemeinde, nicht weit von einem Bauernhof wie anno dazumal.','Zu Fuß, rund um die Kapelle Saint-Isidore in Magerotte.'],a:'Jeden Abend lässt Achille darin sein Rezept köcheln: Gemüse vom Marais d’Orti und, warum nicht, etwas Gemüse und Pilze vom Hof Ponts du Ciel, ein schönes Stück Lamm vom Hof Menil, das wunderbare Fleisch vom Hof von Julie, ein wenig Käse vom Corti und ein paar Kräuter aus dem Wald. Das Ergebnis: ein Festessen, geteilt mit allen Hütern.'},
   plume:{ani:'Mélanie das Eichhörnchen',obj:'Die Feder, die von selbst schreibt',h:['Mélanie hat eine Kirche gewählt, die gleich zwei Heiligen geweiht ist.','Ein Dorf an der Ourthe, im Norden der Gemeinde.','Zu Fuß, rund um die Kirche von Lavacherie.'],a:'Die Feder schreibt von selbst die Briefe, die man sich nicht abzuschicken traut. Mélanie benutzt sie vor allem für ihren Einkaufszettel: Haselnüsse, Haselnüsse, Haselnüsse.'},
   cruche:{ani:'Clémence die Hirschkuh',obj:'Der Krug von der Quelle',h:['Clémence trinkt aus einer Quelle, die den Augen guttun soll.','Tief im Wald, bei einer Kapelle der Bonne Dame.','Zu Fuß, beim Brunnen Sainte-Ode.'],a:'Odilon füllte hier vor jeder Reise seinen Krug. Seitdem sieht Clémence so scharf, dass sie Wanderer auf zwei Kilometer erkennt… und sich versteckt, bevor sie ankommen.'},
   gardien:{ani:'Barnabé der Dachs',obj:'Die Truhe von Odilon',h:['Barnabé hat einen Ort gewählt, an dem man jeden Frühling einen Vogel seinen eigenen Namen rufen hört.','Man muss hinaufsteigen: Von seinem Versteck aus blickt man über das Ourthetal… und eine bekannte Kapelle.','Es ist weder Kirche noch Brücke: Such einen Haufen aufgerichteter Steine am Rand eines Pfades, hoch über dem Tal.'],a:'Barnabé nennt sich den wahren Hüter von Sainte-Ode. Niemand hat gewagt, ihm zu widersprechen.'}}}};
const L=()=>TX[S.LANG]||TX.fr;
const IT=id=>L().items[id];

/* ---------- sauvegarde locale ---------- */
let st={on:false,found:{},onsite:{},hints:{},phase:'seven',cine:false,t0:0,t1:0,sent:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)st=Object.assign(st,s);}catch(e){}
if(st.on&&!st.t0)st.t0=Date.now();
/* anciennes parties : le chrono ne peut pas commencer après une découverte */
{const f=Object.values(st.found).filter(v=>v>1e12);if(f.length&&st.t0>Math.min(...f))st.t0=Math.min(...f);}
/* chasse terminée dans une ancienne version : on arrête le chrono à la découverte du dernier trésor */
if(st.found.gardien&&!st.t1){st.t1=Math.max(...Object.values(st.found).filter(v=>v>1e12),st.t0);st.phase='done';}
if(st.t1&&st.t1<st.t0)st.t1=st.t0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
const nFound=()=>SPOTS.filter(s=>st.found[s.id]).length;
/* un seul trésor actif à la fois : chaque découverte révèle le suivant */
const cur=()=>st.phase==='seven'?SPOTS.find(s=>!st.found[s.id])||null:st.phase==='guardian'&&!st.found.gardien?GARD:null;
const active=()=>{const c=cur();return c?[c]:[];};
const elapsed=()=>st.t0?((st.t1||Date.now())-st.t0):0;
function fmt(ms){const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');
  return d?`${d} j ${h} h ${p(m)} min`:h?`${h} h ${p(m)} min ${p(x)} s`:`${m} min ${p(x)} s`;}

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
#hunt{position:fixed;right:10px;top:70px;width:min(400px,calc(100% - 20px));max-height:calc(100% - 110px);overflow:auto;z-index:40;display:none}
#hunt h2{font:600 21px/1.15 Fraunces,serif;margin:0 0 2px;padding-right:30px}#hunt h3{font:600 16px Fraunces,serif;margin:12px 0 6px}#hunt .sub{opacity:.7;margin:0 0 8px;font-size:13px}
#hunt .story{font-style:italic;line-height:1.45;margin:8px 0}#hunt .disc{font-size:12px;opacity:.7;margin:6px 0}
#hunt .bar{height:8px;border-radius:6px;background:rgba(0,0,0,.08);overflow:hidden;margin:6px 0 10px}#hunt .bar i{display:block;height:100%;background:linear-gradient(90deg,#f2c14e,#e76f51)}
#hunt .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}#hunt .slot{border:1px solid var(--line);border-radius:12px;padding:6px 2px;text-align:center;cursor:pointer;background:rgba(255,255,255,.5);font:inherit;color:inherit}
#hunt .slot .e{font-size:28px;line-height:1.1;display:block}#hunt .slot small{display:block;font-size:10.5px;line-height:1.15;opacity:.8;min-height:24px}
#hunt .slot.no .e{filter:grayscale(1);opacity:.5}#hunt .slot.now{border:2px solid #f2c14e;background:#fff8e1}#hunt .slot.now .e{filter:none;opacity:1}#hunt .slot.sec{background:linear-gradient(135deg,#fff4cf,#ffe1c4)}
#hunt .acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#hunt .msg{margin:8px 0;padding:7px 10px;border-radius:10px;background:rgba(242,193,78,.18);font-size:14px}
#hunt .hint{margin:6px 0;padding:6px 10px;border-left:3px solid #f2c14e;background:rgba(242,193,78,.1);border-radius:0 8px 8px 0}
#hunt .big{font-size:52px;text-align:center;line-height:1.1}#hunt .badge{display:inline-block;font-size:12px;padding:2px 8px;border-radius:9px;background:#6a994e;color:#fff}
#hunt .chr{font-variant-numeric:tabular-nums;font-weight:600}#hunt ol.rec{padding-left:26px;margin:6px 0}#hunt ol.rec li{margin:4px 0}#hunt ol.rec small{opacity:.7}
#hunt form input[type=text],#hunt form textarea{width:100%;box-sizing:border-box;font:inherit;padding:7px 9px;border:1px solid var(--line);border-radius:9px;margin:4px 0;background:#fff;color:#1d2a1a;-webkit-text-fill-color:#1d2a1a;caret-color:#1d2a1a}#hunt form input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px #fff inset;-webkit-text-fill-color:#1d2a1a}#hunt form ::placeholder{color:#7a8274;-webkit-text-fill-color:#7a8274;opacity:1}#hunt form label{display:flex;gap:6px;font-size:12.5px;margin:6px 0;align-items:flex-start}
#bHunt.busy{opacity:.6}#bHunt.glow .mi{animation:hgl 1.6s ease-in-out infinite}@keyframes hgl{50%{filter:drop-shadow(0 0 6px #f2c14e)}}
#htoast{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.6);opacity:0;z-index:60;text-align:center;pointer-events:none;transition:transform .45s cubic-bezier(.2,1.6,.4,1),opacity .3s;width:min(340px,90vw)}
#htoast.on{transform:translate(-50%,-50%) scale(1);opacity:1}#htoast .e{font-size:64px;line-height:1}#htoast h3{font:600 22px Fraunces,serif;margin:4px 0}
#hheat{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:35;padding:6px 14px;border-radius:20px;font:600 15px system-ui,sans-serif;display:none;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.18);transition:background .4s}
#hcine{position:fixed;inset:0;z-index:80;background:#0b1430;display:none}#hcine canvas{width:100%;height:100%;display:block}
#hcine .ui{position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center;flex-wrap:wrap;gap:10px;padding:0 10px}#hcine .skip{position:absolute;right:14px;top:14px}
#hcine button{font:600 15px system-ui,sans-serif;border:0;border-radius:22px;padding:10px 18px;background:#ffd166;color:#3a2600;cursor:pointer}#hcine .skip{background:rgba(255,255,255,.18);color:#fff}#hcine .ui .lt{background:rgba(255,255,255,.9)}`;
document.head.appendChild(css);
const $=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pan=document.createElement('div');pan.id='hunt';pan.className='card notr';document.body.appendChild(pan);
const toast=document.createElement('div');toast.id='htoast';toast.className='card notr';document.body.appendChild(toast);
const heat=document.createElement('div');heat.id='hheat';heat.className='notr';document.body.appendChild(heat);

/* ---------- petits sons ---------- */
let AC=null;const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;};
function tone(f,t0,d,type='triangle',v=0.12,dest){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+0.015);g.gain.exponentialRampToValueAtTime(0.0008,t0+d);o.connect(g);g.connect(dest||a.destination);o.start(t0);o.stop(t0+d+0.05);}
const NF=n=>440*Math.pow(2,(n-69)/12);
function jingle(){const a=ac();if(!a)return;const t=a.currentTime+0.02;[72,76,79,84].forEach((n,i)=>{tone(NF(n),t+i*0.09,0.5,'triangle',0.13);tone(NF(n+12),t+i*0.09,0.35,'sine',0.05);});}

/* ---------- panneau ---------- */
let view='main',msg='',chrT=0,recCache=null;
function open(){view='main';msg='';draw();pan.style.display='block';}
function close(){pan.style.display='none';}
const spotOf=id=>id==='gardien'?GARD:SPOTS.find(s=>s.id===id);
function recList(){const T=L();if(!S.gb)return `<p class="msg">${esc(T.recOff)}</p>`;
  if(recCache===null){recCache='…';fetch(S.gb+'/messages?type=record').then(r=>{if(!r.ok)throw 0;return r.json();}).then(l=>{recCache=l.filter(m=>m.ms>0).sort((a,b)=>a.ms-b.ms);if(view==='rec')draw();}).catch(()=>{recCache='off';if(view==='rec')draw();});}
  if(recCache==='…')return `<p class="sub">${esc(T.loading)}</p>`;if(recCache==='off')return `<p class="msg">${esc(T.recOff)}</p>`;
  if(!recCache.length)return `<p class="msg">${esc(T.recEmpty)}</p>`;
  return '<ol class="rec">'+recCache.slice(0,30).map((m,i)=>`<li>${i<3?['🥇','🥈','🥉'][i]+' ':''}<b>${esc(m.nom)}</b>${m.origine?` <small>· ${esc(m.origine)}</small>`:''} — <span class="chr">${esc(fmt(m.ms))}</span>${m.onsite?` <small>${esc(T.ons)}</small>`:''}${m.texte?`<br><small>« ${esc(m.texte)} »</small>`:''}</li>`).join('')+'</ol>';}
function draw(){const T=L(),n=nFound();let h=`<button class="btn x" aria-label="${esc(T.close)}">✕</button><h2>🗝️ ${esc(T.title)}</h2><p class="sub">${esc(T.sub)}</p>`;
  if(!st.on){h+=`<p class="story">${esc(T.intro)}</p><p>${esc(T.how)}</p><p>⏱ ${esc(T.rec)}</p><p class="disc">${esc(T.disc)}</p><div class="acts"><button class="btn" data-a="start" aria-pressed="true">▶ ${esc(T.start)}</button><button class="btn" data-a="rec">${esc(T.recBtn)}</button></div>`;}
  else if(view==='rec'){h+=`<button class="btn" data-a="back">${esc(T.back)}</button><h3>${esc(T.recBtn)}</h3>`+recList();}
  else if(view==='sign'){h+=`<button class="btn" data-a="back">${esc(T.back)}</button><h3>${esc(T.recForm)}</h3><p>${esc(T.yourT(fmt(elapsed())))}</p>`;
    h+=!st.found.gardien?`<p class="msg">🔒 ${esc(T.rec)}</p>`:st.sent?`<p class="msg">✅ ${esc(T.sent)}</p>`:`<form id="hform"><input type="text" name="nom" maxlength="60" required placeholder="${esc(T.nom)}"><input type="text" name="origine" maxlength="60" placeholder="${esc(T.orig)}"><textarea name="texte" maxlength="200" rows="2" placeholder="${esc(T.mot)}"></textarea><input name="site" style="display:none" tabindex="-1" autocomplete="off"><label><input type="checkbox" name="accord" required> <span>${esc(T.accord)}</span></label><button class="btn" type="submit" aria-pressed="true">${esc(T.send)}</button> <span class="hs"></span></form>`;}
  else if(view.startsWith('it:')){const id=view.slice(3),sp=spotOf(id),I=IT(id),f=st.found[id],nh=st.hints[id]||0;
    h+=`<button class="btn" data-a="back">${esc(T.back)}</button>`;
    if(f){h+=`<div class="big">${sp.ani}${sp.hat||''} ${sp.obj}</div><h2 style="text-align:center;padding:0">${esc(I.obj)}</h2><p class="sub" style="text-align:center">${esc(T.keeper)} : ${esc(I.ani)}${st.onsite[id]?` · <span class="badge">📍 ${esc(T.onsiteB)}</span>`:''}</p><p class="story">${esc(I.a)}</p><div class="acts"><button class="btn" data-a="see" data-id="${id}">🗺️ ${esc(T.see)}</button>${cur()?`<button class="btn" data-a="it" data-id="${cur().id}" aria-pressed="true">➡ ${esc(T.next)}</button>`:''}</div>`;}
    else{h+=`<div class="big">❔</div><p class="sub" style="text-align:center">${esc(T.next)}</p>`;for(let k=0;k<nh;k++)h+=`<div class="hint">💡 ${esc(I.h[k])}</div>`;
      h+=`<p class="sub">${esc(T.foot)}</p><div class="acts">${nh<3?`<button class="btn" data-a="hint" data-id="${id}">💡 ${esc(nh?T.hint2:T.hint)} (${nh+1}/3)</button>`:''}<button class="btn" data-a="onsite">${esc(T.onsite)}</button></div>`;}}
  else{const done=st.found.gardien,c=cur();
    h+=`<p>⏱ ${esc(T.chrono)} : <span class="chr" id="hchr">${esc(fmt(elapsed()))}</span></p>`;
    if(st.phase==='seven')h+=`<div class="bar"><i style="width:${n/7*100}%"></i></div><p class="sub">${esc(T.prog(n))} · ${esc(T.tap)}</p>`;
    else h+=`<p class="msg">${done?'🏅 '+esc(T.done)+' — '+esc(T.dipl):'🦡 '+esc(T.newq)+' : '+esc(T.b2)}</p>`;
    h+='<div class="grid">';for(const s of SPOTS){const f=st.found[s.id],now=c&&c.id===s.id;h+=`<button class="slot ${f?'':now?'now':'no'}" data-a="${f||now?'it':''}" data-id="${s.id}"><span class="e">${f?s.obj:now?'❔':'🔒'}</span><small>${esc(f?IT(s.id).obj:now?T.next:T.later)}</small></button>`;}
    const g=st.phase!=='seven';h+=`<button class="slot sec ${st.found.gardien?'':g?'now':'no'}" data-a="${g?'it':''}" data-id="gardien"><span class="e">${g?(st.found.gardien?GARD.obj:'❔'):'🔒'}</span><small>${esc(T.secret)}</small></button></div>`;
    if(msg)h+=`<p class="msg">${esc(msg)}</p>`;
    h+=`<div class="acts">${c?`<button class="btn" data-a="it" data-id="${c.id}" aria-pressed="true">💡 ${esc(T.next)}</button><button class="btn" data-a="onsite">${esc(T.onsite)}</button>`:''}${st.cine?`<button class="btn" data-a="replay">${esc(T.replay)}</button>`:''}${done?`<button class="btn" data-a="final">🏅 ${esc(T.dipl)}</button><button class="btn" data-a="sign">${esc(T.recSign)}</button>`:''}<button class="btn" data-a="rec">${esc(T.recBtn)}</button></div>`;
    h+=view==='reset'?`<p class="msg">${esc(T.sure)}</p><div class="acts"><button class="btn" data-a="doreset">${esc(T.yes)}</button><button class="btn" data-a="back">${esc(T.no)}</button></div>`:`<p style="margin-top:12px"><button class="btn" data-a="reset" style="font-size:12px">↺ ${esc(T.reset)}</button></p>`;}
  pan.innerHTML=h;const f=pan.querySelector('#hform');if(f)f.onsubmit=signSubmit;}
setInterval(()=>{const e=document.getElementById('hchr');if(e&&pan.style.display==='block')e.textContent=fmt(elapsed());},1000);
pan.addEventListener('click',e=>{if(e.target.closest('.x')){close();return;}const b=e.target.closest('[data-a]');if(!b||!b.dataset.a)return;const a=b.dataset.a,id=b.dataset.id;
  if(a==='start'){st.on=true;st.t0=Date.now();st.t1=0;save();view='main';glow();}
  else if(a==='it'){view='it:'+id;}
  else if(a==='back'){view='main';}
  else if(a==='rec'){recCache=null;view='rec';}
  else if(a==='sign'){view='sign';}
  else if(a==='hint'){st.hints[id]=Math.min(3,(st.hints[id]||0)+1);save();}
  else if(a==='see'){const sp=spotOf(id);if(S.mode!=='air')S.setMode('air');S.flyTo(sp.x,sp.y,160);if(innerWidth<700)close();return;}
  else if(a==='onsite'){onsite();return;}
  else if(a==='replay'){cine();return;}
  else if(a==='final'){finale();return;}
  else if(a==='reset'){view='reset';}
  else if(a==='doreset'){st={on:true,found:{},onsite:{},hints:{},phase:'seven',cine:false,t0:Date.now(),t1:0,sent:false};save();clearSprites();view='main';msg='';glow();}
  draw();});
async function signSubmit(e){e.preventDefault();const T=L(),f=e.currentTarget,s=f.querySelector('.hs'),b=f.querySelector('button'),fd=new FormData(f);
  if(!fd.get('accord'))return;b.disabled=true;s.textContent=T.sending;
  try{const r=await fetch(S.gb+'/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'record',nom:fd.get('nom'),origine:fd.get('origine'),texte:fd.get('texte'),site:fd.get('site'),accord:true,lang:S.LANG,ms:elapsed(),onsite:[...SPOTS,GARD].every(q=>st.onsite[q.id]),t0:st.t0,t1:st.t1,steps:[...SPOTS,GARD].map(q=>st.found[q.id]||0)})});
    if(r.status===429){s.textContent=T.errR;b.disabled=false;return;}
    if(r.status===400){const j=await r.json().catch(()=>({}));s.textContent=j.error==='temps'?T.errT:j.error==='etapes'?T.errS:T.err;b.disabled=false;return;}
    if(!r.ok)throw 0;st.sent=true;save();draw();}
  catch(err){s.textContent=T.err;b.disabled=false;}}

/* ---------- sur place (GPS) ---------- */
function onsite(){const T=L();if(!navigator.geolocation){msg=T.nogeo;draw();return;}msg=T.locating;view='main';draw();
  navigator.geolocation.getCurrentPosition(p=>{const [x,y]=S.ll2xy(p.coords.latitude,p.coords.longitude),acc=p.coords.accuracy||50;
    const c=cur();if(!c){msg='';draw();return;}const d=Math.hypot(c.hx-x,c.hy-y);
    if(d<Math.max(20,Math.min(acc,45))){msg='';discover(c,true);return;}
    msg=d>15000?T.far:d>3000?T.cold:d>600?T.tepid:d>60?T.warm:T.hot;draw();},
    ()=>{msg=T.nogeo;draw();},{enableHighAccuracy:true,timeout:15000,maximumAge:5000});}

/* ---------- trésor dans la 3D : visible seulement à pied, tout près ---------- */
const SPR=new Map();let tAcc=0,t=0;
const EMF='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function texFor(s){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const gr=g.createRadialGradient(128,128,10,128,128,126);gr.addColorStop(0,'rgba(255,248,210,.95)');gr.addColorStop(.45,s.col+'aa');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
  g.textAlign='center';g.textBaseline='middle';g.font=`120px ${EMF}`;g.fillText(s.ani,128,140);if(s.hat){g.font=`78px ${EMF}`;g.fillText(s.hat,128,86);}g.font=`64px ${EMF}`;g.fillText(s.obj,190,70);
  return new S.THREE.CanvasTexture(c);}
function mkSprite(s){const T3=S.THREE,grp=new T3.Group();const sp=new T3.Sprite(new T3.SpriteMaterial({map:texFor(s),transparent:true,depthWrite:false}));grp.add(sp);
  const sc=document.createElement('canvas');sc.width=sc.height=64;const g=sc.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,230,140,.9)');gr.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const smat=new T3.SpriteMaterial({map:new T3.CanvasTexture(sc),transparent:true,depthWrite:false,blending:T3.AdditiveBlending});const sparks=[];for(let i=0;i<10;i++){const k=new T3.Sprite(smat);k.userData.p=Math.random()*6.28;k.userData.r=0.5+Math.random()*0.6;k.userData.v=0.6+Math.random();grp.add(k);sparks.push(k);}
  grp.userData={s,sp,sparks,base:S.Y(s.hx,s.hy)};grp.position.set(s.hx,grp.userData.base,-s.hy);S.scene.add(grp);SPR.set(s.id,grp);return grp;}
function dropSprite(id){const g=SPR.get(id);if(!g)return;S.scene.remove(g);g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});SPR.delete(id);}
function clearSprites(){for(const id of [...SPR.keys()])dropSprite(id);}
let busy=false,heatK='';
function setHeat(k){if(k===heatK)return;heatK=k;const T=L();if(!k){heat.style.display='none';return;}heat.textContent=T[k];heat.style.background={hHot:'#e76f51',hWarm:'#f4a259',hTepid:'#ffe8a3'}[k];heat.style.color=k==='hTepid'?'#3a2600':'#fff';heat.style.display='block';}
function hook(dt){if(!st.on){setHeat('');return;}t+=dt;
  for(const g of SPR.values()){const u=g.userData,sc=1.5;u.sp.scale.set(sc,sc,1);u.sp.position.y=0.9+Math.sin(t*2.2)*0.12;
    for(const k of u.sparks){const p=k.userData.p+t*k.userData.v,r=sc*k.userData.r;k.position.set(Math.cos(p)*r,0.9+Math.sin(p*1.7)*sc*0.45,Math.sin(p)*r);const s2=sc*0.13*(0.6+0.4*Math.sin(t*5+k.userData.p*3));k.scale.set(s2,s2,1);}}
  if((tAcc+=dt)<0.25||busy)return;tAcc=0;const c=cur();
  if(!c||S.mode!=='walk'){clearSprites();setHeat('');return;}
  const v=S.veh,d=Math.hypot(c.hx-v.x,c.hy-v.y);
  if(d<45&&!SPR.has(c.id))mkSprite(c);else if(d>=55&&SPR.has(c.id))dropSprite(c.id);
  for(const id of [...SPR.keys()])if(id!==c.id)dropSprite(id);
  setHeat(d<15?'hHot':d<50?'hWarm':d<150?'hTepid':'');
  if(d<4.5)discover(c,false);}
S.hooks.push(hook);
function glow(){const b=document.getElementById('bHunt');if(b)b.classList.toggle('glow',st.on&&!st.found.gardien);}

/* ---------- découverte ---------- */
function discover(s,onPlace){if(st.found[s.id])return;busy=true;setHeat('');st.found[s.id]=Date.now();if(onPlace)st.onsite[s.id]=1;const isG=s.id==='gardien';if(isG){st.t1=Date.now();st.phase='done';}save();jingle();glow();
  const g=SPR.get(s.id);if(g){const u=g.userData;let k=0;const up=()=>{k+=0.04;u.sp.material.opacity=Math.max(0,1-k);g.position.y=u.base+k*6;if(k<1)requestAnimationFrame(up);else dropSprite(s.id);};up();}
  const T=L(),I=IT(s.id);
  toast.innerHTML=`<div class="e">${s.ani}${s.hat||''}${s.obj}</div><h3>${esc(T.found)}</h3><p><b>${esc(I.obj)}</b><br><small>${esc(T.keeper)} : ${esc(I.ani)}</small></p><p><small>${esc(isG?T.yourT(fmt(elapsed())):T.added(nFound()))}${onPlace?' · 📍 '+esc(T.onsiteB):''}</small></p>`;
  toast.classList.add('on');setTimeout(()=>{toast.classList.remove('on');busy=false;
    if(isG)finale();
    else if(st.phase==='seven'&&nFound()===7){st.phase='guardian';save();cine();}
    else{view='it:'+s.id;draw();pan.style.display='block';}},2600);}

/* ---------- cinématiques (dessin 2D, léger) ---------- */
const box=document.createElement('div');box.id='hcine';box.className='notr';box.innerHTML='<canvas></canvas><button class="skip"></button><div class="ui"></div>';document.body.appendChild(box);
const cv=box.querySelector('canvas'),cx=cv.getContext('2d');let raf=0,music=null,hadMus=false;
const EM='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const stars=Array.from({length:140},()=>[Math.random(),Math.random()*0.7,Math.random()*1.6+0.4,Math.random()*6.28]);
function sizeCv(){const r=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*r;cv.height=innerHeight*r;cx.setTransform(r,0,0,r,0,0);}
function sky(w,h,tt){const g=cx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1430');g.addColorStop(.6,'#24345f');g.addColorStop(1,'#3d4f7a');cx.fillStyle=g;cx.fillRect(0,0,w,h);
  for(const s of stars){cx.globalAlpha=0.45+0.55*Math.abs(Math.sin(tt*1.3+s[3]));cx.fillStyle='#fff';cx.fillRect(s[0]*w,s[1]*h,s[2],s[2]);}cx.globalAlpha=1;
  cx.fillStyle='#fdf3c4';cx.beginPath();cx.arc(w*0.82,h*0.16,Math.min(w,h)*0.055,0,7);cx.fill();cx.fillStyle='#24345f';cx.beginPath();cx.arc(w*0.82+Math.min(w,h)*0.025,h*0.16-Math.min(w,h)*0.012,Math.min(w,h)*0.05,0,7);cx.fill();
  cx.fillStyle='#1b2a47';cx.beginPath();cx.moveTo(0,h*0.78);for(let x=0;x<=w;x+=w/24)cx.lineTo(x,h*0.74-Math.sin(x/w*7+1)*h*0.035-Math.sin(x/w*17)*h*0.012);cx.lineTo(w,h);cx.lineTo(0,h);cx.fill();
  cx.fillStyle='#15223b';cx.beginPath();cx.moveTo(0,h*0.86);for(let x=0;x<=w;x+=w/30)cx.lineTo(x,h*0.84-Math.sin(x/w*5+3)*h*0.02);cx.lineTo(w,h);cx.lineTo(0,h);cx.fill();
  for(let i=0;i<9;i++){const x=(i+0.3)/9*w,y=h*0.84-Math.sin(x/w*5+3)*h*0.02,s=h*0.06*(0.7+(i*37%10)/20);cx.fillStyle='#0f1a2e';cx.beginPath();cx.moveTo(x,y-s*1.6);cx.lineTo(x-s*0.45,y);cx.lineTo(x+s*0.45,y);cx.fill();}}
function chest(x,y,s,lid,shake,glow){cx.save();cx.translate(x+(shake?Math.sin(performance.now()/28)*shake:0),y);
  if(glow>0){const g=cx.createRadialGradient(0,-s*0.5,0,0,-s*0.5,s*3);g.addColorStop(0,`rgba(255,226,130,${0.85*glow})`);g.addColorStop(1,'rgba(255,226,130,0)');cx.fillStyle=g;cx.fillRect(-s*3,-s*3.5,s*6,s*6);
    cx.save();cx.translate(0,-s*0.55);for(let i=0;i<12;i++){cx.rotate(Math.PI/6);cx.fillStyle=`rgba(255,240,180,${0.22*glow})`;cx.beginPath();cx.moveTo(0,0);cx.lineTo(-s*0.18,-s*4);cx.lineTo(s*0.18,-s*4);cx.fill();}cx.restore();}
  cx.fillStyle='#7a4a24';cx.fillRect(-s,-s*0.9,s*2,s*0.9);cx.fillStyle='#5c3418';for(let k=-1;k<=1;k+=2)cx.fillRect(k*s*0.62-s*0.07,-s*0.9,s*0.14,s*0.9);cx.fillStyle='#d9a441';cx.fillRect(-s,-s*0.9,s*2,s*0.1);cx.fillRect(-s*0.11,-s*0.62,s*0.22,s*0.26);
  cx.save();cx.translate(-s,-s*0.9);cx.rotate(-lid*1.9);cx.fillStyle='#8a5530';cx.beginPath();cx.moveTo(0,0);cx.lineTo(s*2,0);cx.quadraticCurveTo(s*2,-s*0.62,s,-s*0.62);cx.quadraticCurveTo(0,-s*0.62,0,0);cx.fill();cx.fillStyle='#d9a441';cx.fillRect(0,-s*0.06,s*2,s*0.08);cx.restore();cx.restore();}
function emo(ch,x,y,s,rot=0,a=1){cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.rotate(rot);cx.font=`${s}px ${EM}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(ch,0,0);cx.restore();}
function label(txt,x,y,sz,col='#fff',maxW){cx.font=`600 ${sz}px Fraunces,Georgia,serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='rgba(0,0,0,.35)';cx.fillText(txt,x+1,y+2,maxW);cx.fillStyle=col;cx.fillText(txt,x,y,maxW);}
function bubble(txt,x,y,w,a){if(a<=0)return;cx.save();cx.globalAlpha=Math.min(1,a);cx.font=`500 ${Math.max(15,Math.min(22,w/22))}px system-ui,sans-serif`;const words=txt.split(' '),lines=[];let cur='';for(const wd of words){const tt=cur?cur+' '+wd:wd;if(cx.measureText(tt).width>w-30&&cur){lines.push(cur);cur=wd;}else cur=tt;}if(cur)lines.push(cur);
  const lh=Math.max(20,Math.min(28,w/17)),bh=lines.length*lh+24;cx.fillStyle='#fffaf0';cx.strokeStyle='#3a2600';cx.lineWidth=2;cx.beginPath();cx.roundRect?cx.roundRect(x-w/2,y-bh,w,bh,16):cx.rect(x-w/2,y-bh,w,bh);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(x-12,y-1);cx.lineTo(x,y+16);cx.lineTo(x+12,y-1);cx.fill();
  cx.fillStyle='#2b1d0e';cx.textAlign='center';cx.textBaseline='top';lines.forEach((l,i)=>cx.fillText(l,x,y-bh+12+i*lh));cx.restore();}
/* musique de la cinématique : petite valse guillerette, synthétisée */
function playMusic(len){const a=ac();if(!a)return null;const bus=a.createGain();bus.gain.value=0.9;bus.connect(a.destination);const t0=a.currentTime+0.1,bt=0.36;
  const mel=[[76,1],[79,1],[84,1],[83,2],[79,1],[81,1],[79,1],[76,1],[74,2],[71,1],[72,1],[74,1],[76,1],[77,2],[76,1],[74,3],[76,1],[79,1],[84,1],[86,2],[84,1],[83,1],[81,1],[79,1],[81,2],[77,1],[76,1],[74,1],[71,1],[72,3]];
  const ch=[[48,55,64],[43,55,62],[45,57,64],[41,53,60],[48,55,64],[43,55,62],[41,53,60],[43,55,62],[48,55,64],[45,57,64],[41,53,60],[43,55,62],[48,52,60]];
  let tt=t0,end=t0+len;while(tt<end-0.5){let q=tt;for(const [n,d] of mel){if(q>end-0.4)break;tone(NF(n),q,d*bt*0.95,'triangle',0.09,bus);tone(NF(n+12),q,d*bt*0.5,'sine',0.025,bus);q+=d*bt;}
    let b=tt;for(const c of ch){if(b>end-0.4)break;tone(NF(c[0]),b,bt*1.2,'sine',0.11,bus);tone(NF(c[1]),b+bt,bt*0.8,'triangle',0.035,bus);tone(NF(c[2]),b+bt,bt*0.8,'triangle',0.035,bus);tone(NF(c[1]),b+2*bt,bt*0.8,'triangle',0.035,bus);tone(NF(c[2]),b+2*bt,bt*0.8,'triangle',0.035,bus);b+=3*bt;}
    tt=Math.max(q,b);}
  return {bus,stop(f=0.4){try{bus.gain.setTargetAtTime(0,a.currentTime,f/3);setTimeout(()=>bus.disconnect(),f*1500+200);}catch(e){}}};}
function drumroll(t0,d){const a=ac();if(!a)return;const len=a.sampleRate*d,b=a.createBuffer(1,len,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<len;i++){const p=i/a.sampleRate;x[i]=(Math.random()*2-1)*(0.25+0.75*p/d)*(0.6+0.4*Math.sin(p*90));}const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=900;g.gain.value=0.35;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+t0);}
function bell(n){const a=ac();if(!a)return;const t=a.currentTime;tone(NF(n),t,1.2,'sine',0.12);tone(NF(n)*2.76,t,0.5,'sine',0.03);tone(NF(n+19),t,0.7,'triangle',0.02);}
function boom(){const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(40,t+0.5);g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.7);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+0.8);[84,88,91,96].forEach((n,i)=>tone(NF(n),t+0.05+i*0.06,0.9,'triangle',0.08));}
function endCine(){cancelAnimationFrame(raf);raf=0;box.style.display='none';if(music){music.stop();music=null;}removeEventListener('resize',sizeCv);if(hadMus){hadMus=false;S.musStart();}}
function runCine(D,scene,onEnd){const T=L();hadMus=S.musStop()||hadMus;sizeCv();addEventListener('resize',sizeCv);box.style.display='block';const ui=box.querySelector('.ui'),sk=box.querySelector('.skip');ui.innerHTML='';sk.textContent=T.skip;sk.style.display='block';
  const t0=performance.now();let shown=false;const fired=new Set();const ev=(k,at,f)=>{if(!fired.has(k)&&el>=at){fired.add(k);if(!fired.has('skip'))f();}};let el=0;
  const fin=()=>{if(shown)return;shown=true;sk.style.display='none';onEnd(ui);};
  sk.onclick=()=>{el=D;fired.add('skip');fin();};
  const loop=()=>{el=window.HUNT_T!=null?window.HUNT_T:fired.has('skip')?Math.max(el,D):(performance.now()-t0)/1000;scene(el,ev);if(el>=D)fin();raf=requestAnimationFrame(loop);};loop();}
function cine(){st.cine=true;save();close();const T=L();music=playMusic(15.5);const D=21;
  runCine(D,(el,ev)=>{const w=innerWidth,h=innerHeight,m=Math.min(w,h),u=m/100;sky(w,h,el);
    const fade=Math.min(1,el/1.2);const ccx=w/2,ccy=h*0.8,cs=u*9;
    const lid=el<15.4?0:Math.min(1,(el-15.4)/0.35),shake=el>12.4&&el<15.4?(el-12.4)*u*0.9:0,glow=el<15.4?0:Math.max(0,1-(el-15.4)/4)*1+0.25;
    chest(ccx,ccy,cs,lid,shake,glow);
    label(T.cineT,w/2,h*0.09,Math.max(18,u*5.2),'#ffd166',w*0.92);
    SPOTS.forEach((s,i)=>{const at=1.5+i*1.25;ev('b'+i,at,()=>bell([72,74,76,77,79,81,84][i]));if(el<at)return;const k=Math.min(1,(el-at)/0.45),pop=k<1?1+Math.sin(k*Math.PI)*0.35:1;
      const ang=Math.PI*(0.04+0.92*i/6),RX=Math.min(w*(w<h?0.38:0.44),h*0.95),RY=h*0.25;let x=ccx-Math.cos(ang)*RX,y=ccy-cs*0.35-Math.sin(ang)*RY;
      let rot=0,dy=0;if(el>10.6&&el<15.4){dy=-Math.abs(Math.sin((el-10.6)*5+i))*u*2.2;rot=Math.sin((el-10.6)*6+i)*0.12;}if(el>=15.4){const q=Math.min(1,(el-15.4)/0.4);x+=(x-ccx)*0.04*q;rot=(x<ccx?-0.35:0.35)*q*(el<18?1:Math.max(0,1-(el-18)));x+=(x-ccx)*-0.0;}
      const sz=u*9*pop*k;emo(s.obj,x,y+dy-sz*0.78,sz*0.48,0,fade);emo(s.ani,x,y+dy,sz,rot,fade);if(s.hat)emo(s.hat,x,y+dy-sz*0.4,sz*0.62,rot,fade);if(k>=1)label(IT(s.id).ani.split(' ')[0],x,y+sz*0.68+dy,Math.max(11,u*2.4),'#fdf3c4');});
    if(el>10.4&&el<13.5)label(T.cineR,w/2,h*0.18,Math.max(15,u*3.6),'#fff',w*0.9);
    ev('roll',12.3,()=>{if(music){music.stop(0.6);music=null;}drumroll(0,3.1);});ev('boom',15.4,boom);
    if(el>15.4){const k=Math.min(1,(el-15.4)/0.6),bz=u*(6+12*k),by=ccy-cs*0.9-u*9*k-Math.sin(Math.min(1,k)*Math.PI)*u*8;emo(GARD.ani,ccx,by,bz,Math.sin(el*3)*0.08);
      ev('m2',16.2,()=>{music=playMusic(30);});
      const bw=Math.min(w*0.9,520),bY=Math.min(h*0.4,by-bz*0.6);bubble(T.b1,ccx,bY,bw,(el-16.3)*2*(el<19.6?1:Math.max(0,1-(el-19.6)*3)));if(el>19.8)bubble(T.b2,ccx,bY,bw,(el-19.8)*2);}
  },ui=>{ui.innerHTML=`<button>🦡 ${esc(T.accept)}</button>`;ui.firstChild.onclick=()=>{endCine();view='it:gardien';draw();pan.style.display='block';};});}
function finale(){close();const T=L();music=playMusic(26);const conf=Array.from({length:90},()=>[Math.random(),-Math.random()*0.6,Math.random()*0.4+0.6,Math.random()*6.28,['#ffd166','#e76f51','#8fc7e8','#6a994e','#f4a259'][Math.floor(Math.random()*5)]]);
  runCine(9,(el,ev)=>{const w=innerWidth,h=innerHeight,u=Math.min(w,h)/100;sky(w,h,el);const ccx=w/2,ccy=h*0.82,cs=u*9;
    const lid=el<2?0:Math.min(1,(el-2)/0.5);ev('o',2,boom);chest(ccx,ccy,cs,lid,el<2?u*0.5:0,el<2?0.2:1);
    emo(GARD.ani,ccx-cs*1.8,ccy-u*5,u*12,Math.sin(el*2)*0.1);label(T.finT,w/2,h*0.09,Math.max(18,u*5.2),'#ffd166',w*0.92);
    SPOTS.forEach((s,i)=>{const ang=Math.PI*(0.06+0.88*i/6),RX=Math.min(w*(w<h?0.38:0.44),h*0.95);const ax=ccx-Math.cos(ang)*RX,ay=ccy-cs*0.3-Math.sin(ang)*h*0.12+Math.sin(el*4+i)*u;emo(s.ani,ax,ay,u*7);if(s.hat)emo(s.hat,ax,ay-u*2.8,u*4.4);});
    if(el>2.4){const k=Math.min(1,(el-2.4)/0.8),pw=Math.min(w*0.88,560),ph=Math.min(h*0.3,230)*k,px=w/2-pw/2,py=h*0.15;cx.fillStyle='#fbf0d0';cx.strokeStyle='#a07a3a';cx.lineWidth=3;cx.fillRect(px,py,pw,ph);cx.strokeRect(px,py,pw,ph);
      if(k>=1){cx.save();cx.beginPath();cx.rect(px,py,pw,ph);cx.clip();cx.fillStyle='#3a2600';cx.font=`italic 500 ${Math.max(15,Math.min(21,pw/25))}px Georgia,serif`;cx.textAlign='center';cx.textBaseline='top';const words=T.finN.split(' ');let line='',yy=py+16;const lh=Math.max(20,Math.min(28,pw/19));for(const wd of words){const tt=line?line+' '+wd:wd;if(cx.measureText(tt).width>pw-36&&line){cx.fillText(line,w/2,yy);yy+=lh;line=wd;}else line=tt;}cx.fillText(line,w/2,yy);cx.restore();}}
    if(el>2.1)for(const c of conf){const yy=(c[1]+(el-2.1)*0.22*c[2])%1.1;cx.save();cx.translate(c[0]*w,yy*h);cx.rotate(c[3]+el*4*c[2]);cx.fillStyle=c[4];cx.fillRect(-4,-2,8,4);cx.restore();}
    if(el>6.5&&st.t1)label('⏱ '+fmt(st.t1-st.t0),w/2,h*0.15+Math.min(h*0.3,230)+u*12,Math.max(14,u*3.2),'#fff',w*0.9);if(el>6.5)label('🏅 '+T.dipl,w/2,h*0.15+Math.min(h*0.3,230)+u*6,Math.max(16,u*4.2),'#ffd166',w*0.92);
  },ui=>{ui.innerHTML=`<button data-k="sign">${esc(T.recSign)}</button><button class="lt" data-k="gb">${esc(T.gb)}</button><button class="lt" data-k="x">${esc(T.close)}</button>`;
    ui.querySelectorAll('button').forEach(b=>b.onclick=()=>{endCine();const k=b.dataset.k;if(k==='gb'){const g=document.getElementById('bGb');if(g)g.click();return;}view=k==='sign'?'sign':'main';draw();pan.style.display='block';});});}

/* ---------- API ---------- */
window.HUNT={spr:()=>[...SPR.keys()],_S:SPR,open,close,cine,finale,state:()=>st,discover:id=>{const s=id==='gardien'?GARD:SPOTS.find(q=>q.id===id);if(s)discover(s,false);}};
glow();
})();
