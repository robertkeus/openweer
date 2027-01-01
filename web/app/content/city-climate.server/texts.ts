/** What sets each city apart, in the reader's words. The figures are in figures.ts. */

import type { Texts } from "~/i18n/languages";
import type { City } from "./figures";

type CityTexts = Readonly<Record<City, string>>;

const nl: CityTexts = {
  amsterdam:
    "Amsterdam ligt dicht bij zee en bij het IJsselmeer. Al dat water dempt de uitersten: warme dagen zijn er minder vaak dan in Brabant, en vorst minder vaak dan in Twente. Augustus is de natste maand, want dan is het zeewater warm en ontstaan er sneller buien langs de kust.",
  rotterdam:
    "Rotterdam is van deze twaalf Nederlandse steden de natste: gemiddeld 882 millimeter per jaar. Vooral in de nazomer trekken buien vanaf de Noordzee het land in. In de haven zelf waait het bovendien harder dan in de wijken verder landinwaarts.",
  "den-haag":
    "Den Haag ligt aan zee, en dat scheelt. Het vriest er weinig, de zon schijnt er vaak en op warme middagen brengt zeewind verkoeling. Een paar kilometer landinwaarts, in Zoetermeer, kan het dan merkbaar warmer zijn. Het meetpunt staat in Hoek van Holland, ook aan de kust.",
  utrecht:
    "Utrecht ligt naast De Bilt, waar het KNMI staat en waar de officiële cijfers van Nederland vandaan komen. Als het journaal zegt dat het een hittegolf is, gaat dat over dit meetpunt. Het weer is er dan ook gemiddeld voor het hele land.",
  eindhoven:
    "Eindhoven heeft van deze twaalf steden de meeste zomerse dagen en de minste regen. De zandgrond rond de stad warmt overdag snel op, maar koelt 's nachts ook snel af. Daardoor vriest het er vaker dan in het westen, terwijl de zomers warmer zijn.",
  groningen:
    "Groningen is van deze twaalf steden gemiddeld de koelste. Koude lucht uit het noorden en oosten komt er in de winter het eerst binnen, en als er ijzel of sneeuw aankomt, is het noorden vaak aan de beurt als de rest al dooit.",
  maastricht:
    "Maastricht ligt ver van zee, in het zuidelijkste puntje van het land. De zomers zijn er warm en het regent er minder dan in het westen. Als het regent, kan het in het heuvelland wel hard gaan: water stroomt van de hellingen naar de dalen en verzamelt zich daar.",
  arnhem:
    "Arnhem ligt aan de rand van de Veluwe. Lucht die tegen de heuvels omhooggaat, laat er extra regen vallen. In december valt er zelfs meer dan in de zomermaanden. Het meetpunt Deelen ligt hoger dan de stad, dus beneden aan de Rijn is het meestal iets warmer.",
  tilburg:
    "Vlak bij Tilburg ligt Gilze-Rijen, waar op 25 juli 2019 de hoogste temperatuur ooit in Nederland is gemeten: 40,7 graden. Ook in een gewone zomer is het er warm, met gemiddeld 35 dagen van 25 graden of meer.",
  leeuwarden:
    "In Leeuwarden wordt het zelden heet: gemiddeld twee tropische dagen per jaar. De Waddenzee is dichtbij en het land is open, dus de wind heeft vrij spel. De warmste dag sinds 1991 was pas in de hittegolf van juni 2026.",
  middelburg:
    "Middelburg heeft de zachtste winters van deze twaalf steden: het vriest er op maar twintig dagen per jaar. Walcheren is bijna helemaal omringd door water, en dat houdt lang warmte vast. Met bijna 1900 uur zon per jaar is het er ook zonniger dan in de meeste andere steden.",
  enschede:
    "Enschede heeft de meeste vorstdagen van deze twaalf steden: 67 per jaar. Ver van zee is het verschil tussen zomer en winter groter. In augustus 2010 viel er in Twente op één dag meer dan 100 millimeter regen, meer dan normaal in een hele maand.",
};

