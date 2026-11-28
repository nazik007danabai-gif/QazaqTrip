import type { Lang } from "@/data/places";

const messages = {
  install: ["Установить приложение", "Қолданбаны орнату", "Install app"],
  title: ["QazaqTrip на вашем устройстве", "Құрылғыңыздағы QazaqTrip", "QazaqTrip on your device"],
  description: [
    "Те же маршруты и аккаунт — в отдельном окне, без App Store и Google Play.",
    "Сол бағыттар мен аккаунт — App Store және Google Play-сіз, жеке терезеде.",
    "The same routes and account in a separate window, without an app store.",
  ],
  ios: [
    "На iPhone откройте эту ссылку в Safari. Нажмите «Поделиться» → «На экран “Домой”» → включите «Открывать как веб-приложение», если этот переключатель показан → «Добавить». Запускайте QazaqTrip новым значком на главном экране.",
    "iPhone-да осы сілтемені Safari арқылы ашыңыз. «Бөлісу» → «Басты экранға қосу» → көрсетілсе, «Веб-қолданба ретінде ашу» параметрін қосыңыз → «Қосу». QazaqTrip қолданбасын басты экрандағы жаңа белгішеден ашыңыз.",
    "On iPhone, open this link in Safari. Tap Share → Add to Home Screen → enable Open as Web App if offered → Add. Launch QazaqTrip from its new Home Screen icon.",
  ],
  other: [
    "На Android откройте меню Chrome → «Установить приложение» или «Добавить на главный экран». На ноутбуке используйте значок установки в адресной строке Chrome/Edge или меню браузера. Если пункт недоступен, сайт можно использовать как обычно.",
    "Android-та Chrome мәзірінен «Қолданбаны орнату» не «Басты экранға қосу» таңдаңыз. Ноутбукте Chrome/Edge мекенжай жолағындағы орнату белгішесін не браузер мәзірін пайдаланыңыз. Бұл тармақ болмаса, сайт әдеттегідей жұмыс істейді.",
    "On Android, open the Chrome menu → Install app or Add to Home Screen. On a laptop, use the install icon in Chrome/Edge's address bar or browser menu. If unavailable, keep using the website normally.",
  ],
  dev: [
    "Это предпросмотр разработки. Для установки используйте опубликованный HTTPS-адрес: безопасный офлайн-кеш включён в production-сборке.",
    "Бұл әзірлеу алдын ала көрінісі. Орнату үшін жарияланған HTTPS-мекенжайын пайдаланыңыз: қауіпсіз офлайн-кэш production жинағында қосылған.",
    "This is a development preview. Install from the published HTTPS address: secure offline caching is enabled in the production build.",
  ],
  safari: [
    "Если сайт открыт внутри другого приложения, сначала откройте ссылку в Safari.",
    "Сайт басқа қолданбаның ішінде ашылса, алдымен сілтемені Safari-де ашыңыз.",
    "If this page is inside another app's browser, open the link in Safari first.",
  ],
  offline: [
    "Нет интернета. Доступны ранее загруженные статические страницы и фотографии. Вход, облачные данные и карта требуют сети. Не закрывайте вкладку с несохранёнными изменениями: после подключения запись повторится.",
    "Интернет жоқ. Бұрын жүктелген статикалық беттер мен фотолар қолжетімді. Кіру, бұлттағы деректер және карта үшін желі қажет. Сақталмаған өзгерістері бар бетті жаппаңыз: байланыс қалпына келгенде жазу қайталанады.",
    "You're offline. Previously loaded static pages and photos are available. Sign-in, cloud data and map tiles need a connection. Keep this tab open if changes are unsaved; saving will retry when reconnected.",
  ],
  offlineScope: [
    "Личные маршруты и данные аккаунта не сохраняются в офлайн-кеше. После перезапуска без сети личные разделы могут быть недоступны.",
    "Жеке бағыттар мен аккаунт деректері офлайн-кэште сақталмайды. Желісіз қайта ашқанда жеке бөлімдер қолжетімсіз болуы мүмкін.",
    "Personal routes and account data are not stored in the offline cache. Personal pages may be unavailable after reopening without a connection.",
  ],
  online: [
    "Подключение восстановлено. Облачное сохранение возобновляется; дождитесь завершения синхронизации.",
    "Байланыс қалпына келді. Бұлтқа сақтау жалғасады; синхрондау аяқталғанша күтіңіз.",
    "Connection restored. Cloud saving is resuming; wait for synchronization to finish.",
  ],
  update: ["Доступна новая версия QazaqTrip", "QazaqTrip жаңа нұсқасы қолжетімді", "A new QazaqTrip version is available"],
  updateAction: ["Обновить", "Жаңарту", "Update"],
  updateConfirm: [
    "Обновление перезагрузит приложение. Убедитесь, что заполненные формы сохранены. Продолжить?",
    "Жаңарту қолданбаны қайта жүктейді. Толтырылған пішіндер сақталғанына көз жеткізіңіз. Жалғастыру керек пе?",
    "Updating reloads the app. Make sure your forms are saved. Continue?",
  ],
  pending: [
    "Перед обновлением дождитесь сохранения данных или устраните ошибку синхронизации.",
    "Жаңарту алдында деректер сақталғанша күтіңіз не синхрондау қатесін түзетіңіз.",
    "Wait for data to finish saving or resolve the synchronization error before updating.",
  ],
  close: ["Закрыть", "Жабу", "Close"],
  hide: ["Скрыть подсказку установки", "Орнату кеңесін жасыру", "Hide install tip"],
  failure: [
    "Не удалось подготовить офлайн-режим. Сайт продолжает работать при подключении к интернету.",
    "Офлайн режимін дайындау мүмкін болмады. Сайт интернет қосулы кезде жұмыс істейді.",
    "Offline support could not be prepared. The website still works while connected.",
  ],
} as const;
export type PwaKey = keyof typeof messages;
export function pwaText(lang: Lang, key: PwaKey): string {
  return messages[key][lang === "ru" ? 0 : lang === "kk" ? 1 : 2];
}
