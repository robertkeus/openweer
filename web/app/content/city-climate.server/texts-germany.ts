/** What sets each German city apart. The figures are in figures-germany.ts. */

import type { Texts } from "~/i18n/languages";
import type { GermanCity } from "./figures-germany";

type GermanTexts = Readonly<Record<GermanCity, string>>;

const nl: GermanTexts = {
  berlin:
    "Berlijn is vrij droog: in Tempelhof valt gemiddeld 572 millimeter regen per jaar. Als het regent, kan het wel hard gaan. Op 29 juni 2017 viel er 113 millimeter op één dag, ongeveer een vijfde van wat normaal in een heel jaar valt. Het meetpunt staat op het vroegere vliegveld, midden in de stad.",
  hamburg:
    "Hamburg heeft de naam een regenstad te zijn, maar met 771 millimeter per jaar valt er minder dan in München of Essen. De Noordzee houdt de zomers koeler: op 30 dagen per jaar wordt het 25 graden of warmer, in Berlijn op 50. Het meetpunt staat op de luchthaven in Fuhlsbüttel.",
  muenchen:
    "In München is de zomer het natte seizoen. In juni valt gemiddeld 121 millimeter regen, ruim tweeënhalf keer zoveel als in februari. Vaak zijn het onweersbuien die boven de Alpen en het heuvelland ervoor ontstaan. De stad ligt op ruim 500 meter hoogte en telt 73 dagen met vorst per jaar.",
  koeln:
    "Op 14 juli 2021 viel er bij de luchthaven Keulen/Bonn 107 millimeter regen, meer dan normaal in heel juli. Het was de dag van de grote overstromingen aan de Ahr en de Erft. In een gewoon jaar is juli met 87 millimeter ook al de natste maand. De winters zijn zacht, want de stad ligt laag aan de Rijn.",
  frankfurt:
    "Frankfurt is een van de warmste grote steden van Duitsland. Op 60 dagen per jaar wordt het 25 graden of warmer, en op 16 dagen 30 graden of warmer. Op 27 juni 2026 werd het op de luchthaven 41,1 graden. Heuvels zoals de Taunus houden een deel van de regen tegen: er valt 599 millimeter per jaar.",
  stuttgart:
    "Het centrum van Stuttgart ligt in een kom, met heuvels aan bijna alle kanten. Daardoor staat er weinig wind en blijft warme lucht hangen. Het meetpunt op de Schnarrenberg ligt hoger, dus beneden in de stad is het vaak warmer dan de cijfers zeggen. Juli is de natste maand, met 84 millimeter regen.",
  duesseldorf:
    "Düsseldorf heeft een zacht klimaat: het vriest er op 52 dagen per jaar, tegen 90 in Neurenberg. Strenge kou is zeldzaam, maar komt voor. Op 2 januari 1997 daalde de temperatuur op de luchthaven tot 20,8 graden onder nul. Ook hitte kan: op 25 juli 2019 werd het er 40,7 graden.",
  leipzig:
    "Leipzig is een droge stad. Bij de luchthaven Leipzig/Halle valt gemiddeld 532 millimeter regen per jaar, ruim veertig procent minder dan in München. Dat komt onder meer door de Harz: wolken uit het westen verliezen daar al veel regen. Februari is met 25 millimeter de droogste maand.",
  dortmund:
    "Voor Dortmund gebruiken we het meetpunt in Bochum, een kleine twintig kilometer naar het westen. Daar valt gemiddeld 841 millimeter regen per jaar. Juli is met 84 millimeter de natste maand, april met 44 millimeter de droogste. De warmste en koudste dagen ontbreken, omdat er niet voor alle jaren dagwaarden zijn.",
  essen:
    "Essen is natter dan de meeste grote Duitse steden: er valt gemiddeld 925 millimeter regen per jaar, bijna evenveel als in München. Maar hier is niet de zomer het natst: december voert de lijst aan met 94 millimeter. Het vriest op 45 dagen per jaar, half zo vaak als in Neurenberg.",
  bremen:
    "Bremen ligt in het vlakke noorden, dicht genoeg bij de Noordzee om de zachte zeelucht te merken. Het regent er zelden extreem hard: de natste dag sinds 1991 bracht 54 millimeter, een derde van het record van Dresden. Op 33 dagen per jaar wordt het 25 graden of warmer.",
  dresden:
    "Op 12 augustus 2002 viel er in Klotzsche, in het noorden van Dresden, 158 millimeter regen op één dag. Dat is een kwart van wat normaal in een jaar valt. Een paar dagen later stond de Elbe in de stad hoger dan ooit gemeten. In een gewoon jaar is het er juist vrij droog, met 637 millimeter.",
  hannover:
    "In Hannover ontmoeten zeelucht uit het westen en droge lucht uit het oosten elkaar. Het is er gemiddeld 10 graden en op 65 dagen per jaar vriest het. April is met 36 millimeter de droogste maand, juli met 68 millimeter de natste. Op 20 juli 2022 werd het op de luchthaven 39,2 graden.",
  nuernberg:
    "Neurenberg heeft warme zomerdagen en koude nachten. Op 53 dagen per jaar wordt het 25 graden of warmer, maar op 90 dagen vriest het, twee keer zo vaak als in Essen. De zee is ver weg, dus zomer en winter lopen ver uiteen. Op 29 december 1996 werd het 22,4 graden onder nul.",
  muenster:
    "In Münster regent het of de klokken luiden, zeggen ze daar. Toch valt er met 736 millimeter per jaar niet bijzonder veel, minder dan in Hamburg. Uitschieters zijn er wel: op 26 augustus 2010 viel er bij de luchthaven Münster/Osnabrück 140 millimeter op één dag.",
  freiburg:
    "Freiburg ligt in het zuidwesten, tussen de Rijn en het Zwarte Woud. Op 66 dagen per jaar wordt het 25 graden of warmer, ruim twee keer zo vaak als in Hamburg. Op 13 augustus 2003 werd het 40,2 graden. Door de bergen vlakbij regent het ook veel: 887 millimeter per jaar, het meest in mei.",
};

