export type LessonSection = {
  title: string;
  text: string;
};

export type Lesson = {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  duration: string;
  icon: string;
  sections: LessonSection[];
  example?: {
    title: string;
    text: string;
  };
  remember: string[];
};

export const lessons: Lesson[] = [
  {
    id: 'stocks',
    number: 1,
    title: 'Kas ir akcija?',
    shortTitle: 'Akcijas',
    description:
      'Uzzini, ko patiesībā nozīmē nopirkt uzņēmuma akciju.',
    duration: '3 min',
    icon: 'A',

    sections: [
      {
        title: 'Akcija ir daļa no uzņēmuma',
        text:
          'Pērkot akciju, tu iegādājies nelielu daļu no uzņēmuma. Ja uzņēmumam klājas labi un investori to vērtē augstāk, akcijas cena var pieaugt.',
      },
      {
        title: 'Cena var arī samazināties',
        text:
          'Akcijas cena nav garantēta. To ietekmē uzņēmuma rezultāti, ekonomika, investoru gaidas un daudzi citi faktori.',
      },
      {
        title: 'Peļņa nav garantēta',
        text:
          'Tu vari nopelnīt, ja pārdod akciju par augstāku cenu nekā nopirki. Taču vari arī zaudēt, ja tās cena samazinās.',
      },
    ],

    example: {
      title: 'Vienkāršs piemērs',
      text:
        'Tu nopērc 1 akciju par 100 €. Ja tās cena pieaug līdz 110 €, tava pozīcija ir 10 € vērtīgāka. Ja cena nokrīt līdz 90 €, tās vērtība ir par 10 € mazāka.',
    },

    remember: [
      'Akcija ir neliela īpašumtiesību daļa uzņēmumā.',
      'Akcijas cena var gan pieaugt, gan samazināties.',
      'Augstāks iespējamais ienesīgums parasti nozīmē arī risku.',
    ],
  },

  {
    id: 'etf',
    number: 2,
    title: 'Kas ir ETF?',
    shortTitle: 'ETF',
    description:
      'Viens instruments var dot pieeju daudziem uzņēmumiem vienlaikus.',
    duration: '3 min',
    icon: 'E',

    sections: [
      {
        title: 'ETF ir fonds',
        text:
          'ETF jeb biržā tirgots fonds ir ieguldījumu fonds, kura daļas iespējams pirkt un pārdot biržā līdzīgi kā akcijas.',
      },
      {
        title: 'Vienā ETF var būt daudz uzņēmumu',
        text:
          'ETF var ietvert desmitiem, simtiem vai pat tūkstošiem dažādu vērtspapīru. Tāpēc ar vienu pirkumu iespējams iegūt plašāku ieguldījumu sadalījumu.',
      },
      {
        title: 'ETF arī nav bez riska',
        text:
          'ETF vērtība mainās kopā ar tajā esošo ieguldījumu vērtību. Plašs ETF var samazināt atsevišķa uzņēmuma risku, bet tas nevar pilnībā novērst tirgus risku.',
      },
    ],

    example: {
      title: 'Vienkāršs piemērs',
      text:
        'Tā vietā, lai atsevišķi iegādātos vairāku desmitu uzņēmumu akcijas, investors var izvēlēties ETF, kas jau satur daudz dažādu uzņēmumu.',
    },

    remember: [
      'ETF ir fonds, kuru var tirgot biržā.',
      'ETF var apvienot daudzus ieguldījumus vienā instrumentā.',
      'ETF var palīdzēt veidot diversificētāku portfeli.',
    ],
  },

  {
    id: 'risk',
    number: 3,
    title: 'Kas ir ieguldījumu risks?',
    shortTitle: 'Risks',
    description:
      'Kāpēc lielāka iespējamā peļņa nozīmē arī nenoteiktību?',
    duration: '4 min',
    icon: 'R',

    sections: [
      {
        title: 'Risks nozīmē nenoteiktību',
        text:
          'Investējot nav iespējams precīzi zināt nākotnes rezultātu. Ieguldījuma vērtība var pieaugt, bet var arī samazināties.',
      },
      {
        title: 'Cenas svārstās',
        text:
          'Īsā laika periodā tirgus cenas var mainīties ļoti strauji. Šīs cenu izmaiņas bieži sauc par svārstīgumu.',
      },
      {
        title: 'Dažādiem ieguldījumiem ir atšķirīgs risks',
        text:
          'Atsevišķa uzņēmuma akcija var būt ļoti atkarīga no viena uzņēmuma rezultātiem, savukārt plaši diversificēts fonds sadala ieguldījumu starp daudziem uzņēmumiem.',
      },
    ],

    example: {
      title: 'Padomā par simulatoru',
      text:
        'Ja gandrīz visa tava virtuālā nauda ir ieguldīta vienā uzņēmumā, šī uzņēmuma cenas kritums būtiski ietekmēs visu portfeli.',
    },

    remember: [
      'Ieguldījumu rezultāts nav garantēts.',
      'Cenas tirgū nepārtraukti mainās.',
      'Risks jāvērtē kopā ar iespējamo ienesīgumu.',
    ],
  },

  {
    id: 'diversification',
    number: 4,
    title: 'Kas ir diversifikācija?',
    shortTitle: 'Diversifikācija',
    description:
      'Kāpēc visu virtuālo naudu nevajadzētu likt vienā instrumentā?',
    duration: '4 min',
    icon: 'D',

    sections: [
      {
        title: 'Nesalikt visu vienā vietā',
        text:
          'Diversifikācija nozīmē ieguldījumu sadalīšanu starp vairākiem instrumentiem, uzņēmumiem, nozarēm vai tirgiem.',
      },
      {
        title: 'Tā samazina koncentrācijas risku',
        text:
          'Ja viena pozīcija veido ļoti lielu portfeļa daļu, tās cenas izmaiņas spēcīgi ietekmē visu portfeli. Sadalot ieguldījumus, šī atkarība var samazināties.',
      },
      {
        title: 'Diversifikācija nenovērš visu risku',
        text:
          'Arī diversificēts portfelis tirgus krituma laikā var zaudēt vērtību. Diversifikācija palīdz pārvaldīt risku, nevis pilnībā to novērst.',
      },
    ],

    example: {
      title: 'Piemērs',
      text:
        'Ja 90% portfeļa ir vienā akcijā, portfelis ir ļoti koncentrēts. Ja ieguldījumi ir sadalīti starp vairākiem atšķirīgiem instrumentiem, viena uzņēmuma ietekme kļūst mazāka.',
    },

    remember: [
      'Diversifikācija nozīmē sadalīt ieguldījumus.',
      'Liela viena instrumenta koncentrācija palielina risku.',
      'Diversifikācija risku samazina, bet neizslēdz.',
    ],
  },

  {
    id: 'profit-loss',
    number: 5,
    title: 'Peļņa un zaudējumi',
    shortTitle: 'Peļņa un zaudējumi',
    description:
      'Iemācies saprast P/L un atšķirību starp realizētu un nerealizētu rezultātu.',
    duration: '4 min',
    icon: 'P',

    sections: [
      {
        title: 'Ko nozīmē P/L?',
        text:
          'P/L ir saīsinājums no angļu valodas Profit/Loss jeb peļņa vai zaudējumi. Tas parāda, kā mainījusies tava ieguldījuma vērtība.',
      },
      {
        title: 'Nerealizēta peļņa vai zaudējumi',
        text:
          'Kamēr instruments vēl atrodas tavā portfelī, cenas izmaiņu radītais rezultāts ir nerealizēts. Cena vēl var mainīties.',
      },
      {
        title: 'Realizēts rezultāts',
        text:
          'Kad ieguldījumu pārdod, starpība starp pārdošanas cenu un iegādes izmaksām kļūst par realizētu peļņu vai zaudējumiem.',
      },
    ],

    example: {
      title: 'Vienkāršs piemērs',
      text:
        'Tu nopērc akciju par 100 €. Cena palielinās līdz 120 €. Kamēr akciju neesi pārdevis, tev ir 20 € nerealizēta peļņa. Ja to pārdod par 120 €, šis rezultāts kļūst realizēts.',
    },

    remember: [
      'P/L nozīmē peļņu vai zaudējumus.',
      'Atvērtai pozīcijai rezultāts ir nerealizēts.',
      'Pēc pārdošanas rezultāts kļūst realizēts.',
    ],
  },

  {
    id: 'long-term',
    number: 6,
    title: 'Kāpēc svarīgs ir laiks?',
    shortTitle: 'Ilgtermiņš',
    description:
      'Īstermiņa cenu svārstības nav tas pats, kas ilgtermiņa ieguldīšana.',
    duration: '3 min',
    icon: 'L',

    sections: [
      {
        title: 'Tirgus katru dienu kustas',
        text:
          'Akciju cenas dienas, nedēļas un mēneša laikā var ievērojami mainīties. Īss periods var radīt ļoti atšķirīgu priekšstatu par ieguldījuma rezultātu.',
      },
      {
        title: 'Ilgāks periods dod vairāk konteksta',
        text:
          'Ilgtermiņa investors parasti nevērtē ieguldījumu tikai pēc vienas dienas cenu izmaiņām. Svarīgs ir uzņēmuma vai tirgus rezultāts ilgākā laika periodā.',
      },
      {
        title: 'Pacietība nenozīmē garantētu peļņu',
        text:
          'Ilgāks ieguldījuma periods pats par sevi negarantē pozitīvu rezultātu. Arī ilgtermiņā pastāv risks.',
      },
    ],

    example: {
      title: 'Simulatorā',
      text:
        'Ja tava akcija šodien nokrīt par 2%, tas vēl nepasaka, kāds būs tās rezultāts pēc gada. Vienas dienas izmaiņa ir tikai neliela daļa no kopējā stāsta.',
    },

    remember: [
      'Īstermiņā cenas var būt ļoti svārstīgas.',
      'Viena diena neparāda visu ieguldījuma rezultātu.',
      'Arī ilgtermiņa ieguldījumiem saglabājas risks.',
    ],
  },
];

export function getLessonById(
  id: string,
): Lesson | undefined {
  return lessons.find(
    (lesson) => lesson.id === id,
  );
}