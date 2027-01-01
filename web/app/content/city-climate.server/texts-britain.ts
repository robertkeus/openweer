/** What sets each British city apart. The figures are in figures-britain.ts. */

import type { Texts } from "~/i18n/languages";
import type { BritishCity } from "./figures-britain";

type BritishTexts = Readonly<Record<BritishCity, string>>;

const nl: BritishTexts = {
  london:
    "Londen is droger dan veel mensen denken. In Kew Gardens, in het westen van de stad, valt gemiddeld 627 millimeter regen per jaar, ongeveer de helft van wat er in Glasgow valt. Op 114 dagen per jaar valt er minstens 1 millimeter, het minst vaak van de 16 Britse steden op deze site. In juli wordt het overdag gemiddeld 23,8 graden, warmer dan in alle andere.",
  birmingham:
    "Birmingham ligt midden in Engeland, ver van zee. De regen is er vrij gelijk over het jaar verdeeld: van 51 millimeter in maart tot 84 millimeter in december. Op 133 dagen per jaar valt er 1 millimeter of meer. Het meetpunt staat bij de tuin Winterbourne van de universiteit, zo’n drie kilometer van het centrum.",
  manchester:
    "Manchester heeft de naam een regenstad te zijn. Dat ligt vooral aan hoe vaak het regent: op 156 dagen per jaar, tegen 114 in Londen. Met 868 millimeter per jaar valt er veel minder dan in Cardiff. Deze cijfers komen uit Woodford, zo’n 17 kilometer ten zuiden van het centrum. In Rochdale, dichter bij de heuvels van de Pennines, valt 1197 millimeter.",
  glasgow:
    "Glasgow is de natste van de 16 Britse steden op deze site. In Paisley, net ten westen van de stad, valt gemiddeld 1263 millimeter regen per jaar, verdeeld over 174 dagen. Dat is bijna om de dag. December spant de kroon met 161 millimeter. In april is het met 66 millimeter het droogst.",
  edinburgh:
    "Edinburgh en Glasgow liggen nog geen 70 kilometer uit elkaar, maar in Edinburgh regent het veel minder: 728 millimeter per jaar in de botanische tuin, tegen 1263 bij Glasgow. De meeste regen komt uit het westen en valt daar als eerste. April is met 41 millimeter de droogste maand, oktober met 76 millimeter de natste.",
  liverpool:
    "In Liverpool houdt de zee de winters zacht. In Crosby, aan de kust ten noorden van de stad, vriest het op 28 dagen per jaar, tegen 40 bij Manchester. De natste maanden zijn oktober met 90 millimeter en december met 92. April is met 50 millimeter het droogst. Zonuren zijn er van dit meetpunt niet.",
  leeds:
    "Leeds ligt tussen de heuvels van de Pennines en het vlakke land in het oosten, en dat merk je aan de regen. In Church Fenton, aan de lage kant, valt 620 millimeter per jaar. In Bingley, in de heuvels aan de andere kant van de stad, is het 1057 millimeter. De cijfers hier zijn die van Church Fenton, zo’n 23 kilometer van Leeds. De stad zelf zit ertussenin.",
  bristol:
    "Bristol is een van de zonnigere Britse steden, met 1658 uur zon per jaar. Het regent er ook flink: 819 millimeter per jaar, met oktober tot en met januari als natste maanden. April is met 48 millimeter het droogst. Het meetpunt staat in Filton, aan de noordkant van de stad.",
  sheffield:
    "Sheffield ligt aan de oostrand van de Pennines. Er valt 832 millimeter regen per jaar, zo’n 200 meer dan in Londen. Vorst komt minder voor dan je misschien denkt: op 28 dagen per jaar, tegen 48 in Church Fenton bij Leeds. Mei is met 55 millimeter de droogste maand. Het meetpunt staat vlak bij het centrum.",
  cardiff:
    "Van de Britse steden op deze site krijgt alleen Glasgow meer regen dan Cardiff. In Bute Park, midden in de stad, valt 1203 millimeter per jaar. In december is dat 140 millimeter, bijna twee keer zoveel als de 72 van april. Toch schijnt de zon er met 1573 uur per jaar vaker dan in Birmingham of Manchester.",
  belfast:
    "Belfast heeft zachte winters en koele zomers. In januari wordt het overdag gemiddeld 8,2 graden, ongeveer zoals in Bristol. In juli is het 19,7 graden, vier graden minder dan in Londen. Het regent er op 156 dagen per jaar, even vaak als in Manchester. November is met 102 millimeter de natste maand.",
  newcastle:
    "Newcastle is de droogste van de Britse steden op deze site. In Tynemouth, waar de rivier de Tyne in zee uitkomt, valt 608 millimeter regen per jaar. De Noordzee houdt de zomer koel, met gemiddeld 18,4 graden overdag in juli. Vriezen doet het er op maar 18 dagen per jaar. In Durham, verder landinwaarts, zijn dat er 47.",
  nottingham:
    "In Nottingham, in de Engelse Midlands, valt 716 millimeter regen per jaar. Oktober is met 72 millimeter de natste en maart met 46 de droogste. In juli wordt het overdag gemiddeld 21,5 graden, in januari 6,9. Het meetpunt staat in Watnall, ten noordwesten van de stad.",
  southampton:
    "Southampton is de warmste van de Britse steden op deze site, met gemiddeld 11,7 graden over het hele jaar. De zomers zijn er droog: in juli valt 44 millimeter regen, nog niet de helft van de 100 in november. De zon schijnt er 1706 uur per jaar. Het meetpunt staat in Mayflower Park, aan het water.",
  plymouth:
    "Vorst is zeldzaam in Plymouth: op 13 dagen per jaar bij Mount Batten aan de kust, tegen 42 in Londen. Met 1732 uur zon per jaar is het ook de zonnigste Britse stad op deze site. Droog is het niet, want er valt 1038 millimeter regen per jaar. In december is dat met 125 millimeter ruim twee keer zoveel als in mei.",
  aberdeen:
    "Aberdeen is de koelste van de Britse steden op deze site, met gemiddeld 8,8 graden over het jaar en 49 dagen met vorst. Er valt 833 millimeter regen per jaar, ongeveer een derde minder dan bij Glasgow. Oktober is met 100 millimeter de natste maand. Het meetpunt staat in Dyce, bij de luchthaven.",
};

