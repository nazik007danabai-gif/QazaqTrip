export type Lang = "ru" | "kk" | "en";
export type L = Record<Lang, string>;
export type Category = "nature" | "history" | "architecture" | "active" | "culture";
export type RegionId = "almaty" | "astana" | "shymkent" | "turkestan" | "mangistau" | "burabay";

export const CATEGORIES: Category[] = ["nature", "history", "architecture", "active", "culture"];

const l = (ru: string, kk: string, en: string): L => ({ ru, kk, en });

export const photo = (file: string) => `${import.meta.env.BASE_URL}photos/${file}`;

export interface Region {
  id: RegionId;
  name: L;
  tagline: L;
  center: [number, number];
  img: string;
  /** approximate guesthouse / mid hotel room per night, KZT */
  lodging: number;
  /** approximate food per person per day, KZT */
  food: number;
  /** approximate local transport per person per day, KZT */
  transport: number;
  freeDay: L;
  gettingThere: L;
}

export const REGIONS: Region[] = [
  {
    id: "almaty", name: l("Алматы", "Алматы", "Almaty"),
    tagline: l("Горы, озёра и каньоны в часе-трёх от города", "Қаладан бір-үш сағаттағы таулар, көлдер мен шатқалдар", "Mountains, lakes and canyons one to three hours away"),
    center: [43.238, 76.945], img: "almaty.jpg", lodging: 16000, food: 8000, transport: 2500,
    freeDay: l("Свободный день: прогулка по парку 28 гвардейцев-панфиловцев, Зелёный базар и кофейни на Панфилова.", "Бос күн: 28 панфиловшылар саябағы, Көк базар және Панфилов көшесіндегі кофеханалар.", "Free day: stroll Panfilov Park, the Green Bazaar and the cafés on Panfilov Street."),
    gettingThere: l("Международный аэропорт, поезда Тальго из Астаны (~14 ч). По городу — метро, автобусы Onay и такси.", "Халықаралық әуежай, Астанадан Тальго пойызы (~14 сағ). Қалада — метро, Onay автобустары және такси.", "International airport, Talgo trains from Astana (~14 h). In town: metro, Onay buses and taxis."),
  },
  {
    id: "astana", name: l("Астана", "Астана", "Astana"),
    tagline: l("Футуристичная столица посреди степи", "Дала төріндегі болашақ астанасы", "A futuristic capital in the middle of the steppe"),
    center: [51.128, 71.43], img: "baiterek.jpg", lodging: 17000, food: 8500, transport: 2000,
    freeDay: l("Свободный день: набережная Есиля, Ботанический сад и вечерний Нұрлы жол.", "Бос күн: Есіл жағалауы, Ботаникалық бақ және кешкі Нұрлы жол.", "Free day: the Esil embankment, the Botanical Garden and the evening Nurly Zhol boulevard."),
    gettingThere: l("Аэропорт Нурсултан Назарбаев, ж/д вокзалы Нурлы жол и Астана-1. По городу — автобусы и LRT.", "Нұрсұлтан Назарбаев әуежайы, Нұрлы жол және Астана-1 вокзалдары. Қалада — автобус пен LRT.", "Nursultan Nazarbayev airport, Nurly Zhol and Astana-1 rail stations. In town: buses and the LRT."),
  },
  {
    id: "shymkent", name: l("Шымкент", "Шымкент", "Shymkent"),
    tagline: l("Тёплый юг, базары и предгорья Таласского Алатау", "Жылы оңтүстік, базарлар және Талас Алатауының бөктері", "Warm south, bazaars and the Talas Alatau foothills"),
    center: [42.317, 69.596], img: "shympark.jpg", lodging: 12000, food: 6000, transport: 1500,
    freeDay: l("Свободный день: Центральный рынок, дендропарк и ужин с шашлыком у фонтанов.", "Бос күн: Орталық базар, дендросаябақ және субұрқақ жанында кешкі ас.", "Free day: the Central Bazaar, the dendropark and a shashlik dinner by the fountains."),
    gettingThere: l("Аэропорт Шымкента, поезда из Алматы и Астаны. Внутри — автобусы и недорогое такси.", "Шымкент әуежайы, Алматы мен Астанадан пойыздар. Қалада — автобус және арзан такси.", "Shymkent airport, trains from Almaty and Astana. Locally: buses and inexpensive taxis."),
  },
  {
    id: "turkestan", name: l("Туркестан", "Түркістан", "Turkestan"),
    tagline: l("Духовная столица тюркского мира", "Түркі әлемінің рухани астанасы", "The spiritual capital of the Turkic world"),
    center: [43.297, 68.27], img: "yasawi.jpg", lodging: 13000, food: 6000, transport: 1500,
    freeDay: l("Свободный день: вечерняя прогулка по Керуен-сараю, восточный базар и чайхана.", "Бос күн: Керуен-сарайда кешкі серуен, шығыс базары және шайхана.", "Free day: an evening walk around Keruen-Saray, the bazaar and a chaikhana."),
    gettingThere: l("Новый аэропорт Туркестана, поезда через станцию Туркестан, автобусы из Шымкента (~2,5 ч).", "Түркістан әуежайы, Түркістан станциясы арқылы пойыздар, Шымкенттен автобустар (~2,5 сағ).", "Turkestan airport, trains via Turkestan station, buses from Shymkent (~2.5 h)."),
  },
  {
    id: "mangistau", name: l("Мангистау", "Маңғыстау", "Mangystau"),
    tagline: l("Меловые долины, подземные мечети и Каспий", "Бор аңғарлары, жерасты мешіттері және Каспий", "Chalk valleys, underground mosques and the Caspian"),
    center: [43.65, 51.17], img: "bozzhyra.jpg", lodging: 15000, food: 7500, transport: 4000,
    freeDay: l("Свободный день в Актау: набережная Каспия, закат на скалистом берегу и рыбный рынок.", "Ақтаудағы бос күн: Каспий жағалауы, жартасты жағадағы күн батуы және балық базары.", "Free day in Aktau: the Caspian promenade, sunset on the rocky shore and the fish market."),
    gettingThere: l("Аэропорт Актау. В пустынные долины — только внедорожник с водителем, дороги грунтовые.", "Ақтау әуежайы. Шөлді аңғарларға тек жүргізушісі бар жол талғамайтын көлікпен.", "Aktau airport. Desert valleys require a 4x4 with a driver: roads are unpaved."),
  },
  {
    id: "burabay", name: l("Бурабай", "Бурабай", "Burabay"),
    tagline: l("Сосновые леса и гранитные скалы у озёр", "Көл жағасындағы қарағай мен гранит жартастар", "Pine forests and granite cliffs above clear lakes"),
    center: [53.084, 70.31], img: "burabay.jpg", lodging: 18000, food: 8000, transport: 2000,
    freeDay: l("Свободный день: тропа вокруг озера, отдых на пляже и баня в гостевом доме.", "Бос күн: көлді айнала соқпақ, жағажайда демалу және қонақүйдегі монша.", "Free day: the lakeside trail, a beach afternoon and a banya at your guesthouse."),
    gettingThere: l("Поезд или автобус из Астаны до Щучинска (~3–4 ч), далее такси 20 минут.", "Астанадан Щучинскіге пойыз не автобус (~3–4 сағ), әрі қарай 20 минут такси.", "Train or bus from Astana to Shchuchinsk (~3–4 h), then a 20-minute taxi."),
  },
];

