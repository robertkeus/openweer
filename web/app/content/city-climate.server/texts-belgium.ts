/** What sets each Belgian city apart. The figures are in figures-belgium.ts. */

import type { Texts } from "~/i18n/languages";
import type { BelgianCity } from "./figures-belgium";

type BelgianTexts = Readonly<Record<BelgianCity, string>>;

const nl: BelgianTexts = {
  brussel:
    "In Ukkel, in het zuiden van Brussel, staat het KMI. Wat daar gemeten wordt, geldt als het officiële weer van België. Regen valt er het hele jaar door: december is met 84 millimeter de natste maand, april met 39 millimeter de droogste. In het centrum blijven zomernachten vaak warmer dan in het groene Ukkel, omdat steen en asfalt de warmte vasthouden.",
  antwerpen:
    "Antwerpen heeft zachte winters en warme zomers: gemiddeld wordt het er op 37 dagen per jaar 25 graden of warmer. De Schelde en de haven liggen dichtbij, maar de zee is te ver weg om een hete dag echt af te koelen. Het meetpunt staat op de luchthaven van Deurne, aan de rand van de stad.",
  gent: "Op 16 augustus 2010 viel er in Melle, net buiten Gent, 98 millimeter regen op één dag. Dat is meer dan er normaal in de hele maand augustus valt. Augustus is er sowieso de natste maand. Toch is er ook veel zon: ruim 2000 uur per jaar.",
  brugge:
    "Brugge ligt ruim tien kilometer van zee. Het dichtstbijzijnde bruikbare meetpunt staat in Middelkerke, aan de kust. Lees de cijfers dus met die afstand in gedachten: op een zomermiddag is het in Brugge vaak warmer dan aan het strand, en in een heldere winternacht koelt het er sneller af.",
  leuven:
    "Tussen Leuven en Brussel ligt de luchthaven van Zaventem, waar het weer dag en nacht wordt gemeten. Op 25 juli 2019 werd het er 40,2 graden. In een gewoon jaar zijn er 35 dagen van 25 graden of meer, en 39 dagen waarop het vriest.",
  hasselt:
    "In Hasselt zijn de verschillen groot. Het meetpunt in Diepenbeek telt 39 dagen per jaar van 25 graden of meer, maar ook 57 dagen met vorst. Dat komt door de afstand tot zee en door de zandgrond van de Kempen, die snel opwarmt en snel afkoelt. In januari 2009 vroor het er ruim 20 graden.",
  kortrijk:
    "Beitem, tussen Kortrijk en Roeselare, kwam op 25 juli 2019 uit op 40,7 graden. Zulke hitte is zeldzaam in het zuiden van West-Vlaanderen. Gewoner is een nat najaar: in november valt gemiddeld 92 millimeter regen, ruim tweeënhalf keer zoveel als in april.",
  oostende:
    "In Oostende wordt het zelden heet: aan de kust zijn er maar 15 dagen per jaar van 25 graden of meer, minder dan de helft van wat Brussel telt. De zee warmt in het voorjaar traag op en houdt de middagen fris. Draait de wind naar het land, dan kan het toch ineens heet worden, zoals op 25 juli 2019: 39,3 graden.",
  luik: "Luik ligt in het dal van de Maas, tussen de hoogten van de Haspengouw en de Ardennen. Het meetpunt staat boven op het plateau, bij de luchthaven van Bierset. Beneden in de stad is het meestal iets warmer, al kan koude lucht in een stille winternacht ook juist in het dal blijven hangen.",
  charleroi:
    "Het meetpunt van Charleroi staat op de luchthaven van Gosselies, hoger dan de stad aan de Samber. Daardoor is het er gemiddeld wat koeler en waait het harder. In februari 2012, tijdens een lange vorstperiode, daalde de temperatuur er tot bijna 17 graden onder nul.",
  namen:
    "Namen ligt waar de Samber in de Maas uitkomt. Het meetpunt staat in Ernage, op het open plateau bij Gembloers. In een heldere nacht met sneeuw kan het daar hard vriezen: op 7 januari 2009 werd het er 21,8 graden onder nul. De zomers zijn er iets koeler dan in Brussel.",
  bergen:
    "Bergen ligt in een vlak dal in Henegouwen, dicht bij de Franse grens. Het meetpunt staat ten noorden van de stad, op de vliegbasis van Chièvres. Warme lucht uit Frankrijk is er snel: gemiddeld wordt het op 37 dagen per jaar 25 graden of warmer. Op 43 dagen vriest het.",
};