const en: GermanTexts = {
  berlin:
    "Berlin is fairly dry: Tempelhof gets an average of 572 millimetres of rain a year. When it does rain, it can pour. On 29 June 2017, 113 millimetres fell in a single day, about a fifth of what normally falls in a whole year. The weather station is on the former airfield, in the middle of the city.",
  hamburg:
    "Hamburg is known as a rainy city, but with 771 millimetres a year it gets less than Munich or Essen. The North Sea keeps summers cooler: 30 days a year reach 25 degrees or more, against 50 in Berlin. The weather station is at the airport in Fuhlsbüttel.",
  muenchen:
    "In Munich, summer is the wet season. June brings an average of 121 millimetres of rain, more than two and a half times as much as February. These are often thunderstorms that form over the Alps and the hills in front of them. The city lies more than 500 metres above sea level and has 73 days with frost a year.",
  koeln:
    "On 14 July 2021, 107 millimetres of rain fell at Cologne Bonn Airport, more than normally falls in the whole of July. It was the day of the great floods along the rivers Ahr and Erft. In an ordinary year July is already the wettest month, with 87 millimetres. Winters are mild, because the city lies low on the Rhine.",
  frankfurt:
    "Frankfurt is one of the warmest big cities in Germany. On 60 days a year it gets to 25 degrees or more, and on 16 days to 30 degrees or more. On 27 June 2026 the airport reached 41.1 degrees. Hills such as the Taunus hold back some of the rain: 599 millimetres fall in a year.",
  stuttgart:
    "The centre of Stuttgart lies in a basin with hills on almost every side. That leaves little wind, and warm air lingers. The weather station on the Schnarrenberg is higher up, so down in the city it is often warmer than the figures say. July is the wettest month, with 84 millimetres of rain.",
  duesseldorf:
    "Düsseldorf has a mild climate: there is frost on 52 days a year, against 90 in Nuremberg. Severe cold is rare, but it happens. On 2 January 1997 the temperature at the airport fell to 20.8 degrees below zero. Heat is possible too: on 25 July 2019 it reached 40.7 degrees.",
  leipzig:
    "Leipzig is a dry city. Leipzig/Halle Airport gets an average of 532 millimetres of rain a year, over forty per cent less than Munich. One reason is the Harz mountains, where clouds from the west have already lost much of their rain. February is the driest month, with 25 millimetres.",
  dortmund:
    "For Dortmund we use the weather station in Bochum, just under twenty kilometres to the west. It gets an average of 841 millimetres of rain a year. July is the wettest month with 84 millimetres, April the driest with 44. The warmest and coldest days are missing, because there are no daily values for some of the years.",
  essen:
    "Essen is wetter than most big German cities: an average of 925 millimetres of rain falls in a year, almost as much as in Munich. But summer is not the wettest time here: December leads with 94 millimetres. There is frost on 45 days a year, half as many as in Nuremberg.",
  bremen:
    "Bremen lies in the flat north, close enough to the North Sea to feel its mild air. Extreme rain is rare: the wettest day since 1991 brought 54 millimetres, a third of Dresden’s record. On 33 days a year it gets to 25 degrees or more.",
  dresden:
    "On 12 August 2002, 158 millimetres of rain fell in a single day in Klotzsche, in the north of Dresden. That is a quarter of what normally falls in a year. A few days later the Elbe in the city stood higher than ever measured. An ordinary year is in fact fairly dry, with 637 millimetres.",
  hannover:
    "In Hanover, sea air from the west meets dry air from the east. The average temperature is 10 degrees, and there is frost on 65 days a year. April is the driest month with 36 millimetres of rain, July the wettest with 68. On 20 July 2022 the airport reached 39.2 degrees.",
  nuernberg:
    "Nuremberg has warm summer days and cold nights. On 53 days a year it gets to 25 degrees or more, but on 90 days there is frost, twice as many as in Essen. The sea is far away, so summer and winter are far apart. On 29 December 1996 it was 22.4 degrees below zero.",
  muenster:
    "In Münster either it rains or the church bells ring, the locals say. Yet 736 millimetres a year is not especially much, and less than in Hamburg. There are extremes, though: on 26 August 2010, 140 millimetres fell in a single day at Münster Osnabrück Airport.",
  freiburg:
    "Freiburg lies in the south-west, between the Rhine and the Black Forest. On 66 days a year it gets to 25 degrees or more, over twice as many as in Hamburg. On 13 August 2003 it reached 40.2 degrees. The mountains nearby also bring plenty of rain: 887 millimetres a year, most of it in May.",
};