export interface Place {
  id: string;
  img: string;
  region: RegionId;
  categories: Category[];
  lat: number;
  lng: number;
  /** approximate cost per person, KZT — entry and/or typical local transfer. Not a verified tariff. */
  cost: number;
  /** typical visit duration, hours (>= 6 means it takes a full day) */
  hours: number;
  months: number[];
  name: L;
  area: L;
  desc: L;
  history: L;
  features: L[];
  season: L;
  costNote: L;
}

export const PLACES: Place[] = [
  {
    id: "charyn", img: "charyn.jpg", region: "almaty", categories: ["nature", "active"], lat: 43.3533, lng: 79.0806, cost: 15000, hours: 9, months: [4, 5, 6, 9, 10],
    name: l("Чарынский каньон", "Шарын шатқалы", "Charyn Canyon"),
    area: l("Алматинская область, ~200 км от Алматы", "Алматы облысы, Алматыдан ~200 км", "Almaty Region, ~200 km from Almaty"),
    desc: l("Красные стены каньона высотой до 300 метров и знаменитая Долина замков — словно кусок Аризоны в Семиречье.", "Биіктігі 300 метрге жететін қызыл қабырғалар мен атақты Қамалдар аңғары — Жетісудағы Аризона іспетті.", "Red canyon walls up to 300 m high and the famous Valley of Castles — a slice of Arizona in Zhetysu."),
    history: l("Каньон формировался около 12 миллионов лет рекой Чарын. С 2004 года — часть Чарынского национального парка, где сохраняется реликтовая ясеневая роща.", "Шатқалды Шарын өзені шамамен 12 миллион жыл қалыптастырған. 2004 жылдан бастап Шарын ұлттық паркінің бөлігі, мұнда реликті шаған тоғайы сақталған.", "The Charyn River carved the canyon over about 12 million years. Since 2004 it has been part of Charyn National Park, which protects a relict ash grove."),
    features: [l("Пешая тропа по Долине замков ~3 км", "Қамалдар аңғары бойымен ~3 км соқпақ", "~3 km trail through the Valley of Castles"), l("Смотровые площадки на закате", "Күн батқандағы көру алаңдары", "Sunset viewpoints"), l("Эко-юрты у реки", "Өзен жағасындағы эко-киіз үйлер", "Eco-yurts by the river")],
    season: l("Апрель–июнь и сентябрь–октябрь", "Сәуір–маусым және қыркүйек–қазан", "April–June and September–October"),
    costNote: l("экосбор + доля в трансфере", "экоалым + трансфер үлесі", "eco-fee + share of transfer"),
  },
  {
    id: "kaindy", img: "kaindy.jpg", region: "almaty", categories: ["nature", "active"], lat: 42.9853, lng: 78.4655, cost: 18000, hours: 8, months: [6, 7, 8, 9],
    name: l("Озеро Каинды", "Қайыңды көлі", "Lake Kaindy"),
    area: l("Кольсайский нацпарк, ~280 км от Алматы", "Көлсай ұлттық паркі, Алматыдан ~280 км", "Kolsai National Park, ~280 km from Almaty"),
    desc: l("Бирюзовое озеро, из воды которого поднимаются стволы затопленных елей. Одно из самых узнаваемых мест страны.", "Суынан су басқан шыршалардың діңдері көтеріліп тұрған көгілдір көл. Еліміздің ең танымал жерлерінің бірі.", "A turquoise lake with the trunks of drowned spruces rising from the water — one of the country's most recognisable sights."),
    history: l("Озеро появилось после Кеминского землетрясения 1911 года: обвал перегородил ущелье, и вода затопила еловый лес.", "Көл 1911 жылғы Кемин жер сілкінісінен кейін пайда болды: опырылған тау шатқалды бөгеп, шыршалы орманды су басты.", "The lake formed after the 1911 Kemin earthquake, when a landslide dammed the gorge and flooded a spruce forest."),
    features: [l("Подъём на внедорожнике по ущелью", "Шатқал бойымен жол талғамайтын көлікпен көтерілу", "4x4 ride up the gorge"), l("Зимний дайвинг подо льдом", "Мұз астында қысқы дайвинг", "Winter ice diving"), l("Удобно совместить с Кольсаем", "Көлсаймен біріктіруге ыңғайлы", "Easy to combine with Kolsai")],
    season: l("Июнь–сентябрь", "Маусым–қыркүйек", "June–September"),
    costNote: l("экосбор + внедорожник", "экоалым + көлік", "eco-fee + 4x4"),
  },
  {
    id: "kolsai", img: "kolsai.jpg", region: "almaty", categories: ["nature", "active"], lat: 42.9339, lng: 78.3236, cost: 18000, hours: 9, months: [6, 7, 8, 9],
    name: l("Кольсайские озёра", "Көлсай көлдері", "Kolsai Lakes"),
    area: l("Райымбекский район, ~300 км от Алматы", "Райымбек ауданы, Алматыдан ~300 км", "Raiymbek District, ~300 km from Almaty"),
    desc: l("Каскад из трёх горных озёр среди тянь-шаньских елей. Нижнее доступно для всех, к среднему ведёт тропа через лес.", "Тянь-Шань шыршалары арасындағы үш таулы көлдің сатысы. Төменгісіне бәрі жете алады, ортаңғысына орман арқылы соқпақ апарады.", "A cascade of three mountain lakes among Tian Shan spruces. The lower one is easy; a forest trail leads to the middle lake."),
    history: l("Озёра называют «жемчужинами Северного Тянь-Шаня». Национальный парк создан в 2007 году для охраны лесов и ирбиса.", "Көлдерді «Солтүстік Тянь-Шаньның інжулері» деп атайды. Ұлттық парк 2007 жылы орман мен ілбісті қорғау үшін құрылды.", "Known as the 'pearls of the Northern Tian Shan'. The national park was founded in 2007 to protect forests and snow leopards."),
    features: [l("Тропа к среднему озеру ~8 км", "Ортаңғы көлге ~8 км соқпақ", "~8 km trail to the middle lake"), l("Прокат лодок на нижнем озере", "Төменгі көлде қайық жалдау", "Boat rental on the lower lake"), l("Гостевые дома в Саты", "Саты ауылындағы қонақ үйлер", "Guesthouses in Saty village")],
    season: l("Июнь–сентябрь", "Маусым–қыркүйек", "June–September"),
    costNote: l("экосбор + трансфер", "экоалым + трансфер", "eco-fee + transfer"),
  },
  {
    id: "medeu", img: "medeu.jpg", region: "almaty", categories: ["active", "architecture"], lat: 43.1575, lng: 77.059, cost: 3500, hours: 3, months: [1, 2, 3, 6, 7, 8, 9, 12],
    name: l("Медеу", "Медеу", "Medeu"),
    area: l("Ущелье Медеу, 15 км от центра Алматы", "Медеу шатқалы, Алматы орталығынан 15 км", "Medeu Gorge, 15 km from central Almaty"),
    desc: l("Высокогорный каток на высоте 1691 м с видом на ели и плотину. Летом — старт прогулок к лестнице в 842 ступени.", "1691 м биіктіктегі тау мұз айдыны. Жазда — 842 сатылы баспалдаққа серуеннің бастауы.", "A high-altitude skating rink at 1,691 m surrounded by spruces. In summer it is the start of walks up the 842-step stairway."),
    history: l("Каток открыт в 1972 году. На его льду было установлено более 120 мировых рекордов по конькобежному спорту.", "Мұз айдыны 1972 жылы ашылды. Оның мұзында конькимен жүгіруден 120-дан астам әлемдік рекорд орнатылған.", "Opened in 1972; more than 120 speed-skating world records have been set on its ice."),
    features: [l("Массовое катание вечером", "Кешкі жаппай сырғанау", "Evening public skating"), l("Лестница к плотине — 842 ступени", "Бөгетке 842 сатылы баспалдақ", "842 steps up to the dam"), l("Автобус №12 из города", "Қаладан №12 автобус", "Bus No. 12 from the city")],
    season: l("Каток: ноябрь–март. Прогулки: круглый год", "Мұз айдыны: қараша–наурыз. Серуен: жыл бойы", "Rink: November–March. Walks: year-round"),
    costNote: l("билет на каток", "мұз айдынына билет", "skating ticket"),
  },
  {
    id: "shymbulak", img: "shymbulak.jpg", region: "almaty", categories: ["active", "nature"], lat: 43.1283, lng: 77.0806, cost: 12000, hours: 5, months: [1, 2, 3, 7, 8, 12],
    name: l("Шымбулак", "Шымбұлақ", "Shymbulak"),
    area: l("Заилийский Алатау, над Медеу", "Іле Алатауы, Медеуден жоғары", "Trans-Ili Alatau, above Medeu"),
    desc: l("Горнолыжный курорт с гондолой от Медеу. Летом сюда поднимаются ради панорам ледников и прохладного воздуха.", "Медеуден гондоласы бар тау шаңғы курорты. Жазда мұздық көріністері мен салқын ауа үшін көтеріледі.", "A ski resort reached by gondola from Medeu. In summer people come up for glacier views and cool air."),
    history: l("Первые лыжники появились здесь в 1940-х. В 2011 году курорт принимал Азиатские зимние игры.", "Алғашқы шаңғышылар мұнда 1940 жылдары пайда болды. 2011 жылы курорт Азия қысқы ойындарын қабылдады.", "Skiers first came here in the 1940s; in 2011 the resort hosted the Asian Winter Games."),
    features: [l("Гондола Медеу — Шымбулак", "Медеу — Шымбұлақ гондоласы", "Medeu — Shymbulak gondola"), l("Пик Талгар-пасс 3200 м", "Талғар асуы 3200 м", "Talgar Pass at 3,200 m"), l("Летние треккинговые тропы", "Жазғы треккинг соқпақтары", "Summer hiking trails")],
    season: l("Лыжи: декабрь–март. Панорамы: июль–август", "Шаңғы: желтоқсан–наурыз. Көріністер: шілде–тамыз", "Skiing: December–March. Views: July–August"),
    costNote: l("подъём на гондоле", "гондолаға көтерілу", "gondola ride"),
  },
  {
    id: "koktobe", img: "kokTobe.jpg", region: "almaty", categories: ["culture", "architecture"], lat: 43.2333, lng: 76.9757, cost: 4000, hours: 2.5, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    name: l("Кок-Тобе", "Көктөбе", "Kok-Tobe"),
    area: l("Алматы, юго-восток центра", "Алматы, орталықтың оңтүстік-шығысы", "Almaty, south-east of the centre"),
    desc: l("Холм с телебашней, канатной дорогой и лучшим видом на вечерний город и горы.", "Телемұнарасы, аспалы жолы бар және кешкі қала мен тауға ең жақсы көрініс ашылатын төбе.", "A hill with a TV tower, a cable car and the best view of the city lights against the mountains."),
    history: l("Телебашня высотой 372 м построена в 1983 году. Канатная дорога связывает холм с центром с 1967 года.", "Биіктігі 372 м телемұнара 1983 жылы салынған. Аспалы жол төбені орталықпен 1967 жылдан бері байланыстырады.", "The 372 m TV tower was built in 1983; the cable car has linked the hill with downtown since 1967."),
    features: [l("Канатная дорога от пр. Достык", "Достық даңғылынан аспалы жол", "Cable car from Dostyk Avenue"), l("Памятник The Beatles", "The Beatles ескерткіші", "The Beatles monument"), l("Смотровая на закате", "Күн батқандағы көру алаңы", "Sunset viewpoint")],
    season: l("Круглый год, лучше вечером", "Жыл бойы, кешке жақсы", "Year-round, best at dusk"),
    costNote: l("канатная дорога туда-обратно", "аспалы жол бару-қайту", "return cable car"),
  },
  {
    id: "zenkov", img: "zenkov.jpg", region: "almaty", categories: ["architecture", "history"], lat: 43.2587, lng: 76.9532, cost: 0, hours: 1.5, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    name: l("Вознесенский собор", "Вознесенский соборы", "Ascension Cathedral"),
    area: l("Парк 28 гвардейцев-панфиловцев, Алматы", "28 панфиловшылар саябағы, Алматы", "Panfilov Park, Almaty"),
    desc: l("Яркий деревянный собор в зелёном парке — один из символов старого Верного.", "Жасыл саябақтағы түрлі-түсті ағаш собор — ескі Верный қаласының символдарының бірі.", "A colourful wooden cathedral in a leafy park — a symbol of old Verny."),
    history: l("Построен в 1907 году по проекту Андрея Зенкова и пережил землетрясение 1911 года почти без повреждений.", "1907 жылы Андрей Зенков жобасымен салынып, 1911 жылғы жер сілкінісінен аман қалған.", "Built in 1907 to Andrei Zenkov's design, it survived the 1911 earthquake almost undamaged."),
    features: [l("Вход свободный", "Кіру тегін", "Free entry"), l("Рядом Мемориал Славы", "Жанында Даңқ мемориалы", "Next to the Glory Memorial"), l("Музей народных инструментов в парке", "Саябақтағы халық аспаптары мұражайы", "Folk instruments museum in the park")],
    season: l("Круглый год", "Жыл бойы", "Year-round"),
    costNote: l("бесплатно", "тегін", "free"),
  },
  {
    id: "bigalmaty", img: "bigalmaty.jpg", region: "almaty", categories: ["nature", "active"], lat: 43.0505, lng: 76.985, cost: 3000, hours: 5, months: [6, 7, 8, 9],
    name: l("Большое Алматинское озеро", "Үлкен Алматы көлі", "Big Almaty Lake"),
    area: l("Иле-Алатауский нацпарк, 28 км от города", "Іле Алатауы ұлттық паркі, қаладан 28 км", "Ile-Alatau National Park, 28 km from the city"),
    desc: l("Бирюзовое озеро на высоте 2511 м в окружении трёх пиков. Цвет воды меняется в течение дня.", "Үш шыңмен қоршалған 2511 м биіктіктегі көгілдір көл. Судың түсі күн бойы өзгереді.", "A turquoise lake at 2,511 m ringed by three peaks; the water changes colour through the day."),
    history: l("Озеро природного происхождения, сегодня это главный источник питьевой воды Алматы, поэтому купаться запрещено.", "Табиғи көл, бүгінде Алматының негізгі ауыз су көзі, сондықтан шомылуға тыйым салынған.", "A natural lake that is now Almaty's main drinking-water reservoir, so swimming is not allowed."),
    features: [l("Смотровая над плотиной", "Бөгет үстіндегі көру алаңы", "Viewpoint above the dam"), l("Обсерватория Тянь-Шань выше по дороге", "Жоғарыда Тянь-Шань обсерваториясы", "Tian Shan observatory further up"), l("Возьмите тёплую одежду", "Жылы киім алыңыз", "Bring warm layers")],
    season: l("Июнь–сентябрь", "Маусым–қыркүйек", "June–September"),
    costNote: l("экосбор + такси", "экоалым + такси", "eco-fee + taxi"),
  },
  {
    id: "barkhan", img: "barkhan.jpg", region: "almaty", categories: ["nature"], lat: 43.8686, lng: 78.5528, cost: 14000, hours: 9, months: [4, 5, 9, 10],
    name: l("Поющий бархан", "Әнші құм", "Singing Dune"),
    area: l("Нацпарк Алтын-Эмель, ~250 км от Алматы", "Алтынемел ұлттық паркі, Алматыдан ~250 км", "Altyn-Emel National Park, ~250 km from Almaty"),
    desc: l("Песчаная гора высотой около 150 м, которая в сухую погоду гудит, словно орган, когда песок скатывается по склону.", "Биіктігі 150 м-ге жуық құм тауы, құрғақ күні құм сырғығанда орган сияқты гуілдейді.", "A 150-metre sand mountain that hums like an organ when dry sand slides down its slope."),
    history: l("Бархан стоит здесь тысячи лет: ветры с двух сторон долины не дают ему сместиться. Легенды связывают его гул с Чингисханом.", "Құм мыңдаған жыл бойы осында тұр: аңғардың екі жағынан соғатын жел оны жылжытпайды. Аңыздар гуілді Шыңғыс ханмен байланыстырады.", "The dune has stood here for millennia because winds from both sides keep it in place; legends link its hum to Genghis Khan."),
    features: [l("Подъём на гребень ~40 минут", "Жотаға ~40 минут көтерілу", "~40 min climb to the crest"), l("Меловые горы Актау рядом", "Жанында Ақтау бор таулары", "Aktau chalk mountains nearby"), l("Нужен пропуск в нацпарк", "Ұлттық паркке рұқсат қажет", "National park permit required")],
    season: l("Апрель–май и сентябрь–октябрь", "Сәуір–мамыр және қыркүйек–қазан", "April–May and September–October"),
    costNote: l("пропуск + доля в машине", "рұқсат + көлік үлесі", "permit + car share"),
  },
  {
    id: "baiterek", img: "baiterek.jpg", region: "astana", categories: ["architecture", "culture"], lat: 51.1283, lng: 71.4305, cost: 2500, hours: 1.5, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    name: l("Байтерек", "Бәйтерек", "Bayterek"),
    area: l("Левый берег, Астана", "Сол жағалау, Астана", "Left Bank, Astana"),
    desc: l("Монумент высотой 97 метров с золотым шаром-яйцом и смотровой площадкой над бульваром Нұрлы жол.", "Нұрлы жол бульварының үстінде көру алаңы бар алтын шарлы 97 метрлік монумент.", "A 97-metre monument topped with a golden sphere and an observation deck over Nurly Zhol boulevard."),
    history: l("Открыт в 2002 году. Образ основан на легенде о птице Самрук, откладывающей золотое яйцо на древе жизни.", "2002 жылы ашылды. Бейне өмір ағашына алтын жұмыртқа салатын Самұрық құсы туралы аңызға негізделген.", "Opened in 2002, it draws on the legend of the Samruk bird laying a golden egg in the tree of life."),
    features: [l("Смотровая на высоте 97 м", "97 м биіктіктегі көру алаңы", "Observation deck at 97 m"), l("Отпечаток ладони Первого Президента", "Тұңғыш Президенттің алақан ізі", "The First President's palm print"), l("Вечерняя подсветка", "Кешкі жарық", "Evening illumination")],
    season: l("Круглый год", "Жыл бойы", "Year-round"),
    costNote: l("входной билет", "кіру билеті", "entry ticket"),
  },
  {
    id: "khanshatyr", img: "khanshatyr.jpg", region: "astana", categories: ["architecture", "culture"], lat: 51.1324, lng: 71.4036, cost: 0, hours: 2, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    name: l("Хан Шатыр", "Хан Шатыр", "Khan Shatyr"),
    area: l("Конец бульвара Нұрлы жол, Астана", "Нұрлы жол бульварының соңы, Астана", "End of Nurly Zhol boulevard, Astana"),
    desc: l("Гигантский прозрачный шатёр высотой 150 метров, внутри — городская площадь, магазины и пляж.", "Биіктігі 150 метр мөлдір алып шатыр, ішінде — алаң, дүкендер мен жағажай.", "A giant 150-metre transparent tent housing a public square, shops and an indoor beach."),
    history: l("Спроектирован бюро Нормана Фостера и открыт в 2010 году. Форма напоминает традиционный кочевой шатёр.", "Норман Фостер бюросы жобалап, 2010 жылы ашылған. Пішіні дәстүрлі көшпелі шатырды еске салады.", "Designed by Foster + Partners and opened in 2010; its shape recalls a nomadic tent."),
    features: [l("Вход свободный", "Кіру тегін", "Free entry"), l("Тёплый микроклимат зимой", "Қыста жылы микроклимат", "Warm inside in winter"), l("Отличная точка для фото оси города", "Қала осін суретке түсіруге тамаша нүкте", "Great spot to shoot the city axis")],
    season: l("Круглый год", "Жыл бойы", "Year-round"),
    costNote: l("бесплатно", "тегін", "free"),
  },
  {
    id: "hazret", img: "hazret.jpg", region: "astana", categories: ["architecture", "culture"], lat: 51.1256, lng: 71.4719, cost: 0, hours: 1.5, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    name: l("Мечеть Хазрет Султан", "Әзірет Сұлтан мешіті", "Hazret Sultan Mosque"),
    area: l("Левый берег, у Дворца мира и согласия", "Сол жағалау, Бейбітшілік және келісім сарайы жанында", "Left Bank, near the Palace of Peace"),
    desc: l("Одна из крупнейших мечетей Центральной Азии: белые стены, бирюзовые купола и четыре минарета по 77 метров.", "Орталық Азиядағы ең ірі мешіттердің бірі: ақ қабырғалар, көгілдір күмбездер және 77 метрлік төрт мұнара.", "One of Central Asia's largest mosques: white walls, turquoise domes and four 77-metre minarets."),
    history: l("Открыта в 2012 году и названа в честь Ходжи Ахмеда Ясави, которого почитают как Хазрет Султана.", "2012 жылы ашылып, Әзірет Сұлтан атанған Қожа Ахмет Ясауидің құрметіне аталған.", "Opened in 2012 and named after Khoja Ahmed Yasawi, revered as Hazret Sultan."),
    features: [l("Скромная одежда, платок для женщин", "Ұстамды киім, әйелдерге орамал", "Modest dress, headscarf for women"), l("Экскурсии внутри", "Ішінде экскурсиялар", "Guided visits inside"), l("Рядом пирамида Дворца мира", "Жанында Бейбітшілік сарайы пирамидасы", "Next to the Palace of Peace pyramid")],
    season: l("Круглый год, вне времени молитв", "Жыл бойы, намаз уақытынан тыс", "Year-round, outside prayer times"),
    costNote: l("бесплатно", "тегін", "free"),
  },
  {
    id: "ordabasy", img: "shympark.jpg", region: "shymkent", categories: ["history", "culture", "architecture"], lat: 42.3172, lng: 69.594, cost: 0, hours: 1.5, months: [3, 4, 5, 6, 9, 10, 11],
    name: l("Площадь Ордабасы", "Ордабасы алаңы", "Ordabasy Square"),
    area: l("Центр Шымкента", "Шымкент орталығы", "Central Shymkent"),
    desc: l("Главная площадь Шымкента с монументом единства, фонтанами и вечерней жизнью южного города.", "Бірлік монументі, субұрқақтары мен оңтүстік қаласының кешкі тынысы бар Шымкенттің басты алаңы.", "Shymkent's main square with the unity monument, fountains and the lively evenings of a southern city."),
    history: l("Названа в честь урочища Ордабасы, где в 1726 году собрались представители трёх жузов для объединения против джунгар.", "1726 жылы үш жүздің өкілдері жоңғарларға қарсы бірігу үшін жиналған Ордабасы жерінің құрметіне аталған.", "Named after the Ordabasy tract, where representatives of the three zhuzes gathered in 1726 to unite against the Dzungars."),
    features: [l("Монумент Ордабасы", "Ордабасы монументі", "Ordabasy monument"), l("Пешеходная зона и фонтаны", "Жаяу жүргіншілер аймағы мен субұрқақтар", "Pedestrian zone and fountains"), l("Музей репрессий рядом", "Жанында репрессия құрбандары мұражайы", "Repression memorial museum nearby")],
    season: l("Весна и осень; летом — вечером", "Көктем мен күз; жазда — кешке", "Spring and autumn; evenings in summer"),
    costNote: l("бесплатно", "тегін", "free"),
  },
  {
    id: "sayram", img: "sayram.jpg", region: "shymkent", categories: ["history", "culture", "architecture"], lat: 42.3006, lng: 69.765, cost: 1500, hours: 3, months: [3, 4, 5, 9, 10, 11],
    name: l("Древний Сайрам", "Көне Сайрам", "Ancient Sayram"),
    area: l("Сайрам, 15 км от Шымкента", "Сайрам, Шымкенттен 15 км", "Sayram, 15 km from Shymkent"),
    desc: l("Один из старейших городов Казахстана: мечети, мавзолеи и узкие улочки с узбекскими дворами.", "Қазақстанның ең көне қалаларының бірі: мешіттер, кесенелер және өзбек аулалары бар тар көшелер.", "One of Kazakhstan's oldest towns: mosques, mausoleums and narrow lanes with Uzbek courtyards."),
    history: l("Городу более 3000 лет. Здесь родился Ходжа Ахмед Ясави; сохранились мавзолеи его матери Карашаш-ана и отца Ибрагим-ата.", "Қаланың жасы 3000-нан асады. Мұнда Қожа Ахмет Ясауи туған; анасы Қарашаш ана мен әкесі Ибраһим ата кесенелері сақталған.", "Over 3,000 years old and the birthplace of Khoja Ahmed Yasawi; the mausoleums of his mother Karashash-ana and father Ibrahim-ata survive."),
    features: [l("Мавзолей Карашаш-ана", "Қарашаш ана кесенесі", "Karashash-ana mausoleum"), l("Минарет Хызыр-пайгамбар", "Хызыр пайғамбар мұнарасы", "Khyzyr minaret"), l("Маршрутка из Шымкента", "Шымкенттен маршрутка", "Minibus from Shymkent")],
    season: l("Март–май и сентябрь–ноябрь", "Наурыз–мамыр және қыркүйек–қараша", "March–May and September–November"),
    costNote: l("проезд + пожертвования", "жол ақысы + садақа", "transport + donations"),
  },
  {
    id: "aksu", img: "aksu.png", region: "shymkent", categories: ["nature", "active"], lat: 42.38, lng: 70.48, cost: 9000, hours: 8, months: [4, 5, 6, 9],
    name: l("Аксу-Жабаглы и каньон Аксу", "Ақсу-Жабағылы және Ақсу шатқалы", "Aksu-Zhabagly & Aksu Canyon"),
    area: l("Туркестанская обл., ~100 км от Шымкента", "Түркістан облысы, Шымкенттен ~100 км", "Turkestan Region, ~100 km from Shymkent"),
    desc: l("Старейший заповедник Центральной Азии: дикие тюльпаны Грейга весной и глубокий каньон реки Аксу.", "Орталық Азиядағы ең көне қорық: көктемде Грейг қызғалдақтары және Ақсу өзенінің терең шатқалы.", "Central Asia's oldest nature reserve: wild Greig's tulips in spring and the deep Aksu River canyon."),
    history: l("Заповедник основан в 1926 году. Здесь найдены отпечатки юрских растений и животных, а также петроглифы.", "Қорық 1926 жылы құрылған. Мұнда юра кезеңі өсімдіктері мен жануарларының іздері және петроглифтер табылған.", "Founded in 1926; Jurassic plant and animal fossils and petroglyphs have been found here."),
    features: [l("Цветение тюльпанов в апреле", "Сәуірде қызғалдақ гүлдеуі", "Tulip bloom in April"), l("Обрыв каньона до 500 м", "Шатқал құламасы 500 м-ге дейін", "Canyon walls up to 500 m"), l("Гостевые дома в Жабаглы", "Жабағылыдағы қонақ үйлер", "Guesthouses in Zhabagly")],
    season: l("Апрель–июнь и сентябрь", "Сәуір–маусым және қыркүйек", "April–June and September"),
    costNote: l("экосбор + трансфер", "экоалым + трансфер", "eco-fee + transfer"),
  },
  {
    id: "yasawi", img: "yasawi.jpg", region: "turkestan", categories: ["history", "architecture", "culture"], lat: 43.2932, lng: 68.2706, cost: 1500, hours: 2.5, months: [3, 4, 5, 9, 10, 11],
    name: l("Мавзолей Ходжи Ахмеда Ясави", "Қожа Ахмет Ясауи кесенесі", "Mausoleum of Khoja Ahmed Yasawi"),
    area: l("Туркестан, историческая крепость", "Түркістан, тарихи бекініс", "Turkestan, historic citadel"),
    desc: l("Монументальный мавзолей с бирюзовым куполом — объект Всемирного наследия ЮНЕСКО и место паломничества.", "Көгілдір күмбезді монументалды кесене — ЮНЕСКО Дүниежүзілік мұрасы және зиярат орны.", "A monumental mausoleum with a turquoise dome — a UNESCO World Heritage Site and pilgrimage destination."),
    history: l("Возведён по приказу Тимура в 1389–1405 годах над могилой суфийского поэта Ходжи Ахмеда Ясави. Строительство так и не было завершено.", "Әмір Темірдің бұйрығымен 1389–1405 жылдары сопы ақын Қожа Ахмет Ясауидің бейіті үстіне салынған. Құрылыс аяқталмай қалған.", "Built on Timur's orders in 1389–1405 over the grave of Sufi poet Khoja Ahmed Yasawi; construction was never completed."),
    features: [l("Казан весом около 2 тонн", "Салмағы 2 тоннаға жуық тайқазан", "A bronze cauldron of about two tonnes"), l("Подземная мечеть Хильвет рядом", "Жанында Хилует жерасты мешіті", "Hilvet underground mosque nearby"), l("Вечерняя подсветка", "Кешкі жарық", "Evening lighting")],
    season: l("Весна и осень; летом жарко", "Көктем мен күз; жазда ыстық", "Spring and autumn; summers are hot"),
    costNote: l("входной билет в заповедник", "қорыққа кіру билеті", "reserve entry ticket"),
  },
  {
    id: "arystan", img: "arystan.jpg", region: "turkestan", categories: ["history", "culture"], lat: 42.8586, lng: 68.3367, cost: 1000, hours: 1.5, months: [3, 4, 5, 9, 10, 11],
    name: l("Мавзолей Арыстан-Баба", "Арыстан баб кесенесі", "Arystan Bab Mausoleum"),
    area: l("Отырарский район, ~60 км от Туркестана", "Отырар ауданы, Түркістаннан ~60 км", "Otrar District, ~60 km from Turkestan"),
    desc: l("Мавзолей наставника Ясави. По традиции паломники сначала посещают Арыстан-Баба, а затем Туркестан.", "Ясауидің ұстазының кесенесі. Дәстүр бойынша зияратшылар алдымен Арыстан бабқа, сосын Түркістанға барады.", "The mausoleum of Yasawi's teacher; by tradition pilgrims visit Arystan Bab first, then Turkestan."),
    history: l("Первое сооружение относят к XII веку; современное здание построено в начале XX века на месте прежних.", "Алғашқы ғимарат XII ғасырға жатады; қазіргісі XX ғасыр басында бұрынғылардың орнына салынған.", "The first shrine dates to the 12th century; the present building was erected in the early 20th century."),
    features: [l("Колодец со святой водой", "Киелі суы бар құдық", "Well with holy water"), l("Рядом городище Отырар", "Жанында Отырар қалашығы", "Next to Otrar settlement"), l("Тихое место для паломников", "Зияратшыларға арналған тыныш орын", "A quiet pilgrimage site")],
    season: l("Весна и осень", "Көктем мен күз", "Spring and autumn"),
    costNote: l("пожертвование", "садақа", "donation"),
  },
  {
    id: "otrar", img: "otrar.jpg", region: "turkestan", categories: ["history"], lat: 42.8522, lng: 68.3025, cost: 1000, hours: 2, months: [3, 4, 5, 9, 10, 11],
    name: l("Городище Отрар", "Отырар қалашығы", "Otrar Settlement"),
    area: l("Отырарский район, ~60 км от Туркестана", "Отырар ауданы, Түркістаннан ~60 км", "Otrar District, ~60 km from Turkestan"),
    desc: l("Руины крупного города Великого шёлкового пути на холме среди степи.", "Дала төріндегі төбеде орналасқан Ұлы Жібек жолының ірі қаласының қирандылары.", "The ruins of a major Silk Road city on a mound in the steppe."),
    history: l("Отрар — родина философа аль-Фараби. В 1219 году город был осаждён войсками Чингисхана, что положило начало монгольскому походу в Центральную Азию.", "Отырар — философ әл-Фарабидің отаны. 1219 жылы қаланы Шыңғыс хан әскері қоршап, Орталық Азияға моңғол жорығы басталды.", "Birthplace of the philosopher al-Farabi. Its siege by Genghis Khan in 1219 began the Mongol campaign in Central Asia."),
    features: [l("Раскопанные кварталы и бани", "Қазылған кварталдар мен моншалар", "Excavated quarters and baths"), l("Совмещается с Арыстан-Баба", "Арыстан бабпен біріктіріледі", "Combine with Arystan Bab"), l("Минимум тени — берите воду", "Көлеңке аз — су алыңыз", "Little shade — bring water")],
    season: l("Весна и осень", "Көктем мен күз", "Spring and autumn"),
    costNote: l("входной билет", "кіру билеті", "entry ticket"),
  },
  {
    id: "bozzhyra", img: "bozzhyra.jpg", region: "mangistau", categories: ["nature", "active"], lat: 43.4167, lng: 54.0667, cost: 30000, hours: 10, months: [4, 5, 9, 10],
    name: l("Урочище Бозжыра", "Бозжыра шатқалы", "Bozzhyra Valley"),
    area: l("Плато Устюрт, ~350 км от Актау", "Үстірт қыраты, Ақтаудан ~350 км", "Ustyurt Plateau, ~350 km from Aktau"),
    desc: l("Белые меловые пики-«клыки» над дном древнего океана Тетис. Пейзаж, который часто называют марсианским.", "Ежелгі Тетис мұхитының түбінен көтерілген ақ бор «азу» шыңдар. Жиі Марс пейзажымен салыстырылады.", "White chalk 'fangs' rising from the bed of the ancient Tethys Ocean — a landscape often called Martian."),
    history: l("Около 50 миллионов лет назад здесь было море; в известняке до сих пор находят окаменелые раковины и зубы акул.", "Шамамен 50 миллион жыл бұрын мұнда теңіз болған; әктаста әлі күнге дейін қазба бақалшақтар мен акула тістері табылады.", "About 50 million years ago this was sea; fossil shells and shark teeth are still found in the limestone."),
    features: [l("Ночёвка в палатке под звёздами", "Жұлдыз астында шатырда түнеу", "Camping under the stars"), l("Только внедорожник с гидом", "Тек гидпен жол талғамайтын көлікте", "4x4 with a guide only"), l("Запас воды и топлива обязателен", "Су мен жанармай қоры міндетті", "Carry water and fuel")],
    season: l("Апрель–май и сентябрь–октябрь", "Сәуір–мамыр және қыркүйек–қазан", "April–May and September–October"),
    costNote: l("доля в аренде внедорожника", "көлік жалдау үлесі", "share of 4x4 hire"),
  },
  {
    id: "beket", img: "beket.jpg", region: "mangistau", categories: ["history", "culture"], lat: 43.5939, lng: 54.0742, cost: 20000, hours: 8, months: [3, 4, 5, 9, 10, 11],
    name: l("Подземная мечеть Бекет-Ата", "Бекет ата жерасты мешіті", "Beket-Ata Underground Mosque"),
    area: l("Урочище Огланды, ~280 км от Актау", "Оғыланды, Ақтаудан ~280 км", "Oglandy tract, ~280 km from Aktau"),
    desc: l("Мечеть, вырубленная в скале над каньоном, — одно из главных мест паломничества Мангистау.", "Шатқал үстіндегі жартасқа қашалған мешіт — Маңғыстаудың басты зиярат орындарының бірі.", "A mosque carved into a cliff above a canyon — one of Mangystau's main pilgrimage sites."),
    history: l("Бекет-Ата (1750–1813) — суфий, учёный и просветитель, учивший детей грамоте. Здесь он провёл последние годы жизни.", "Бекет ата (1750–1813) — сопы, ғалым және ағартушы, балаларды сауатқа үйреткен. Өмірінің соңғы жылдарын осында өткізген.", "Beket-Ata (1750–1813) was a Sufi scholar and teacher who taught children to read; he spent his last years here."),
    features: [l("Спуск по каменной лестнице", "Тас баспалдақпен түсу", "Stone stairway descent"), l("Бесплатная ночёвка для паломников", "Зияратшыларға тегін түнеу", "Free pilgrim lodging"), l("Путь лежит через Шакпак-Ата", "Жол Шақпақ ата арқылы өтеді", "Route passes Shakpak-Ata")],
    season: l("Весна и осень; летом очень жарко", "Көктем мен күз; жазда өте ыстық", "Spring and autumn; summers are very hot"),
    costNote: l("доля в трансфере", "трансфер үлесі", "share of transfer"),
  },
  {
    id: "sherkala", img: "sherkala.jpg", region: "mangistau", categories: ["nature", "history"], lat: 44.2522, lng: 52.0006, cost: 12000, hours: 4, months: [4, 5, 9, 10],
    name: l("Гора Шеркала", "Шерқала тауы", "Sherkala Mountain"),
    area: l("Тупкараганский район, ~170 км от Актау", "Түпқараған ауданы, Ақтаудан ~170 км", "Tupkaragan District, ~170 km from Aktau"),
    desc: l("Одинокая гора, похожая на гигантскую юрту или спящего льва, у руин средневекового городища Кызылкала.", "Қызылқала ортағасырлық қалашығының жанындағы алып киіз үйге не ұйықтаған арыстанға ұқсайтын жалғыз тау.", "A lone mountain shaped like a giant yurt or a sleeping lion, beside the medieval ruins of Kyzylkala."),
    history: l("Название переводится как «львиная крепость». У подножия проходил караванный путь, следы которого видны в Кызылкале.", "Атауы «арыстан қамал» дегенді білдіреді. Етегінен керуен жолы өткен, оның іздері Қызылқалада көрінеді.", "The name means 'lion fortress'; a caravan road ran past its foot, visible today at Kyzylkala."),
    features: [l("Пешая петля вокруг горы", "Тауды айнала жаяу жол", "Walking loop around the mountain"), l("Пещеры на склоне", "Беткейдегі үңгірлер", "Caves in the slope"), l("Хорошо сочетается с Торышем", "Торышпен жақсы үйлеседі", "Pairs well with Torysh")],
    season: l("Апрель–май и сентябрь–октябрь", "Сәуір–мамыр және қыркүйек–қазан", "April–May and September–October"),
    costNote: l("доля в трансфере", "трансфер үлесі", "share of transfer"),
  },
  {
    id: "torysh", img: "torysh.jpg", region: "mangistau", categories: ["nature"], lat: 44.0897, lng: 51.6153, cost: 10000, hours: 3, months: [4, 5, 9, 10],
    name: l("Долина шаров Торыш", "Торыш шарлар аңғары", "Torysh Valley of Balls"),
    area: l("Тупкараганский район, ~140 км от Актау", "Түпқараған ауданы, Ақтаудан ~140 км", "Tupkaragan District, ~140 km from Aktau"),
    desc: l("Поле каменных шаров-конкреций размером до трёх метров, разбросанных по степи.", "Далада шашылып жатқан диаметрі үш метрге дейінгі тас шарлар алаңы.", "A field of stone concretions up to three metres across scattered over the steppe."),
    history: l("Конкреции сформировались в морских осадках миллионы лет назад вокруг ядер из ракушек и песчинок.", "Конкрециялар миллиондаған жыл бұрын теңіз шөгінділерінде бақалшақ пен құм түйіршіктері айналасында түзілген.", "The concretions formed millions of years ago in marine sediments around shell and grain nuclei."),
    features: [l("Лучший свет на рассвете", "Ең жақсы жарық таң атқанда", "Best light at sunrise"), l("Не залезайте на хрупкие шары", "Нәзік шарларға шықпаңыз", "Don't climb fragile spheres"), l("Без инфраструктуры", "Инфрақұрылым жоқ", "No facilities")],
    season: l("Апрель–май и сентябрь–октябрь", "Сәуір–мамыр және қыркүйек–қазан", "April–May and September–October"),
    costNote: l("доля в трансфере", "трансфер үлесі", "share of transfer"),
  },
  {
    id: "burabay", img: "burabay.jpg", region: "burabay", categories: ["nature", "active"], lat: 53.0833, lng: 70.3, cost: 3000, hours: 5, months: [6, 7, 8, 9, 1, 2],
    name: l("Озеро Бурабай", "Бурабай көлі", "Lake Burabay"),
    area: l("Акмолинская область, ~250 км от Астаны", "Ақмола облысы, Астанадан ~250 км", "Akmola Region, ~250 km from Astana"),
    desc: l("«Казахстанская Швейцария»: сосновый бор, прозрачные озёра и скала Жумбактас, поднимающаяся из воды.", "«Қазақстан Швейцариясы»: қарағайлы орман, мөлдір көлдер және судан көтерілген Жұмбақтас жартасы.", "'Kazakhstan's Switzerland': pine forest, clear lakes and the Zhumbaktas rock rising from the water."),
    history: l("Легенды связывают озеро с Абылай-ханом и белым верблюдом Бурабаем. С 2000 года здесь работает национальный парк.", "Аңыздар көлді Абылай ханмен және ақ түйе Бурабаймен байланыстырады. 2000 жылдан бері ұлттық парк жұмыс істейді.", "Legends tie the lake to Abylai Khan and the white camel Burabay; a national park has protected it since 2000."),
    features: [l("Поляна Абылай-хана", "Абылай хан алаңы", "Abylai Khan's glade"), l("Велопрокат вдоль озера", "Көл бойымен велосипед жалдау", "Bike rental along the lake"), l("Пляжи в июле", "Шілдеде жағажайлар", "Beaches in July")],
    season: l("Июнь–сентябрь; зимой — лыжи", "Маусым–қыркүйек; қыста — шаңғы", "June–September; skiing in winter"),
    costNote: l("экосбор + прокат", "экоалым + жалдау", "eco-fee + rentals"),
  },
  {
    id: "okzhetpes", img: "okzhetpes.jpg", region: "burabay", categories: ["nature", "active", "culture"], lat: 53.095, lng: 70.2667, cost: 2000, hours: 3, months: [5, 6, 7, 8, 9],
    name: l("Скала Окжетпес", "Оқжетпес жартасы", "Okzhetpes Rock"),
    area: l("Нацпарк Бурабай", "Бурабай ұлттық паркі", "Burabay National Park"),
    desc: l("Гранитная скала высотой около 380 метров, похожая на лежащего слона, над озером Боровое.", "Бурабай көлінің үстіндегі жатқан пілге ұқсас биіктігі 380 метрдей гранит жартас.", "A 380-metre granite rock shaped like a reclining elephant above Lake Borovoe."),
    history: l("Название значит «стрела не долетит»: по легенде, красавица обещала выйти замуж за того, чья стрела достигнет вершины.", "Атауы «оқ жетпес» дегенді білдіреді: аңыз бойынша сұлу қыз оғы шыңға жеткенге тұрмысқа шығуға уәде берген.", "The name means 'the arrow won't reach': legend says a maiden would marry whoever shot an arrow to the summit."),
    features: [l("Тропа к подножию ~4 км", "Етегіне ~4 км соқпақ", "~4 km trail to the base"), l("Вид на Жумбактас", "Жұмбақтасқа көрініс", "View of Zhumbaktas"), l("Скалолазание с гидом", "Гидпен жартасқа өрмелеу", "Climbing with a guide")],
    season: l("Май–сентябрь", "Мамыр–қыркүйек", "May–September"),
    costNote: l("экосбор", "экоалым", "eco-fee"),
  },
];

export const placeById = (id: string) => PLACES.find((p) => p.id === id);
export const regionById = (id: string) => REGIONS.find((r) => r.id === id);
