/**
 * QazaqTrip AI service layer.
 *
 * The UI talks only to the `AiProvider` interface. Today the app ships with
 * `demoProvider`, which composes answers locally from the catalog — no network,
 * no API keys in the browser. To switch to a real model later, implement a
 * provider that POSTs to a server endpoint (e.g. `/api/ai/chat`) which holds the
 * OpenAI key server-side, then export it as `aiProvider` below.
 */
import { PLACES, REGIONS, type Category, type Lang, type Place, type RegionId } from "@/data/places";
import { estimateTrip, generatePlan, type PlanInput } from "@/lib/planner";
import type { DayPlan } from "@/lib/store";

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  places?: string[];
  plan?: { input: PlanInput; days: DayPlan[] };
}

export interface AiProvider {
  readonly id: string;
  readonly isDemo: boolean;
  reply(history: AiMessage[], lang: Lang): Promise<AiMessage>;
}

/* Example of a future server-backed provider (not active):
export const serverProvider: AiProvider = {
  id: "server-openai", isDemo: false,
  async reply(history, lang) {
    const res = await fetch("/api/ai/chat", { method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ history, lang }) });
    if (!res.ok) throw new Error(`AI ${res.status}`);
    return res.json();
  },
};
*/

type T3 = [string, string, string];
const IX: Record<Lang, number> = { ru: 0, kk: 1, en: 2 };
const pick = (lang: Lang, s: T3) => s[IX[lang]];
const money = (n: number, lang: Lang) => `~${Math.round(n / 500) * 500 >= 0 ? (Math.round(n / 500) * 500).toLocaleString(lang === "en" ? "en-US" : "ru-RU") : 0} ₸`;

const REGION_WORDS: Record<RegionId, string[]> = {
  almaty: ["алмат", "almaty", "алма"],
  astana: ["астан", "astana", "нур-султан", "нурсултан"],
  shymkent: ["шымкент", "shymkent", "чимкент"],
  turkestan: ["туркестан", "түркістан", "turkestan", "turkistan"],
  mangistau: ["мангист", "маңғыстау", "mangyst", "mangist", "актау", "ақтау", "aktau"],
  burabay: ["бурабай", "borovoe", "боровое", "burabay", "щучинск"],
};
const CAT_WORDS: Record<Category, string[]> = {
  nature: ["природ", "табиғат", "nature", "озер", "озёр", "көл", "lake", "гор", "тау", "mountain", "каньон", "canyon"],
  history: ["истор", "тарих", "history", "histor", "древн", "көне", "ancient"],
  architecture: ["архитект", "сәулет", "architect", "здани", "building", "мечет", "mosque"],
  active: ["актив", "белсенді", "active", "поход", "hiking", "hike", "треккинг", "лыж", "ski", "шаңғы"],
  culture: ["культур", "мәдени", "culture", "музе", "museum", "традиц"],
};

const STOP = new Set(["озеро", "озёра", "гора", "скала", "мечеть", "мавзолей", "площадь", "городище", "урочище", "подземная", "древний", "долина", "шаров", "каньон", "большое", "алматинское", "собор", "вознесенский", "lake", "lakes", "mountain", "rock", "mosque", "mausoleum", "square", "settlement", "valley", "ancient", "underground", "canyon", "balls", "cathedral", "ascension", "almaty", "көлі", "көлдері", "тауы", "жартасы", "мешіті", "кесенесі", "алаңы", "қалашығы", "шатқалы", "аңғары", "жерасты", "көне", "шарлар", "үлкен", "алматы", "соборы", "сұлтан", "ходжи", "ахмеда", "қожа", "ахмет", "khoja", "ahmed", "sultan", "бурабай", "lake", "singing", "dune", "поющий"]);