const en: BelgianTexts = {
  brussel:
    "The Belgian weather institute is in Uccle, in the south of Brussels. What it measures there counts as the official weather of Belgium. Rain falls all year round: December is the wettest month with 84 millimetres, April the driest with 39. In the centre, summer nights often stay warmer than in leafy Uccle, because stone and asphalt hold the heat.",
  antwerpen:
    "Antwerp has mild winters and warm summers: on average 37 days a year reach 25 degrees or more. The river Scheldt and the port are close, but the sea is too far away to really cool a hot day. The weather station is at Deurne airport, on the edge of the city.",
  gent: "On 16 August 2010, 98 millimetres of rain fell in a single day in Melle, just outside Ghent. That is more than normally falls in the whole of August, which is already the wettest month. There is plenty of sunshine too: more than 2,000 hours a year.",
  brugge:
    "Bruges is just over ten kilometres from the sea. The nearest usable weather station is in Middelkerke, on the coast. Keep that distance in mind when you read the figures: on a summer afternoon Bruges is often warmer than the beach, and on a clear winter night it cools down faster.",
  leuven:
    "Between Leuven and Brussels is Zaventem airport, where the weather is measured day and night. On 25 July 2019 it reached 40.2 degrees there. An ordinary year has 35 days of 25 degrees or more, and 39 days with frost.",
  hasselt:
    "Hasselt has big differences. The weather station in Diepenbeek counts 39 days a year of 25 degrees or more, but also 57 days with frost. That is because of the distance from the sea and the sandy soil of the Campine region, which warms up and cools down quickly. In January 2009 it fell to 20 degrees below zero.",
  kortrijk:
    "Beitem, between Kortrijk and Roeselare, reached 40.7 degrees on 25 July 2019. Heat like that is rare in the south of West Flanders. A wet autumn is more usual: November brings an average of 92 millimetres of rain, more than two and a half times as much as April.",
  oostende:
    "It rarely gets hot in Ostend: the coast has only 15 days a year of 25 degrees or more, less than half of what Brussels counts. The sea warms up slowly in spring and keeps the afternoons fresh. When the wind turns to come from the land it can suddenly get hot, as on 25 July 2019: 39.3 degrees.",
  luik: "Liège lies in the valley of the Meuse, between the Hesbaye plateau and the Ardennes. The weather station is up on the plateau, at Bierset airport. Down in the city it is usually a little warmer, although cold air can also settle in the valley on a calm winter night.",
  charleroi:
    "Charleroi’s weather station is at Gosselies airport, higher than the city on the river Sambre. That makes it a little cooler and windier on average. In February 2012, during a long cold spell, the temperature there fell to almost 17 degrees below zero.",
  namen:
    "Namur is where the Sambre flows into the Meuse. The weather station is in Ernage, on the open plateau near Gembloux. On a clear night with snow it can freeze hard there: on 7 January 2009 it was 21.8 degrees below zero. Summers are slightly cooler than in Brussels.",
  bergen:
    "Mons lies in a flat valley in Hainaut, close to the French border. The weather station is north of the city, at Chièvres air base. Warm air from France gets here quickly: on average 37 days a year reach 25 degrees or more. On 43 days there is frost.",
};