const en: BritishTexts = {
  london:
    "London is drier than many people think. Kew Gardens, in the west of the city, gets an average of 627 millimetres of rain a year, about half of what falls in Glasgow. On 114 days a year there is at least 1 millimetre, the fewest of the 16 British cities on this site. In July the average high is 23.8 degrees, warmer than in any of the others.",
  birmingham:
    "Birmingham is in the middle of England, far from the sea. Rain is spread fairly evenly over the year: from 51 millimetres in March to 84 millimetres in December. On 133 days a year, 1 millimetre or more falls. The weather station is at the university’s Winterbourne garden, about three kilometres from the centre.",
  manchester:
    "Manchester is known as a rainy city. That is mostly because of how often it rains: on 156 days a year, against 114 in London. At 868 millimetres a year, it gets much less than Cardiff. These figures come from Woodford, about 17 kilometres south of the centre. Rochdale, closer to the Pennine hills, gets 1197 millimetres.",
  glasgow:
    "Glasgow is the wettest of the 16 British cities on this site. Paisley, just west of the city, gets an average of 1263 millimetres of rain a year, spread over 174 days. That is almost every other day. December tops the list with 161 millimetres. April is the driest month, with 66 millimetres.",
  edinburgh:
    "Edinburgh and Glasgow are less than 70 kilometres apart, but Edinburgh gets far less rain: 728 millimetres a year at the Royal Botanic Garden, against 1263 near Glasgow. Most rain comes in from the west and falls there first. April is the driest month with 41 millimetres, October the wettest with 76 millimetres.",
  liverpool:
    "In Liverpool the sea keeps winters mild. Crosby, on the coast north of the city, has frost on 28 days a year, against 40 near Manchester. The wettest months are October with 90 millimetres and December with 92. April is the driest, with 50 millimetres. There are no hours of sunshine for this station.",
  leeds:
    "Leeds lies between the Pennine hills and the flat land to the east, and the rain shows it. Church Fenton, on the low side, gets 620 millimetres a year. In Bingley, in the hills on the other side of the city, it is 1057 millimetres. The figures here are those of Church Fenton, about 23 kilometres from Leeds. The city itself is somewhere in between.",
  bristol:
    "Bristol is one of the sunnier British cities, with 1658 hours of sunshine a year. It also gets plenty of rain: 819 millimetres a year, with October to January as the wettest months. April is the driest, with 48 millimetres. The weather station is in Filton, on the north side of the city.",
  sheffield:
    "Sheffield lies on the eastern edge of the Pennines. It gets 832 millimetres of rain a year, about 200 more than London. Frost is less common than you might think: 28 days a year, against 48 in Church Fenton near Leeds. May is the driest month, with 55 millimetres. The weather station is close to the centre.",
  cardiff:
    "Of the British cities on this site, only Glasgow gets more rain than Cardiff. Bute Park, in the middle of the city, gets 1203 millimetres a year. December brings 140 millimetres, almost twice the 72 of April. Even so, with 1573 hours a year Cardiff gets more sunshine than Birmingham or Manchester.",
  belfast:
    "Belfast has mild winters and cool summers. In January the average high is 8.2 degrees, about the same as in Bristol. In July it is 19.7 degrees, four degrees less than in London. It rains on 156 days a year, as often as in Manchester. November is the wettest month, with 102 millimetres.",
  newcastle:
    "Newcastle is the driest of the British cities on this site. Tynemouth, where the River Tyne meets the sea, gets 608 millimetres of rain a year. The North Sea keeps summers cool, with an average high of 18.4 degrees in July. There is frost on only 18 days a year. Durham, further inland, has 47.",
  nottingham:
    "Nottingham, in the English Midlands, gets 716 millimetres of rain a year. October is the wettest with 72 millimetres and March the driest with 46. In July the average high is 21.5 degrees, in January 6.9. The weather station is in Watnall, north-west of the city.",
  southampton:
    "Southampton is the warmest of the British cities on this site, with an average of 11.7 degrees over the whole year. Summers are dry: 44 millimetres of rain falls in July, less than half of the 100 in November. The sun shines for 1706 hours a year. The weather station is in Mayflower Park, by the water.",
  plymouth:
    "Frost is rare in Plymouth: 13 days a year at Mount Batten on the coast, against 42 in London. With 1732 hours of sunshine a year, it is also the sunniest British city on this site. It isn’t dry, though, with 1038 millimetres of rain a year. December, with 125 millimetres, gets more than twice as much as May.",
  aberdeen:
    "Aberdeen is the coolest of the British cities on this site, with an average of 8.8 degrees over the year and 49 days with frost. It gets 833 millimetres of rain a year, about a third less than near Glasgow. October is the wettest month, with 100 millimetres. The weather station is in Dyce, by the airport.",
};