function parse(text: string) {
  const s = text.toLowerCase().replace(/(\d)[\s\u00a0](?=\d{3}\b)/g, "$1");
  let budget: number | undefined;
  const bm = s.match(/(\d+(?:[.,]\d+)?)\s*(k|к|тыс|мың)?\s*(?:тенге|теңге|тг|₸|kzt|tenge)/) || s.match(/(?:бюджет\w*|budget)\D{0,12}(\d+(?:[.,]\d+)?)\s*(k|к|тыс|мың)?/);
  if (bm) {
    budget = parseFloat(bm[1].replace(",", "."));
    if (bm[2]) budget *= 1000;
  }
  let days: number | undefined;
  const dm = s.match(/(\d+)\s*(?:-?х\s*)?(?:дн|день|дня|дней|күн|day|days|сут)/);
  if (dm) days = parseInt(dm[1]);
  else if (/выходн|демалыс|weekend/.test(s)) days = 2;
  else if (/недел|апта|week/.test(s)) days = 7;
  let people: number | undefined;
  const pm = s.match(/(\d+)\s*(?:чел|человек|адам|people|persons|travel|путешеств)/);
  if (pm) people = parseInt(pm[1]);
  else if (/вдвоём|вдвоем|на двоих|екеуміз|екі адам|for two|couple|two of us/.test(s)) people = 2;
  else if (/семь|отбасы|family/.test(s)) people = 4;
  const region = (Object.keys(REGION_WORDS) as RegionId[]).find((r) => REGION_WORDS[r].some((w) => s.includes(w)));
  const interests = (Object.keys(CAT_WORDS) as Category[]).filter((c) => CAT_WORDS[c].some((w) => s.includes(w)));
  const place = PLACES.find((p) =>
    [p.name.ru, p.name.kk, p.name.en].some((n) =>
      n
        .toLowerCase()
        .split(/[\s-]+/)
        .filter((w) => w.length > 3 && !STOP.has(w))
        .some((w) => s.includes(w.slice(0, Math.max(4, Math.min(w.length - 2, 5))))),
    ),
  );
  return {
    s,
    budget,
    days,
    people,
    region,
    interests,
    place: region && place && place.region !== region && !s.includes(place.name.ru.toLowerCase()) ? undefined : place,
    wantsRoute: /маршрут|бағыт|route|itinerar|план|жоспар|plan|составь|құр/.test(s),
    wantsCheap: /недорог|дешев|дёшев|бюджетн|арзан|cheap|inexpensive|afford|бесплат|тегін|free/.test(s),
    wantsBeauty: /красив|әдемі|beautiful|scenic|фото|photo/.test(s),
    wantsWeekend: /выходн|демалыс|weekend/.test(s),
    wantsTransport: /транспорт|доехать|добрат|көлік|жет|transport|get to|поезд|самол|flight|train/.test(s),
    wantsLodging: /жиль|отел|гостин|хостел|қонақ|hotel|hostel|stay|ночев/.test(s),
    wantsFood: /еда|поесть|кухн|ресторан|тамақ|food|eat|cuisine/.test(s),
    greeting: /^(привет|здравств|сәлем|салем|hi|hello|hey)\b/.test(s.trim()),
  };
}

const L3 = (p: Place, lang: Lang) => p.name[lang];
const bullet = (p: Place, lang: Lang) =>
  `- **${L3(p, lang)}** — ${p.desc[lang]} (${p.hours >= 6 ? pick(lang, ["целый день", "толық күн", "full day"]) : `${p.hours} ${pick(lang, ["ч", "сағ", "h"])}`}, ${p.cost === 0 ? pick(lang, ["бесплатно", "тегін", "free"]) : money(p.cost, lang)})`;

const DISCLAIMER: T3 = [
  "_Цифры ориентировочные (демо-режим), проверьте актуальные цены перед поездкой._",
  "_Сандар шамамен берілген (демо-режим), сапар алдында өзекті бағаларды тексеріңіз._",
  "_Figures are approximate (demo mode); check current prices before you go._",
];