const fr: GermanTexts = {
  berlin:
    "Berlin est une ville plutôt sèche : à Tempelhof, il tombe en moyenne 572 millimètres de pluie par an. Mais quand il pleut, cela peut être très fort. Le 29 juin 2017, il est tombé 113 millimètres en une journée, environ un cinquième de la normale de toute une année. La station se trouve sur l’ancien aéroport, en pleine ville.",
  hamburg:
    "Hambourg a la réputation d’être pluvieuse, mais avec 771 millimètres par an, il y pleut moins qu’à Munich ou à Essen. La mer du Nord garde les étés plus frais : il fait 25 degrés ou plus 30 jours par an, contre 50 à Berlin. La station est à l’aéroport de Fuhlsbüttel.",
  muenchen:
    "À Munich, la saison humide est l’été. En juin, il tombe en moyenne 121 millimètres de pluie, plus de deux fois et demie autant qu’en février. Ce sont souvent des orages qui se forment au-dessus des Alpes et des collines voisines. La ville est à plus de 500 mètres d’altitude et compte 73 jours de gel par an.",
  koeln:
    "Le 14 juillet 2021, il est tombé 107 millimètres de pluie à l’aéroport de Cologne-Bonn, plus que la normale de tout le mois de juillet. C’était le jour des grandes inondations de l’Ahr et de l’Erft. En année ordinaire, juillet est déjà le mois le plus humide, avec 87 millimètres. Les hivers sont doux, car la ville est en plaine, au bord du Rhin.",
  frankfurt:
    "Francfort est l’une des grandes villes les plus chaudes d’Allemagne. Il y fait 25 degrés ou plus 60 jours par an, et 30 degrés ou plus 16 jours par an. Le 27 juin 2026, il a fait 41,1 degrés à l’aéroport. Des hauteurs comme le Taunus retiennent une partie de la pluie : il en tombe 599 millimètres par an.",
  stuttgart:
    "Le centre de Stuttgart se trouve dans une cuvette, entouré de collines presque de tous côtés. Il y a donc peu de vent et l’air chaud y stagne. La station du Schnarrenberg est plus haut : en bas, en ville, il fait souvent plus chaud que ne le disent les chiffres. Juillet est le mois le plus humide, avec 84 millimètres de pluie.",
  duesseldorf:
    "Düsseldorf a un climat doux : il y gèle 52 jours par an, contre 90 à Nuremberg. Le grand froid est rare, mais il existe. Le 2 janvier 1997, la température est descendue à 20,8 degrés sous zéro à l’aéroport. La forte chaleur aussi : le 25 juillet 2019, il y a fait 40,7 degrés.",
  leipzig:
    "Leipzig est une ville sèche. À l’aéroport de Leipzig/Halle, il tombe en moyenne 532 millimètres de pluie par an, plus de quarante pour cent de moins qu’à Munich. C’est dû entre autres au massif du Harz, où les nuages venus de l’ouest perdent déjà beaucoup de pluie. Février est le mois le plus sec, avec 25 millimètres.",
  dortmund:
    "Pour Dortmund, nous utilisons la station de Bochum, à un peu moins de vingt kilomètres à l’ouest. Il y tombe en moyenne 841 millimètres de pluie par an. Juillet est le mois le plus humide avec 84 millimètres, avril le plus sec avec 44. Les jours les plus chauds et les plus froids manquent, car il n’y a pas de valeurs quotidiennes pour toutes les années.",
  essen:
    "Essen est plus humide que la plupart des grandes villes allemandes : il y tombe en moyenne 925 millimètres de pluie par an, presque autant qu’à Munich. Mais ici, l’été n’est pas la saison la plus arrosée : décembre arrive en tête avec 94 millimètres. Il gèle 45 jours par an, deux fois moins qu’à Nuremberg.",
  bremen:
    "Brême se trouve dans la plaine du nord, assez près de la mer du Nord pour en sentir l’air doux. Les pluies extrêmes y sont rares : le jour le plus humide depuis 1991 a apporté 54 millimètres, un tiers du record de Dresde. Il fait 25 degrés ou plus 33 jours par an.",
  dresden:
    "Le 12 août 2002, il est tombé 158 millimètres de pluie en une journée à Klotzsche, dans le nord de Dresde. C’est un quart de la normale de toute une année. Quelques jours plus tard, l’Elbe a atteint dans la ville son plus haut niveau jamais mesuré. Une année ordinaire est au contraire plutôt sèche, avec 637 millimètres.",
  hannover:
    "À Hanovre, l’air marin de l’ouest rencontre l’air sec de l’est. Il y fait en moyenne 10 degrés et il gèle 65 jours par an. Avril est le mois le plus sec avec 36 millimètres de pluie, juillet le plus humide avec 68. Le 20 juillet 2022, il a fait 39,2 degrés à l’aéroport.",
  nuernberg:
    "Nuremberg a des journées d’été chaudes et des nuits froides. Il fait 25 degrés ou plus 53 jours par an, mais il gèle 90 jours par an, deux fois plus qu’à Essen. La mer est loin, et l’écart entre l’été et l’hiver est donc grand. Le 29 décembre 1996, il a fait 22,4 degrés sous zéro.",
  muenster:
    "À Münster, soit il pleut, soit les cloches sonnent, dit-on là-bas. Pourtant, avec 736 millimètres par an, il n’y pleut pas tant que cela, et moins qu’à Hambourg. Il y a tout de même des extrêmes : le 26 août 2010, il est tombé 140 millimètres en une journée à l’aéroport de Münster/Osnabrück.",
  freiburg:
    "Fribourg-en-Brisgau se trouve dans le sud-ouest, entre le Rhin et la Forêt-Noire. Il y fait 25 degrés ou plus 66 jours par an, plus de deux fois plus souvent qu’à Hambourg. Le 13 août 2003, il a fait 40,2 degrés. Les montagnes toutes proches apportent aussi beaucoup de pluie : 887 millimètres par an, surtout en mai.",
};