const en: CityTexts = {
  amsterdam:
    "Amsterdam is close to the sea and to the IJsselmeer lake. All that water softens the extremes: warm days are less common than in Brabant in the south, and frost is less common than in Twente in the east. August is the wettest month, because the sea is warm then and showers form more easily along the coast.",
  rotterdam:
    "Rotterdam is the wettest of these twelve Dutch cities, with an average of 882 millimetres a year. Showers move inland from the North Sea, especially in late summer. In the port itself the wind is also stronger than in the districts further inland.",
  "den-haag":
    "The Hague is by the sea, and that makes a difference. There is little frost, plenty of sunshine, and on warm afternoons the sea breeze cools things down. A few kilometres inland, in Zoetermeer, it can be noticeably warmer. The weather station is in Hoek van Holland, also on the coast.",
  utrecht:
    "Utrecht is next to De Bilt, home of KNMI and the place where the official Dutch figures come from. When the news says there is a heatwave, it is about this station. The weather here is also typical of the country as a whole.",
  eindhoven:
    "Of these twelve cities, Eindhoven has the most days of 25 degrees or more and the least rain. The sandy soil around the city warms up quickly by day but also cools down quickly at night. That means more frost than in the west, while the summers are warmer.",
  groningen:
    "Groningen is on average the coolest of these twelve cities. In winter, cold air from the north and east arrives here first, and when glaze ice or snow is on the way, it is often the north’s turn while the rest is already thawing.",
  maastricht:
    "Maastricht is far from the sea, in the southernmost tip of the country. Summers are warm and there is less rain than in the west. When it does rain, it can come down hard in the hills: water runs off the slopes and collects in the valleys.",
  arnhem:
    "Arnhem is on the edge of the Veluwe, a wooded area of low hills. Air that rises against the hills drops extra rain here. December is even wetter than the summer months. The weather station at Deelen is higher than the city, so down by the Rhine it is usually a little warmer.",
  tilburg:
    "Close to Tilburg is Gilze-Rijen, where the highest temperature ever recorded in the Netherlands was measured on 25 July 2019: 40.7 degrees. An ordinary summer is warm here too, with an average of 35 days of 25 degrees or more.",
  leeuwarden:
    "It rarely gets hot in Leeuwarden: an average of two days a year reach 30 degrees. The Wadden Sea is close and the land is open, so the wind has free rein. The hottest day since 1991 only came in the heatwave of June 2026.",
  middelburg:
    "Middelburg has the mildest winters of these twelve cities: there is frost on only twenty days a year. Walcheren, the former island it lies on, is almost surrounded by water, which holds its warmth for a long time. With almost 1,900 hours of sunshine a year it is also sunnier than most of the other cities.",
  enschede:
    "Enschede has the most frost days of these twelve cities: 67 a year. Far from the sea, the difference between summer and winter is larger. In August 2010 more than 100 millimetres of rain fell in Twente in a single day, more than normal for a whole month.",
};

const fr: CityTexts = {
  amsterdam:
    "Amsterdam se trouve près de la mer et du lac d’IJssel. Toute cette eau adoucit les extrêmes : les jours chauds sont moins fréquents que dans le Brabant, au sud, et le gel moins fréquent que dans la Twente, à l’est. Août est le mois le plus humide, car la mer est alors chaude et les averses se forment plus vite le long de la côte.",
  rotterdam:
    "Rotterdam est la plus humide de ces douze villes néerlandaises, avec 882 millimètres par an en moyenne. Surtout à la fin de l’été, des averses arrivent de la mer du Nord. Dans le port, le vent souffle aussi plus fort que dans les quartiers situés plus à l’intérieur.",
  "den-haag":
    "La Haye est au bord de la mer, et cela se sent. Il y gèle peu, le soleil brille souvent et la brise de mer rafraîchit les après-midi chauds. À quelques kilomètres à l’intérieur des terres, à Zoetermeer, il peut alors faire nettement plus chaud. La station de mesure se trouve à Hoek van Holland, elle aussi sur la côte.",
  utrecht:
    "Utrecht est voisine de De Bilt, où se trouve le KNMI et d’où viennent les chiffres officiels des Pays-Bas. Quand le journal néerlandais annonce une vague de chaleur, il s’agit de cette station. Le temps y est d’ailleurs représentatif de tout le pays.",
  eindhoven:
    "De ces douze villes, Eindhoven compte le plus de jours à 25 degrés ou plus et le moins de pluie. Le sol sablonneux autour de la ville se réchauffe vite le jour, mais se refroidit vite aussi la nuit. Il y gèle donc plus souvent que dans l’ouest, alors que les étés sont plus chauds.",
  groningen:
    "Groningue est en moyenne la plus fraîche de ces douze villes. En hiver, l’air froid du nord et de l’est y arrive en premier, et quand du verglas ou de la neige s’annonce, c’est souvent le tour du nord alors que le reste du pays dégèle déjà.",
  maastricht:
    "Maastricht est loin de la mer, à la pointe sud du pays. Les étés y sont chauds et il y pleut moins que dans l’ouest. Quand il pleut, cela peut toutefois tomber fort dans les collines : l’eau dévale les pentes et se rassemble dans les vallées.",
  arnhem:
    "Arnhem se trouve au bord de la Veluwe, une région boisée de collines basses. L’air qui monte contre ces collines y laisse un surplus de pluie. Il tombe même plus d’eau en décembre qu’en été. La station de Deelen est plus haute que la ville : en bas, au bord du Rhin, il fait donc souvent un peu plus chaud.",
  tilburg:
    "Tout près de Tilburg se trouve Gilze-Rijen, où la température la plus élevée jamais relevée aux Pays-Bas a été mesurée le 25 juillet 2019 : 40,7 degrés. Un été ordinaire y est chaud aussi, avec en moyenne 35 jours à 25 degrés ou plus.",
  leeuwarden:
    "À Leeuwarden, il fait rarement très chaud : en moyenne deux jours par an à 30 degrés ou plus. La mer des Wadden est proche et le paysage est ouvert, le vent a donc le champ libre. Le jour le plus chaud depuis 1991 ne date que de la vague de chaleur de juin 2026.",
  middelburg:
    "Middelbourg a les hivers les plus doux de ces douze villes : il n’y gèle que vingt jours par an. L’ancienne île de Walcheren est presque entièrement entourée d’eau, qui garde longtemps la chaleur. Avec près de 1900 heures de soleil par an, elle est aussi plus ensoleillée que la plupart des autres villes.",
  enschede:
    "Enschede compte le plus de jours de gel de ces douze villes : 67 par an. Loin de la mer, l’écart entre l’été et l’hiver est plus grand. En août 2010, il est tombé dans la Twente plus de 100 millimètres de pluie en un seul jour, plus que la normale d’un mois entier.",
};