const fr: BritishTexts = {
  london:
    "Londres est plus sèche qu’on ne le croit. À Kew Gardens, dans l’ouest de la ville, il tombe en moyenne 627 millimètres de pluie par an, environ la moitié de ce que reçoit Glasgow. Il y a 114 jours par an avec au moins 1 millimètre, le chiffre le plus bas des 16 villes britanniques de ce site. En juillet, il fait en moyenne 23,8 degrés au plus chaud de la journée, plus que dans toutes les autres.",
  birmingham:
    "Birmingham se trouve au centre de l’Angleterre, loin de la mer. La pluie y est assez bien répartie sur l’année : de 51 millimètres en mars à 84 millimètres en décembre. Il y a 133 jours par an avec 1 millimètre ou plus. La station se trouve au jardin Winterbourne de l’université, à environ trois kilomètres du centre.",
  manchester:
    "Manchester a la réputation d’être une ville pluvieuse. C’est surtout parce qu’il y pleut souvent : 156 jours par an, contre 114 à Londres. Avec 868 millimètres par an, il y tombe bien moins de pluie qu’à Cardiff. Ces chiffres viennent de Woodford, à environ 17 kilomètres au sud du centre. À Rochdale, plus près des collines des Pennines, il tombe 1197 millimètres.",
  glasgow:
    "Glasgow est la plus arrosée des 16 villes britanniques de ce site. À Paisley, juste à l’ouest de la ville, il tombe en moyenne 1263 millimètres de pluie par an, répartis sur 174 jours. C’est presque un jour sur deux. Décembre arrive en tête avec 161 millimètres. Avril est le mois le plus sec, avec 66 millimètres.",
  edinburgh:
    "Moins de 70 kilomètres séparent Édimbourg de Glasgow, mais il pleut bien moins à Édimbourg : 728 millimètres par an au jardin botanique, contre 1263 près de Glasgow. La pluie vient le plus souvent de l’ouest et tombe d’abord là-bas. Avril est le mois le plus sec avec 41 millimètres, octobre le plus humide avec 76 millimètres.",
  liverpool:
    "À Liverpool, la mer adoucit les hivers. À Crosby, sur la côte au nord de la ville, il gèle 28 jours par an, contre 40 près de Manchester. Les mois les plus humides sont octobre avec 90 millimètres et décembre avec 92. Avril est le plus sec, avec 50 millimètres. Les heures de soleil manquent pour cette station.",
  leeds:
    "Leeds se trouve entre les collines des Pennines et la plaine à l’est, et la pluie s’en ressent. À Church Fenton, côté plaine, il tombe 620 millimètres par an. À Bingley, dans les collines de l’autre côté de la ville, c’est 1057 millimètres. Les chiffres donnés ici sont ceux de Church Fenton, à environ 23 kilomètres de Leeds. La ville se situe entre les deux.",
  bristol:
    "Bristol est l’une des villes britanniques les plus ensoleillées, avec 1658 heures de soleil par an. Il y pleut aussi beaucoup : 819 millimètres par an, surtout d’octobre à janvier. Avril est le mois le plus sec, avec 48 millimètres. La station se trouve à Filton, au nord de la ville.",
  sheffield:
    "Sheffield se trouve sur le bord oriental des Pennines. Il y tombe 832 millimètres de pluie par an, environ 200 de plus qu’à Londres. Le gel y est plus rare qu’on ne le pense : 28 jours par an, contre 48 à Church Fenton, près de Leeds. Mai est le mois le plus sec, avec 55 millimètres. La station est toute proche du centre.",
  cardiff:
    "Parmi les villes britanniques de ce site, seule Glasgow reçoit plus de pluie que Cardiff. À Bute Park, en pleine ville, il en tombe 1203 millimètres par an. Décembre en apporte 140, presque deux fois plus que les 72 d’avril. Pourtant, avec 1573 heures par an, le soleil y brille plus qu’à Birmingham ou à Manchester.",
  belfast:
    "Belfast a des hivers doux et des étés frais. En janvier, il fait en moyenne 8,2 degrés au plus chaud de la journée, à peu près comme à Bristol. En juillet, c’est 19,7 degrés, quatre de moins qu’à Londres. Il pleut 156 jours par an, aussi souvent qu’à Manchester. Novembre est le mois le plus humide, avec 102 millimètres.",
  newcastle:
    "Newcastle est la plus sèche des villes britanniques de ce site. À Tynemouth, où la Tyne se jette dans la mer, il tombe 608 millimètres de pluie par an. La mer du Nord garde les étés frais, avec 18,4 degrés en moyenne au plus chaud de la journée en juillet. Il ne gèle que 18 jours par an. À Durham, plus loin de la mer, c’est 47.",
  nottingham:
    "À Nottingham, dans les Midlands anglais, il tombe 716 millimètres de pluie par an. Octobre est le mois le plus humide avec 72 millimètres et mars le plus sec avec 46. En juillet, il fait en moyenne 21,5 degrés au plus chaud de la journée, en janvier 6,9. La station se trouve à Watnall, au nord-ouest de la ville.",
  southampton:
    "Southampton est la plus chaude des villes britanniques de ce site, avec 11,7 degrés en moyenne sur l’année. Les étés y sont secs : il tombe 44 millimètres de pluie en juillet, moins de la moitié des 100 de novembre. Le soleil brille 1706 heures par an. La station se trouve à Mayflower Park, au bord de l’eau.",
  plymouth:
    "Le gel est rare à Plymouth : 13 jours par an à Mount Batten, sur la côte, contre 42 à Londres. Avec 1732 heures de soleil par an, c’est aussi la ville britannique la plus ensoleillée de ce site. Elle n’est pas sèche pour autant : il y tombe 1038 millimètres de pluie par an. Décembre, avec 125 millimètres, en reçoit plus du double de mai.",
  aberdeen:
    "Aberdeen est la plus fraîche des villes britanniques de ce site, avec 8,8 degrés en moyenne sur l’année et 49 jours de gel. Il y tombe 833 millimètres de pluie par an, environ un tiers de moins que près de Glasgow. Octobre est le mois le plus humide, avec 100 millimètres. La station se trouve à Dyce, près de l’aéroport.",
};