const de: GermanTexts = {
  berlin:
    "Berlin ist recht trocken: In Tempelhof fallen im Schnitt 572 Millimeter Regen im Jahr. Wenn es regnet, kann es aber heftig werden. Am 29. Juni 2017 fielen 113 Millimeter an einem einzigen Tag, etwa ein Fünftel dessen, was sonst im ganzen Jahr fällt. Die Messstation steht auf dem früheren Flughafen, mitten in der Stadt.",
  hamburg:
    "Hamburg gilt als Regenstadt, aber mit 771 Millimetern im Jahr fällt dort weniger als in München oder Essen. Die Nordsee hält die Sommer kühler: An 30 Tagen im Jahr wird es 25 Grad oder wärmer, in Berlin an 50. Die Messstation steht am Flughafen in Fuhlsbüttel.",
  muenchen:
    "In München ist der Sommer die nasse Jahreszeit. Im Juni fallen im Schnitt 121 Millimeter Regen, mehr als zweieinhalbmal so viel wie im Februar. Oft sind es Gewitter, die über den Alpen und dem Alpenvorland entstehen. Die Stadt liegt gut 500 Meter hoch und hat 73 Frosttage im Jahr.",
  koeln:
    "Am 14. Juli 2021 fielen am Flughafen Köln/Bonn 107 Millimeter Regen, mehr als sonst im ganzen Juli. Es war der Tag der großen Flut an Ahr und Erft. Auch in einem normalen Jahr ist der Juli mit 87 Millimetern der nasseste Monat. Die Winter sind mild, denn die Stadt liegt tief am Rhein.",
  frankfurt:
    "Frankfurt ist eine der wärmsten Großstädte Deutschlands. An 60 Tagen im Jahr wird es 25 Grad oder wärmer, an 16 Tagen 30 Grad oder wärmer. Am 27. Juni 2026 wurden am Flughafen 41,1 Grad erreicht. Höhenzüge wie der Taunus halten einen Teil des Regens ab: Im Jahr fallen 599 Millimeter.",
  stuttgart:
    "Die Stuttgarter Innenstadt liegt in einem Kessel, mit Hügeln an fast allen Seiten. Deshalb weht dort wenig Wind, und warme Luft bleibt stehen. Die Messstation auf dem Schnarrenberg liegt höher, unten in der Stadt ist es also oft wärmer, als die Zahlen sagen. Der Juli ist mit 84 Millimetern Regen der nasseste Monat.",
  duesseldorf:
    "Düsseldorf hat ein mildes Klima: An 52 Tagen im Jahr gibt es Frost, in Nürnberg an 90. Strenge Kälte ist selten, kommt aber vor. Am 2. Januar 1997 sank die Temperatur am Flughafen auf 20,8 Grad unter null. Auch Hitze ist möglich: Am 25. Juli 2019 waren es dort 40,7 Grad.",
  leipzig:
    "Leipzig ist eine trockene Stadt. Am Flughafen Leipzig/Halle fallen im Schnitt 532 Millimeter Regen im Jahr, über vierzig Prozent weniger als in München. Das liegt unter anderem am Harz: Wolken aus dem Westen verlieren dort schon viel Regen. Der Februar ist mit 25 Millimetern der trockenste Monat.",
  dortmund:
    "Für Dortmund nehmen wir die Messstation in Bochum, knapp zwanzig Kilometer weiter westlich. Dort fallen im Schnitt 841 Millimeter Regen im Jahr. Der Juli ist mit 84 Millimetern der nasseste Monat, der April mit 44 der trockenste. Die wärmsten und kältesten Tage fehlen, weil es nicht für alle Jahre Tageswerte gibt.",
  essen:
    "Essen ist nasser als die meisten deutschen Großstädte: Im Schnitt fallen 925 Millimeter Regen im Jahr, fast so viel wie in München. Doch hier ist nicht der Sommer am nassesten: Der Dezember liegt mit 94 Millimetern vorn. Frost gibt es an 45 Tagen im Jahr, halb so oft wie in Nürnberg.",
  bremen:
    "Bremen liegt im flachen Norden, nah genug an der Nordsee, um die milde Meeresluft zu spüren. Extremer Regen ist selten: Der nasseste Tag seit 1991 brachte 54 Millimeter, ein Drittel des Rekords von Dresden. An 33 Tagen im Jahr wird es 25 Grad oder wärmer.",
  dresden:
    "Am 12. August 2002 fielen in Klotzsche, im Norden von Dresden, 158 Millimeter Regen an einem einzigen Tag. Das ist ein Viertel dessen, was sonst in einem Jahr fällt. Wenige Tage später stand die Elbe in der Stadt höher als je zuvor gemessen. Ein normales Jahr ist dagegen eher trocken, mit 637 Millimetern.",
  hannover:
    "In Hannover trifft Meeresluft aus dem Westen auf trockene Luft aus dem Osten. Im Schnitt sind es 10 Grad, und an 65 Tagen im Jahr gibt es Frost. Der April ist mit 36 Millimetern der trockenste Monat, der Juli mit 68 der nasseste. Am 20. Juli 2022 wurden am Flughafen 39,2 Grad erreicht.",
  nuernberg:
    "Nürnberg hat warme Sommertage und kalte Nächte. An 53 Tagen im Jahr wird es 25 Grad oder wärmer, aber an 90 Tagen gibt es Frost, doppelt so oft wie in Essen. Das Meer ist weit weg, deshalb liegen Sommer und Winter weit auseinander. Am 29. Dezember 1996 waren es 22,4 Grad unter null.",
  muenster:
    "In Münster regnet es, oder es läuten die Glocken, sagt man dort. Dabei fällt mit 736 Millimetern im Jahr gar nicht besonders viel, weniger als in Hamburg. Ausreißer gibt es trotzdem: Am 26. August 2010 fielen am Flughafen Münster/Osnabrück 140 Millimeter an einem einzigen Tag.",
  freiburg:
    "Freiburg liegt im Südwesten, zwischen Rhein und Schwarzwald. An 66 Tagen im Jahr wird es 25 Grad oder wärmer, mehr als doppelt so oft wie in Hamburg. Am 13. August 2003 waren es 40,2 Grad. Die nahen Berge bringen auch viel Regen: 887 Millimeter im Jahr, am meisten im Mai.",
};

export const GERMAN_TEXTS: Texts<GermanTexts> = { nl, en, fr, de };