function guidance(region: RegionId, lang: Lang, parts: { t: boolean; l: boolean; f: boolean }) {
  const r = REGIONS.find((x) => x.id === region)!;
  const out: string[] = [];
  if (parts.t) out.push(`${pick(lang, ["**Как добраться:**", "**Қалай жетуге болады:**", "**Getting there:**"])} ${r.gettingThere[lang]}`);
  if (parts.l) out.push(`${pick(lang, ["**Жильё:**", "**Тұрғын үй:**", "**Lodging:**"])} ${pick(lang, ["гостевой дом или недорогой отель", "қонақ үй не арзан қонақүй", "a guesthouse or budget hotel"])} ${money(r.lodging, lang)} ${pick(lang, ["за номер в сутки", "бөлмеге тәулігіне", "per room per night"])}.`);
  if (parts.f) out.push(`${pick(lang, ["**Еда:**", "**Тамақ:**", "**Food:**"])} ${money(r.food, lang)} ${pick(lang, ["на человека в день в столовых и кафе — попробуйте бешбармак, лагман и баурсаки.", "бір адамға күніне асхана мен кафеде — бешбармақ, лағман, бауырсақ татып көріңіз.", "per person per day in canteens and cafés — try beshbarmak, lagman and baursak."])}`);
  return out.join("\n");
}

function routeAnswer(p: ReturnType<typeof parse>, lang: Lang, variant: number): Omit<AiMessage, "id" | "role"> {
  const region: RegionId = p.region ?? (p.budget && p.budget < 60000 ? "shymkent" : "almaty");
  const days = Math.min(7, Math.max(1, p.days ?? 2));
  const travelers = Math.min(20, Math.max(1, p.people ?? 1));
  const budget = p.budget ?? days * travelers * 25000;
  const input: PlanInput = { region, days, budget, travelers, interests: p.interests };
  const res = generatePlan(input);
  const est = estimateTrip(region, days, travelers, res.plan);
  const r = REGIONS.find((x) => x.id === region)!;
  const intro: T3[] = [
    [`Вот черновик на ${days} дн. в регионе «${r.name.ru}» для ${travelers} чел. с бюджетом ${money(budget, lang)}:`, `«${r.name.kk}» өңірінде ${travelers} адамға ${days} күндік жоба, бюджет ${money(budget, lang)}:`, `Here's a ${days}-day draft in ${r.name.en} for ${travelers} traveler(s), budget ${money(budget, lang)}:`],
    [`Собрал(а) компактный маршрут по региону «${r.name.ru}» — без переездов через всю страну:`, `«${r.name.kk}» өңірі бойынша ықшам бағыт — бүкіл елді аралаусыз:`, `A compact ${r.name.en} route — no cross-country transfers:`],
  ];
  const lines: string[] = [pick(lang, intro[variant % 2])];
  if (!p.region) lines.push(pick(lang, [`(Регион не указан — выбрал(а) ${r.name.ru} как удобный вариант под такой бюджет.)`, `(Өңір көрсетілмеген — бұл бюджетке ыңғайлы ${r.name.kk} таңдалды.)`, `(No region given — I chose ${r.name.en} as a good fit for this budget.)`]));
  res.plan.forEach((d, i) => {
    const names = d.stops.map((id) => PLACES.find((x) => x.id === id)!.name[lang]);
    lines.push(`- **${pick(lang, ["День", "Күн", "Day"])} ${i + 1}:** ${names.length ? names.join(" → ") : r.freeDay[lang]}`);
  });
  lines.push("");
  lines.push(`${pick(lang, ["**Оценка:**", "**Баға:**", "**Estimate:**"])} ${money(est.total, lang)} (${money(est.perPerson, lang)} ${pick(lang, ["на человека", "бір адамға", "per person"])}) — ${pick(lang, ["жильё", "тұрғын үй", "lodging"])} ${money(est.lodging, lang)}, ${pick(lang, ["еда", "тамақ", "food"])} ${money(est.food, lang)}, ${pick(lang, ["транспорт", "көлік", "transport"])} ${money(est.transport, lang)}, ${pick(lang, ["билеты", "билеттер", "tickets"])} ${money(est.tickets, lang)}.`);
  if (res.overBudget) lines.push(pick(lang, ["Бюджет плотный: даже базовые расходы близки к лимиту. Можно сократить ночёвки или ехать компанией.", "Бюджет тығыз: негізгі шығындардың өзі шекке жақын. Түнеуді қысқартуға не топпен баруға болады.", "The budget is tight: basics alone are near the limit. Consider fewer nights or travelling as a group."]));
  if (res.usedFallback) lines.push(pick(lang, ["По выбранным интересам в этом регионе мест мало, поэтому добавил(а) лучшие из остальных.", "Бұл өңірде таңдалған қызығушылық бойынша орын аз, сондықтан басқаларының үздігін қостым.", "Few matches for those interests here, so I added the region's best alternatives."]));
  lines.push(guidance(region, lang, { t: true, l: days > 1, f: true }));
  lines.push(pick(lang, DISCLAIMER));
  return { text: lines.join("\n"), plan: { input, days: res.plan }, places: res.plan.flatMap((d) => d.stops) };
}