const fr: BelgianTexts = {
  brussel:
    "L’IRM, l’institut météorologique belge, se trouve à Uccle, dans le sud de Bruxelles. Ce qu’il y mesure compte comme la météo officielle de la Belgique. Il pleut toute l’année : décembre est le mois le plus humide avec 84 millimètres, avril le plus sec avec 39. Dans le centre, les nuits d’été restent souvent plus chaudes qu’à Uccle, plus verte, car la pierre et l’asphalte gardent la chaleur.",
  antwerpen:
    "Anvers a des hivers doux et des étés chauds : en moyenne, il fait 25 degrés ou plus 37 jours par an. L’Escaut et le port sont tout près, mais la mer est trop loin pour vraiment rafraîchir une journée très chaude. La station se trouve à l’aéroport de Deurne, au bord de la ville.",
  gent: "Le 16 août 2010, il est tombé 98 millimètres de pluie en une seule journée à Melle, tout près de Gand. C’est plus que la normale de tout le mois d’août, qui est déjà le plus humide de l’année. Le soleil brille beaucoup aussi : plus de 2 000 heures par an.",
  brugge:
    "Bruges se trouve à un peu plus de dix kilomètres de la mer. La station utilisable la plus proche est à Middelkerke, sur la côte. Gardez cette distance en tête en lisant les chiffres : un après-midi d’été, il fait souvent plus chaud à Bruges qu’à la plage, et par une nuit d’hiver claire, l’air s’y refroidit plus vite.",
  leuven:
    "Entre Louvain et Bruxelles se trouve l’aéroport de Zaventem, où la météo est mesurée jour et nuit. Le 25 juillet 2019, il y a fait 40,2 degrés. Une année ordinaire compte 35 jours à 25 degrés ou plus, et 39 jours de gel.",
  hasselt:
    "À Hasselt, les écarts sont grands. La station de Diepenbeek compte 39 jours par an à 25 degrés ou plus, mais aussi 57 jours de gel. C’est dû à la distance de la mer et au sol sableux de la Campine, qui se réchauffe et se refroidit vite. En janvier 2009, il y a fait 20 degrés sous zéro.",
  kortrijk:
    "Beitem, entre Courtrai et Roulers, a atteint 40,7 degrés le 25 juillet 2019. Une telle chaleur est rare dans le sud de la Flandre-Occidentale. Un automne humide est plus courant : il tombe en moyenne 92 millimètres de pluie en novembre, plus de deux fois et demie autant qu’en avril.",
  oostende:
    "Il fait rarement très chaud à Ostende : la côte ne compte que 15 jours par an à 25 degrés ou plus, moins de la moitié qu’à Bruxelles. Au printemps, la mer se réchauffe lentement et garde les après-midi frais. Si le vent se met à venir des terres, la chaleur peut arriver d’un coup, comme le 25 juillet 2019 : 39,3 degrés.",
  luik: "Liège se trouve dans la vallée de la Meuse, entre le plateau de la Hesbaye et l’Ardenne. La station est en haut, sur le plateau, à l’aéroport de Bierset. En bas, en ville, il fait en général un peu plus chaud, même si l’air froid peut aussi stagner dans la vallée par une nuit d’hiver sans vent.",
  charleroi:
    "La station de Charleroi est à l’aéroport de Gosselies, plus haut que la ville au bord de la Sambre. Il y fait donc en moyenne un peu plus frais et le vent y souffle plus fort. En février 2012, pendant une longue période de gel, la température y est descendue à près de 17 degrés sous zéro.",
  namen:
    "Namur se trouve là où la Sambre se jette dans la Meuse. La station est à Ernage, sur le plateau ouvert près de Gembloux. Par une nuit claire avec de la neige, il peut y geler très fort : le 7 janvier 2009, il y a fait 21,8 degrés sous zéro. Les étés sont un peu plus frais qu’à Bruxelles.",
  bergen:
    "Mons se trouve dans une vallée plate du Hainaut, tout près de la frontière française. La station est au nord de la ville, sur la base aérienne de Chièvres. L’air chaud venu de France y arrive vite : en moyenne, il fait 25 degrés ou plus 37 jours par an. Il gèle 43 jours par an.",
};

