import type { Article } from "./article";

export const klimaatNederland: Article = {
  slug: "klimaat-nederland",
  topic: "Klimaat",
  name: "Klimaat van Nederland",
  title: "Klimaat van Nederland: temperatuur en regen per maand",
  description:
    "Hoe warm, nat en zonnig is Nederland? Gemiddelden per maand voor De Bilt over 1991-2020, de verschillen per regio en het verschil tussen weer en klimaat.",
  heading: "Wat voor klimaat heeft Nederland?",
  answer:
    "Nederland heeft een gematigd zeeklimaat: zachte winters, koele zomers en regen in alle maanden. In De Bilt was het over 1991 tot en met 2020 gemiddeld 10,5 graden en viel er ongeveer 855 millimeter regen per jaar. Juli is de warmste maand, januari de koudste en april de droogste.",
  sections: [
    {
      heading: "Hoe warm en nat is het per maand?",
      body: [
        "De tabel laat zien wat normaal is in De Bilt, midden in het land. Normaal betekent hier: het gemiddelde over de dertig jaar van 1991 tot en met 2020. Een losse maand kan daar flink van afwijken.",
        {
          table: {
            caption:
              "Gemiddelden per maand in De Bilt, 1991-2020. Berekend door OpenWeer uit de dagwaarden van het KNMI.",
            head: [
              "Maand",
              "Gemiddeld",
              "Overdag",
              "'s Nachts",
              "Regen",
              "Zon",
            ],
            rows: [
              ["Januari", "3,6 °C", "6,1 °C", "0,9 °C", "71 mm", "67 uur"],
              ["Februari", "3,9 °C", "7,0 °C", "0,7 °C", "63 mm", "90 uur"],
              ["Maart", "6,5 °C", "10,5 °C", "2,4 °C", "58 mm", "139 uur"],
              ["April", "9,9 °C", "14,8 °C", "4,5 °C", "42 mm", "189 uur"],
              ["Mei", "13,4 °C", "18,3 °C", "8,0 °C", "59 mm", "217 uur"],
              ["Juni", "16,1 °C", "20,9 °C", "10,8 °C", "71 mm", "207 uur"],
              ["Juli", "18,2 °C", "23,1 °C", "13,0 °C", "85 mm", "214 uur"],
              ["Augustus", "17,8 °C", "22,9 °C", "12,5 °C", "84 mm", "196 uur"],
              [
                "September",
                "14,7 °C",
                "19,5 °C",
                "10,0 °C",
                "78 mm",
                "153 uur",
              ],
              ["Oktober", "10,9 °C", "14,8 °C", "7,1 °C", "81 mm", "119 uur"],
              ["November", "7,0 °C", "9,9 °C", "3,9 °C", "80 mm", "67 uur"],
              ["December", "4,2 °C", "6,7 °C", "1,6 °C", "84 mm", "56 uur"],
            ],
            rainColumn: 4,
          },
        },
        "Opvallend: de zomer is niet droog. In juli en augustus valt gemiddeld evenveel regen als in december. Het verschil zit in de vorm. In de winter regent het lang en zacht, in de zomer kort en hard.",
      ],
    },
    {
      heading: "Waar in Nederland is het het warmst, natst en zonnigst?",
      body: [
        "De verschillen in ons land zijn klein, maar je merkt ze wel. De zee werkt als een buffer: aan de kust zijn de zomers koeler en de winters zachter dan in het oosten.",
        {
          table: {
            caption:
              "Gemiddelden per jaar, 1991-2020. Berekend door OpenWeer uit de dagwaarden van het KNMI.",
            head: [
              "Station",
              "Temperatuur",
              "Regen",
              "Zon",
              "Zomerse dagen",
              "Vorstdagen",
            ],
            rows: [
              ["De Kooy", "10,5 °C", "787 mm", "1888 uur", "11", "35"],
              ["Leeuwarden", "9,9 °C", "829 mm", "1789 uur", "15", "51"],
              ["Eelde", "9,8 °C", "805 mm", "1683 uur", "24", "63"],
              ["Twente", "10,1 °C", "784 mm", "1685 uur", "32", "67"],
              ["Schiphol", "10,6 °C", "850 mm", "1780 uur", "22", "43"],
              ["De Bilt", "10,5 °C", "855 mm", "1715 uur", "28", "53"],
              ["Rotterdam", "10,7 °C", "882 mm", "1752 uur", "24", "47"],
              ["Vlissingen", "11,2 °C", "759 mm", "1887 uur", "17", "20"],
              ["Eindhoven", "10,7 °C", "749 mm", "1732 uur", "37", "58"],
              ["Maastricht", "10,7 °C", "757 mm", "1696 uur", "36", "51"],
            ],
            rainColumn: 2,
          },
        },
        "Een **zomerse dag** is een dag van 25 graden of warmer. Een **vorstdag** is een dag waarop het ergens in het etmaal vriest. Eindhoven heeft ruim drie keer zoveel zomerse dagen als De Kooy, bij Den Helder. Vlissingen telt juist de minste vorstdagen.",
      ],
    },
    {
      heading: "Wat is het verschil tussen weer en klimaat?",
      body: [
        "**Weer** is wat je nu buiten ziet: een bui, een warme middag, een storm. **Klimaat** is het gemiddelde weer over een lange tijd, meestal dertig jaar, met alles wat daar normaal in voorkomt.",
        "Eén koude winter zegt dus weinig over het klimaat, en één hete zomer ook niet. Pas als het gemiddelde over tientallen jaren verschuift, verandert het klimaat. In Nederland gebeurt dat: lees meer over [klimaatverandering in Nederland](/kennis/klimaatverandering-nederland).",
      ],
    },
    {
      heading: "Wat waren de meest extreme jaren?",
      body: [
        {
          list: [
            "**Koudste jaar:** 1963, met gemiddeld 7,9 graden in De Bilt.",
            "**Natste jaar:** 1998, met 1239,6 millimeter.",
            "**Droogste jaar:** 1921, met 387,3 millimeter.",
            "**Zonnigste jaar:** 2022, met 2208,7 uur zon.",
          ],
        },
        "De tien warmste jaren sinds 1901 vallen allemaal in 2006 of later.",
      ],
    },
    {
      heading: "Wat zegt deze tabel niet?",
      body: [
        "Een gemiddelde is geen verwachting. Dat het in juli normaal 23 graden wordt, zegt niets over jouw zaterdag. Kijk daarvoor op [de radar en de verwachting](/).",
        "De cijfers zijn ook niet geschikt om een trend uit te lezen. Meetplekken en instrumenten zijn in de loop der jaren veranderd, en het KNMI raadt daarom af om deze dagwaarden zo te gebruiken.",
      ],
    },
  ],
  questions: [
    {
      question: "Wat is de natste maand van het jaar in Nederland?",
      answer:
        "In De Bilt valt gemiddeld de meeste regen in juli: 85 millimeter over 1991-2020. Augustus en december zitten daar met 84 millimeter vlak achter. April is met 42 millimeter de droogste maand.",
    },
    {
      question: "Hoeveel tropische dagen heeft Nederland per jaar?",
      answer:
        "In De Bilt waren dat er gemiddeld vijf per jaar over 1991-2020. Een tropische dag is een dag van 30 graden of warmer. In 2026 telde De Bilt er in de zomer elf.",
    },
    {
      question: "Hoeveel dagen per jaar regent het in Nederland?",
      answer:
        "Op ongeveer 132 dagen per jaar valt er in De Bilt minstens 1 millimeter regen, gemiddeld over 1991-2020. Dat is ruim een op de drie dagen.",
    },
  ],
  sources: [
    {
      label: "KNMI: dagwaarden van weerstations",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/daggegevens",
    },
    {
      label: "KNMI: lijst met jaarextremen",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: zomer 2026",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: tropische dagen",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/tropische-dagen",
    },
  ],
  related: ["klimaatverandering-nederland", "hittegolf", "regenradar"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