function compose(text: string, lang: Lang, turn: number): Omit<AiMessage, "id" | "role"> {
  const p = parse(text);

  if (p.place && !p.wantsRoute) {
    const pl = p.place;
    const lines = [
      `**${pl.name[lang]}** · ${pl.area[lang]}`,
      pl.desc[lang],
      pl.history[lang],
      `${pick(lang, ["**Особенности:**", "**Ерекшеліктері:**", "**Highlights:**"])}`,
      ...pl.features.map((f) => `- ${f[lang]}`),
      `${pick(lang, ["**Лучший сезон:**", "**Ең жақсы маусым:**", "**Best season:**"])} ${pl.season[lang]}`,
      `${pick(lang, ["**Ориентировочно:**", "**Шамамен:**", "**Approx.:**"])} ${pl.cost === 0 ? pick(lang, ["бесплатно", "тегін", "free"]) : `${money(pl.cost, lang)} (${pl.costNote[lang]})`}, ${pl.hours >= 6 ? pick(lang, ["нужен целый день", "толық күн қажет", "needs a full day"]) : `${pl.hours} ${pick(lang, ["ч", "сағ", "h"])}`}.`,
    ];
    if (p.wantsTransport || p.wantsLodging || p.wantsFood) lines.push(guidance(pl.region, lang, { t: p.wantsTransport, l: p.wantsLodging, f: p.wantsFood }));
    lines.push(pick(lang, DISCLAIMER));
    const near = PLACES.filter((x) => x.region === pl.region && x.id !== pl.id).slice(0, 2).map((x) => x.id);
    return { text: lines.join("\n"), places: [pl.id, ...near] };
  }

  if (p.wantsRoute || p.budget || (p.days && p.days > 0)) return routeAnswer(p, lang, turn);

  if (p.wantsWeekend) {
    const home = p.region;
    const pool = PLACES.filter((x) => (home ? x.region === home : true) && x.months.includes(new Date().getMonth() + 1));
    const list = (pool.length ? pool : PLACES).slice().sort((a, b) => a.cost - b.cost).slice(turn % 2, (turn % 2) + 4);
    const lines = [
      pick(lang, ["На выходные лучше выбрать одну базу и 1–2 близкие точки. Вот что подходит по сезону прямо сейчас:", "Демалысқа бір база мен 1–2 жақын нүктені таңдаған жөн. Дәл қазір маусымға сай келетіндер:", "For a weekend, pick one base and 1–2 nearby stops. Here's what's in season now:"]),
      ...list.map((x) => bullet(x, lang)),
      pick(lang, ["Скажите город и бюджет — соберу план на 2 дня.", "Қала мен бюджетті айтыңыз — 2 күндік жоспар құрамын.", "Tell me your city and budget and I'll build a 2-day plan."]),
      pick(lang, DISCLAIMER),
    ];
    return { text: lines.join("\n"), places: list.map((x) => x.id) };
  }

  if (p.wantsCheap) {
    const pool = PLACES.filter((x) => (p.region ? x.region === p.region : true) && (p.interests.length ? x.categories.some((c) => p.interests.includes(c)) : true));
    const list = pool.slice().sort((a, b) => a.cost - b.cost || a.hours - b.hours).slice(0, 5);
    const lines = [
      pick(lang, ["Самые недорогие места из каталога (вход и типичный местный трансфер):", "Каталогтағы ең арзан орындар (кіру және әдеттегі жергілікті трансфер):", "The most affordable catalog places (entry plus typical local transfer):"]),
      ...list.map((x) => bullet(x, lang)),
      pick(lang, ["Совет: на юге (Шымкент, Туркестан) жильё и еда обычно дешевле, чем в Алматы и Астане.", "Кеңес: оңтүстікте (Шымкент, Түркістан) тұрғын үй мен тамақ әдетте Алматы мен Астанадан арзан.", "Tip: in the south (Shymkent, Turkestan) lodging and food usually cost less than in Almaty or Astana."]),
      pick(lang, DISCLAIMER),
    ];
    return { text: lines.join("\n"), places: list.map((x) => x.id) };
  }

  if (p.region || p.wantsBeauty || p.interests.length) {
    const pool = PLACES.filter((x) => (p.region ? x.region === p.region : true) && (p.interests.length ? x.categories.some((c) => p.interests.includes(c)) : true));
    const list = (pool.length ? pool : PLACES).slice(0, 5);
    const r = p.region ? REGIONS.find((x) => x.id === p.region)! : null;
    const lines = [
      r ? `**${r.name[lang]}** — ${r.tagline[lang]}.` : pick(lang, ["Подборка из каталога по вашему запросу:", "Сұрауыңыз бойынша каталогтан іріктеме:", "A catalog selection for your request:"]),
      ...list.map((x) => bullet(x, lang)),
    ];
    if (r && (p.wantsTransport || p.wantsLodging || p.wantsFood)) lines.push(guidance(r.id, lang, { t: p.wantsTransport, l: p.wantsLodging, f: p.wantsFood }));
    lines.push(pick(lang, ["Могу превратить это в маршрут — напишите количество дней и бюджет.", "Мұны бағытқа айналдыра аламын — күн саны мен бюджетті жазыңыз.", "I can turn this into a route — tell me the days and budget."]));
    return { text: lines.join("\n"), places: list.map((x) => x.id) };
  }

  if (p.wantsTransport || p.wantsLodging || p.wantsFood) {
    const region = p.region ?? "almaty";
    return { text: [guidance(region, lang, { t: p.wantsTransport, l: p.wantsLodging, f: p.wantsFood }), pick(lang, ["Уточните город — дам советы именно для него.", "Қаланы нақтылаңыз — соған арнайы кеңес беремін.", "Name a city and I'll tailor the advice."]), pick(lang, DISCLAIMER)].join("\n") };
  }

  const helpers: T3[] = [
    ["Я пока демо и понимаю запросы про регионы, дни, бюджет, количество людей и конкретные места. Например: «3 дня в Мангистау на двоих, бюджет 200 000».", "Мен әзірге демомын, өңір, күн, бюджет, адам саны және нақты орындар туралы сұрауларды түсінемін. Мысалы: «Маңғыстауда екі адамға 3 күн, бюджет 200 000».", "I'm a demo and understand regions, days, budget, group size and specific places. Try: '3 days in Mangystau for two, budget 200,000'."],
    ["Не совсем понял(а) запрос. Попробуйте назвать место (например, «Каинды») или регион и интересы — «история в Туркестане».", "Сұрауды толық түсінбедім. Орынды (мысалы, «Қайыңды») не өңір мен қызығушылықты атаңыз — «Түркістандағы тарих».", "I didn't quite get that. Try naming a place (e.g. 'Kaindy') or a region and interest — 'history in Turkestan'."],
  ];
  const greet: T3 = ["Сәлем! Рад(а) помочь спланировать поездку.", "Сәлем! Сапарды жоспарлауға көмектесуге қуаныштымын.", "Salem! Happy to help plan your trip."];
  return { text: (p.greeting ? pick(lang, greet) + "\n" : "") + pick(lang, helpers[turn % 2]) };
}

let failNext = false;
/** Test hook: makes the next demo reply fail so the error UI can be exercised. */
export const simulateFailure = () => {
  failNext = true;
};

export const demoProvider: AiProvider = {
  id: "demo-local",
  isDemo: true,
  async reply(history, lang) {
    const last = [...history].reverse().find((m) => m.role === "user");
    await new Promise((r) => setTimeout(r, 650 + Math.random() * 700));
    if (failNext) {
      failNext = false;
      throw new Error("demo failure");
    }
    if (!last) throw new Error("empty");
    const turn = history.filter((m) => m.role === "user").length;
    const out = compose(last.text, lang, turn);
    return { id: Math.random().toString(36).slice(2), role: "assistant", ...out };
  },
};

export const aiProvider: AiProvider = demoProvider;