const de: BelgianTexts = {
  brussel:
    "In Uccle, im Süden von Brüssel, steht das belgische Wetterinstitut KMI. Was dort gemessen wird, gilt als das offizielle Wetter Belgiens. Regen fällt das ganze Jahr: Der Dezember ist mit 84 Millimetern der nasseste Monat, der April mit 39 der trockenste. Im Zentrum bleiben Sommernächte oft wärmer als im grünen Uccle, weil Stein und Asphalt die Wärme halten.",
  antwerpen:
    "Antwerpen hat milde Winter und warme Sommer: Im Schnitt wird es an 37 Tagen im Jahr 25 Grad oder wärmer. Die Schelde und der Hafen sind nah, aber das Meer ist zu weit weg, um einen heißen Tag richtig abzukühlen. Die Messstation steht am Flughafen Deurne, am Rand der Stadt.",
  gent: "Am 16. August 2010 fielen in Melle, gleich außerhalb von Gent, 98 Millimeter Regen an einem einzigen Tag. Das ist mehr als sonst im ganzen August, der ohnehin der nasseste Monat ist. Trotzdem scheint viel Sonne: mehr als 2000 Stunden im Jahr.",
  brugge:
    "Brügge liegt gut zehn Kilometer vom Meer entfernt. Die nächste brauchbare Messstation steht in Middelkerke an der Küste. Lies die Zahlen also mit diesem Abstand im Kopf: An einem Sommernachmittag ist es in Brügge oft wärmer als am Strand, und in einer klaren Winternacht kühlt es dort schneller ab.",
  leuven:
    "Zwischen Löwen und Brüssel liegt der Flughafen Zaventem, wo das Wetter Tag und Nacht gemessen wird. Am 25. Juli 2019 wurden dort 40,2 Grad erreicht. Ein normales Jahr hat 35 Tage mit 25 Grad oder mehr und 39 Tage mit Frost.",
  hasselt:
    "In Hasselt sind die Unterschiede groß. Die Messstation in Diepenbeek zählt 39 Tage im Jahr mit 25 Grad oder mehr, aber auch 57 Tage mit Frost. Das liegt am Abstand zum Meer und am Sandboden der Region Kempen, der sich schnell erwärmt und schnell abkühlt. Im Januar 2009 waren es dort 20 Grad unter null.",
  kortrijk:
    "Beitem, zwischen Kortrijk und Roeselare, kam am 25. Juli 2019 auf 40,7 Grad. Solche Hitze ist im Süden von Westflandern selten. Üblicher ist ein nasser Herbst: Im November fallen im Schnitt 92 Millimeter Regen, mehr als zweieinhalbmal so viel wie im April.",
  oostende:
    "In Ostende wird es selten heiß: An der Küste gibt es nur 15 Tage im Jahr mit 25 Grad oder mehr, weniger als halb so viele wie in Brüssel. Das Meer erwärmt sich im Frühling langsam und hält die Nachmittage frisch. Dreht der Wind und kommt vom Land, kann es plötzlich heiß werden, wie am 25. Juli 2019: 39,3 Grad.",
  luik: "Lüttich liegt im Tal der Maas, zwischen der Hochfläche des Haspengaus und den Ardennen. Die Messstation steht oben auf der Hochfläche, am Flughafen Bierset. Unten in der Stadt ist es meist etwas wärmer, auch wenn sich in einer windstillen Winternacht kalte Luft im Tal sammeln kann.",
  charleroi:
    "Die Messstation von Charleroi steht am Flughafen Gosselies, höher als die Stadt an der Sambre. Deshalb ist es dort im Schnitt etwas kühler und windiger. Im Februar 2012, während einer langen Frostperiode, sank die Temperatur dort auf fast 17 Grad unter null.",
  namen:
    "Namur liegt dort, wo die Sambre in die Maas mündet. Die Messstation steht in Ernage, auf der offenen Hochfläche bei Gembloux. In einer klaren Nacht mit Schnee kann es dort stark frieren: Am 7. Januar 2009 waren es 21,8 Grad unter null. Die Sommer sind etwas kühler als in Brüssel.",
  bergen:
    "Mons liegt in einem flachen Tal im Hennegau, nah an der französischen Grenze. Die Messstation steht nördlich der Stadt, auf dem Militärflugplatz Chièvres. Warme Luft aus Frankreich ist hier schnell da: Im Schnitt wird es an 37 Tagen im Jahr 25 Grad oder wärmer. An 43 Tagen gibt es Frost.",
};

export const BELGIAN_TEXTS: Texts<BelgianTexts> = { nl, en, fr, de };