const de: CityTexts = {
  amsterdam:
    "Amsterdam liegt nah am Meer und am IJsselmeer. Das viele Wasser dämpft die Extreme: Warme Tage sind seltener als in Brabant im Süden und Frost ist seltener als in Twente im Osten. Der August ist der nasseste Monat, denn dann ist das Meer warm und an der Küste entstehen leichter Schauer.",
  rotterdam:
    "Rotterdam ist die nasseste dieser zwölf niederländischen Städte: im Schnitt 882 Millimeter pro Jahr. Vor allem im Spätsommer ziehen Schauer von der Nordsee ins Land. Im Hafen selbst weht der Wind außerdem stärker als in den Vierteln weiter im Landesinneren.",
  "den-haag":
    "Den Haag liegt am Meer, und das merkt man. Es friert selten, die Sonne scheint oft und an warmen Nachmittagen kühlt der Seewind. Ein paar Kilometer landeinwärts, in Zoetermeer, kann es dann spürbar wärmer sein. Die Messstation steht in Hoek van Holland, ebenfalls an der Küste.",
  utrecht:
    "Utrecht liegt neben De Bilt, wo das KNMI sitzt und woher die offiziellen Werte der Niederlande kommen. Wenn die niederländischen Nachrichten eine Hitzewelle melden, geht es um diese Station. Das Wetter ist hier auch typisch für das ganze Land.",
  eindhoven:
    "Eindhoven hat von diesen zwölf Städten die meisten Tage mit 25 Grad oder mehr und den wenigsten Regen. Der Sandboden rund um die Stadt erwärmt sich tagsüber schnell, kühlt nachts aber auch schnell ab. Deshalb friert es hier öfter als im Westen, während die Sommer wärmer sind.",
  groningen:
    "Groningen ist im Schnitt die kühlste dieser zwölf Städte. Kalte Luft aus Norden und Osten kommt hier im Winter zuerst an, und wenn Glatteis oder Schnee naht, trifft es oft den Norden, während es im Rest des Landes schon taut.",
  maastricht:
    "Maastricht liegt weit weg vom Meer, im südlichsten Zipfel des Landes. Die Sommer sind warm und es regnet weniger als im Westen. Wenn es regnet, kann es im Hügelland aber heftig werden: Das Wasser fließt von den Hängen in die Täler und sammelt sich dort.",
  arnhem:
    "Arnhem liegt am Rand der Veluwe, einer waldigen Hügellandschaft. Luft, die an den Hügeln aufsteigt, lässt hier zusätzlichen Regen fallen. Im Dezember fällt sogar mehr als in den Sommermonaten. Die Messstation Deelen liegt höher als die Stadt, unten am Rhein ist es also meist etwas wärmer.",
  tilburg:
    "Ganz in der Nähe von Tilburg liegt Gilze-Rijen, wo am 25. Juli 2019 die höchste je in den Niederlanden gemessene Temperatur erreicht wurde: 40,7 Grad. Auch ein normaler Sommer ist hier warm, mit im Schnitt 35 Tagen mit 25 Grad oder mehr.",
  leeuwarden:
    "In Leeuwarden wird es selten heiß: im Schnitt an zwei Tagen pro Jahr 30 Grad oder mehr. Das Wattenmeer ist nah und das Land ist offen, der Wind hat also freie Bahn. Den wärmsten Tag seit 1991 gab es erst in der Hitzewelle vom Juni 2026.",
  middelburg:
    "Middelburg hat die mildesten Winter dieser zwölf Städte: Es friert nur an zwanzig Tagen im Jahr. Die frühere Insel Walcheren ist fast ganz von Wasser umgeben, und das hält lange die Wärme. Mit fast 1900 Sonnenstunden pro Jahr ist es hier auch sonniger als in den meisten anderen Städten.",
  enschede:
    "Enschede hat die meisten Frosttage dieser zwölf Städte: 67 pro Jahr. Weit weg vom Meer ist der Unterschied zwischen Sommer und Winter größer. Im August 2010 fielen in Twente an einem einzigen Tag mehr als 100 Millimeter Regen, mehr als sonst in einem ganzen Monat.",
};

export const CITY_TEXTS: Texts<CityTexts> = { nl, en, fr, de };