const de: BritishTexts = {
  london:
    "London ist trockener, als viele denken. In Kew Gardens im Westen der Stadt fallen im Schnitt 627 Millimeter Regen pro Jahr, etwa halb so viel wie in Glasgow. An 114 Tagen im Jahr ist es mindestens 1 Millimeter, so selten wie in keiner anderen der 16 britischen Städte auf dieser Website. Im Juli liegt die Höchsttemperatur im Schnitt bei 23,8 Grad, auch das ist der Spitzenwert.",
  birmingham:
    "Birmingham liegt mitten in England, weit weg vom Meer. Der Regen verteilt sich recht gleichmäßig über das Jahr: von 51 Millimetern im März bis 84 Millimeter im Dezember. An 133 Tagen im Jahr fällt 1 Millimeter oder mehr. Die Messstation steht am Garten Winterbourne der Universität, rund drei Kilometer vom Zentrum entfernt.",
  manchester:
    "Manchester gilt als Regenstadt. Das liegt vor allem daran, wie oft es regnet: an 156 Tagen im Jahr, in London sind es 114. Mit 868 Millimetern pro Jahr fällt deutlich weniger als in Cardiff. Die Werte stammen aus Woodford, rund 17 Kilometer südlich des Zentrums. In Rochdale, näher an den Hügeln der Pennines, fallen 1197 Millimeter.",
  glasgow:
    "Glasgow ist die nasseste der 16 britischen Städte auf dieser Website. In Paisley, gleich westlich der Stadt, fallen im Schnitt 1263 Millimeter Regen pro Jahr, verteilt auf 174 Tage. Das ist fast jeder zweite Tag. Der Dezember liegt mit 161 Millimetern vorn. Am trockensten ist der April mit 66 Millimetern.",
  edinburgh:
    "Edinburgh und Glasgow liegen keine 70 Kilometer auseinander, aber in Edinburgh regnet es viel weniger: 728 Millimeter pro Jahr im Botanischen Garten, bei Glasgow sind es 1263. Der meiste Regen kommt aus dem Westen und fällt dort zuerst. Der April ist mit 41 Millimetern der trockenste Monat, der Oktober mit 76 Millimetern der nasseste.",
  liverpool:
    "In Liverpool sorgt das Meer für milde Winter. In Crosby, an der Küste nördlich der Stadt, gibt es an 28 Tagen im Jahr Frost, bei Manchester an 40. Die nassesten Monate sind der Oktober mit 90 Millimetern und der Dezember mit 92. Am trockensten ist der April mit 50 Millimetern. Sonnenstunden gibt es für diese Station nicht.",
  leeds:
    "Leeds liegt zwischen den Hügeln der Pennines und dem flachen Land im Osten, und das zeigt sich beim Regen. In Church Fenton, auf der flachen Seite, fallen 620 Millimeter pro Jahr. In Bingley, in den Hügeln auf der anderen Seite der Stadt, sind es 1057 Millimeter. Die Werte hier stammen aus Church Fenton, rund 23 Kilometer von Leeds entfernt. Die Stadt selbst liegt dazwischen.",
  bristol:
    "Bristol gehört zu den sonnigeren britischen Städten, mit 1658 Sonnenstunden pro Jahr. Es regnet aber auch kräftig: 819 Millimeter pro Jahr, am meisten von Oktober bis Januar. Am trockensten ist der April mit 48 Millimetern. Die Messstation steht in Filton, im Norden der Stadt.",
  sheffield:
    "Sheffield liegt am Ostrand der Pennines. Pro Jahr fallen 832 Millimeter Regen, rund 200 mehr als in London. Frost ist seltener, als man denken könnte: an 28 Tagen im Jahr, in Church Fenton bei Leeds sind es 48. Der Mai ist mit 55 Millimetern der trockenste Monat. Die Messstation steht nahe am Zentrum.",
  cardiff:
    "Von den britischen Städten auf dieser Website bekommt nur Glasgow mehr Regen als Cardiff. Im Bute Park, mitten in der Stadt, fallen 1203 Millimeter pro Jahr. Im Dezember sind es 140 Millimeter, fast doppelt so viel wie die 72 im April. Trotzdem scheint die Sonne mit 1573 Stunden pro Jahr länger als in Birmingham oder Manchester.",
  belfast:
    "Belfast hat milde Winter und kühle Sommer. Im Januar liegt die Höchsttemperatur im Schnitt bei 8,2 Grad, ähnlich wie in Bristol. Im Juli sind es 19,7 Grad, vier Grad weniger als in London. Es regnet an 156 Tagen im Jahr, so oft wie in Manchester. Der November ist mit 102 Millimetern der nasseste Monat.",
  newcastle:
    "Newcastle ist die trockenste der britischen Städte auf dieser Website. In Tynemouth, wo der Tyne ins Meer mündet, fallen 608 Millimeter Regen pro Jahr. Die Nordsee hält die Sommer kühl, mit einer Höchsttemperatur von durchschnittlich 18,4 Grad im Juli. Frost gibt es nur an 18 Tagen im Jahr. In Durham, weiter im Landesinneren, sind es 47.",
  nottingham:
    "In Nottingham, in den englischen Midlands, fallen 716 Millimeter Regen pro Jahr. Der Oktober ist mit 72 Millimetern der nasseste Monat, der März mit 46 der trockenste. Im Juli liegt die Höchsttemperatur im Schnitt bei 21,5 Grad, im Januar bei 6,9. Die Messstation steht in Watnall, nordwestlich der Stadt.",
  southampton:
    "Southampton ist die wärmste der britischen Städte auf dieser Website, mit durchschnittlich 11,7 Grad über das ganze Jahr. Die Sommer sind trocken: Im Juli fallen 44 Millimeter Regen, weniger als die Hälfte der 100 im November. Die Sonne scheint 1706 Stunden im Jahr. Die Messstation steht im Mayflower Park, direkt am Wasser.",
  plymouth:
    "Frost ist in Plymouth selten: an 13 Tagen im Jahr in Mount Batten an der Küste, in London sind es 42. Mit 1732 Sonnenstunden pro Jahr ist es auch die sonnigste britische Stadt auf dieser Website. Trocken ist es trotzdem nicht, denn es fallen 1038 Millimeter Regen pro Jahr. Im Dezember ist es mit 125 Millimetern mehr als doppelt so viel wie im Mai.",
  aberdeen:
    "Aberdeen ist die kühlste der britischen Städte auf dieser Website, mit durchschnittlich 8,8 Grad über das Jahr und 49 Tagen mit Frost. Es fallen 833 Millimeter Regen pro Jahr, etwa ein Drittel weniger als bei Glasgow. Der Oktober ist mit 100 Millimetern der nasseste Monat. Die Messstation steht in Dyce, am Flughafen.",
};

export const BRITISH_TEXTS: Texts<BritishTexts> = { nl, en, fr, de };
