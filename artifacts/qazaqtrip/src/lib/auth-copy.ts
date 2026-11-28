import type { Lang } from "@/data/places";

const messages = {
  login: ["Войти", "Кіру", "Log in"],
  signup: ["Создать аккаунт", "Аккаунт ашу", "Create account"],
  welcome: ["Ваше следующее путешествие начинается здесь", "Келесі саяхатыңыз осы жерден басталады", "Your next journey starts here"],
  subtitle: ["Сохраняйте любимые места и маршруты — на любом устройстве.", "Сүйікті орындар мен бағыттарды кез келген құрылғыда сақтаңыз.", "Keep your favorite places and trips with you, on every device."],
  email: ["Электронная почта", "Электрондық пошта", "Email"],
  password: ["Пароль QazaqTrip", "QazaqTrip құпиясөзі", "QazaqTrip password"],
  confirm: ["Повторите пароль", "Құпиясөзді қайталаңыз", "Confirm password"],
  passwordHint: ["Не менее 12 символов. Создайте отдельный пароль, не пароль от почты.", "Кемінде 12 таңба. Пошта құпиясөзін емес, бөлек құпиясөз жасаңыз.", "At least 12 characters. Create a separate password, not your email password."],
  name: ["Имя", "Аты", "Name"],
  google: ["Продолжить с Google", "Google арқылы жалғастыру", "Continue with Google"],
  phone: ["Номер телефона", "Телефон нөмірі", "Phone number"],
  country: ["Код страны", "Ел коды", "Country code"],
  byEmail: ["По почте", "Пошта арқылы", "Email"],
  byPhone: ["По телефону", "Телефон арқылы", "Phone"],
  forgot: ["Забыли пароль?", "Құпиясөзді ұмыттыңыз ба?", "Forgot password?"],
  reset: ["Восстановить пароль", "Құпиясөзді қалпына келтіру", "Reset password"],
  newPassword: ["Новый пароль", "Жаңа құпиясөз", "New password"],
  updatePassword: ["Сохранить новый пароль", "Жаңа құпиясөзді сақтау", "Save new password"],
  sendCode: ["Отправить SMS-код", "SMS кодын жіберу", "Send SMS code"],
  code: ["Код из SMS", "SMS коды", "SMS code"],
  verify: ["Подтвердить и войти", "Растау және кіру", "Verify and log in"],
  resend: ["Отправить код ещё раз", "Кодты қайта жіберу", "Resend code"],
  changePhone: ["Изменить номер", "Нөмірді өзгерту", "Change number"],
  sentCode: ["Код отправлен. Введите его ниже.", "Код жіберілді. Оны төменде енгізіңіз.", "Code sent. Enter it below."],
  checkEmail: ["Проверьте почту: откройте ссылку для подтверждения аккаунта.", "Поштаңызды тексеріңіз: аккаунтты растау сілтемесін ашыңыз.", "Check your email and open the link to confirm your account."],
  resetSent: ["Если аккаунт существует, письмо со ссылкой отправлено. Проверьте также спам.", "Аккаунт бар болса, сілтемесі бар хат жіберілді. Спамды да тексеріңіз.", "If an account exists, a reset link has been sent. Check spam too."],
  passwordUpdated: ["Пароль изменён. Войдите с новым паролем.", "Құпиясөз өзгертілді. Жаңа құпиясөзбен кіріңіз.", "Password updated. Log in with your new password."],
  invalid: ["Проверьте данные. Пароли должны совпадать, номер — содержать код страны.", "Деректерді тексеріңіз. Құпиясөздер сәйкес келуі, нөмірде ел коды болуы керек.", "Check your details. Passwords must match and phone numbers need a country code."],
  error: ["Запрос авторизации завершился ошибкой. Откройте технические подробности для диагностики.", "Кіру сұрауында қате болды. Диагностика үшін техникалық мәліметтерді ашыңыз.", "Authentication request failed. Open the technical details for diagnostics."],
  credentials: ["Неверные данные для входа или почта ещё не подтверждена.", "Кіру деректері қате немесе пошта әлі расталмаған.", "Invalid login details or email not confirmed yet."],
  otpError: ["Код неверен или истёк. Запросите новый.", "Код қате немесе мерзімі өткен. Жаңасын сұраңыз.", "Code is invalid or expired. Request a new one."],
  rate: ["Supabase отклонил запрос по лимиту. Администратору нужно проверить Auth Rate Limits.", "Supabase сұрауды лимитке байланысты қабылдамады. Әкімші Auth Rate Limits баптауларын тексеруі керек.", "Supabase rejected the request due to a rate limit. An administrator must check Auth Rate Limits."],
  emailRate: ["Достигнут серверный лимит отправки писем. Администратору нужно проверить SMTP и Email Rate Limits в Supabase.", "Хат жіберудің серверлік лимитіне жетті. Әкімші Supabase ішіндегі SMTP және Email Rate Limits баптауларын тексеруі керек.", "The server email sending limit was reached. An administrator must check SMTP and Email Rate Limits in Supabase."],
  smsRate: ["Достигнут лимит отправки SMS. Администратору нужно проверить SMS Rate Limits и квоту провайдера.", "SMS жіберу лимитіне жетті. Әкімші SMS Rate Limits және провайдер квотасын тексеруі керек.", "The SMS sending limit was reached. An administrator must check SMS Rate Limits and provider quotas."],
  phoneProvider: ["В Supabase выключен вход по телефону или недоступен SMS-провайдер. Нужна настройка Phone Provider.", "Supabase ішінде телефонмен кіру өшірілген немесе SMS провайдері қолжетімсіз. Phone Provider баптауы қажет.", "Phone sign-in is disabled in Supabase or the SMS provider is unavailable. Phone Provider configuration is required."],
  emailDelivery: ["Supabase отклонил отправку письма. Администратору нужно проверить Email Provider, SMTP и Auth Logs.", "Supabase хат жіберуді қабылдамады. Әкімші Email Provider, SMTP және Auth Logs тексеруі керек.", "Supabase rejected email delivery. An administrator must check Email Provider, SMTP and Auth Logs."],
  smsDelivery: ["SMS-провайдер не отправил сообщение. Администратору нужно проверить его настройки, баланс и разрешённые страны.", "SMS провайдері хабарламаны жібермеді. Әкімші оның баптауларын, балансын және рұқсат етілген елдерді тексеруі керек.", "The SMS provider could not send the message. An administrator must check configuration, balance and allowed countries."],
  diagnosticDetails: ["Технические подробности без личных данных", "Жеке деректерсіз техникалық мәліметтер", "Technical details without personal data"],
  unavailable: ["Авторизация ещё не настроена", "Авторизация әлі бапталмаған", "Authentication is not configured yet"],
  setup: ["Для включения входа администратору нужно настроить Supabase по инструкции SUPABASE_SETUP.md. Демо-вход и фиктивные SMS не используются.", "Кіруді қосу үшін әкімші SUPABASE_SETUP.md нұсқаулығымен Supabase баптауы керек. Жалған кіру мен SMS қолданылмайды.", "An administrator must configure Supabase using SUPABASE_SETUP.md. No simulated login or SMS is used."],
  loading: ["Загрузка…", "Жүктелуде…", "Loading…"],
  logout: ["Выйти", "Шығу", "Log out"],
  show: ["Показать пароль", "Құпиясөзді көрсету", "Show password"],
  hide: ["Скрыть пароль", "Құпиясөзді жасыру", "Hide password"],
  or: ["или", "немесе", "or"],
  back: ["Вернуться ко входу", "Кіруге оралу", "Back to login"],
  syncing: ["Сохраняем в облако… Не закрывайте страницу.", "Бұлтқа сақталуда… Бетті жаппаңыз.", "Saving to cloud… Keep this page open."],
  syncError: ["Не удалось сохранить изменения. Они пока только в памяти этой вкладки.", "Өзгерістер сақталмады. Олар әзірге тек осы қойынды жадында.", "Changes could not be saved. They are only in this tab's memory."],
  loadError: ["Не удалось загрузить личные данные. Проверьте настройки Supabase и соединение.", "Жеке деректер жүктелмеді. Supabase баптауларын және байланысты тексеріңіз.", "Could not load personal data. Check Supabase setup and your connection."],
  retry: ["Повторить", "Қайталау", "Retry"],
  conflict: ["Данные изменились на другом устройстве. Обновите страницу, чтобы загрузить их. Несохранённые изменения этой вкладки будут потеряны.", "Деректер басқа құрылғыда өзгерді. Жүктеу үшін бетті жаңартыңыз. Осы қойындының сақталмаған өзгерістері жоғалады.", "Data changed on another device. Reload to load it. Unsaved changes in this tab will be lost."],
  linked: ["Google-аккаунт подключён", "Google аккаунты қосылды", "Google account connected"],
  linkGoogle: ["Привязать Google к этому аккаунту", "Google-ды осы аккаунтқа байланыстыру", "Link Google to this account"],
  account: ["Личный кабинет", "Жеке кабинет", "Your account"],
  accountSub: ["Личные данные доступны только вам. Маршруты, избранное и расчёты синхронизируются через Supabase.", "Жеке деректер тек сізге қолжетімді. Бағыттар, таңдаулылар мен есептер Supabase арқылы синхрондалады.", "Only you can access your personal data. Routes, favorites and estimates sync through Supabase."],
  legacy: ["Перенести старые данные этого браузера в мой аккаунт", "Осы браузердің ескі деректерін аккаунтыма көшіру", "Import this browser's old guest data into my account"],
  legacyConfirm: ["Перенести старые гостевые данные в этот аккаунт? Делайте это только если они ваши.", "Ескі қонақ деректерін осы аккаунтқа көшіру керек пе? Тек өз деректеріңізді көшіріңіз.", "Import old guest data into this account? Only do this if it belongs to you."],
  recoveryRequired: ["Откройте действующую ссылку восстановления из письма. При необходимости запросите новую.", "Хаттағы жарамды қалпына келтіру сілтемесін ашыңыз. Қажет болса жаңасын сұраңыз.", "Open a valid recovery link from your email. Request a new one if needed."],
  provider: ["Провайдер входа недоступен. Администратору нужно проверить настройки Supabase.", "Кіру провайдері қолжетімсіз. Әкімші Supabase баптауларын тексеруі керек.", "Sign-in provider unavailable. An administrator should check Supabase settings."],
} as const;

export type AuthKey = keyof typeof messages;
export const authText = (lang: Lang, key: AuthKey) => messages[key][{ ru: 0, kk: 1, en: 2 }[lang]];

export function authErrorKey(error: unknown): AuthKey {
  const details = error as { code?: string; status?: number; message?: string } | null;
  const code = typeof details?.code === "string" ? details.code : "";
  const message = typeof details?.message === "string" ? details.message.toLowerCase() : "";
  if (code === "unsaved_changes") return "syncError";
  if (code === "over_email_send_rate_limit" || message === "email rate limit exceeded") return "emailRate";
  if (code === "over_sms_send_rate_limit") return "smsRate";
  if (code === "phone_provider_disabled" || message === "unsupported phone provider") return "phoneProvider";
  if (code === "email_provider_disabled" || code === "email_address_not_authorized"
    || message === "error sending confirmation email" || message === "error sending recovery email") return "emailDelivery";
  if (code === "sms_send_failed") return "smsDelivery";
  if (code.includes("rate") || details?.status === 429) return "rate";
  if (code === "invalid_credentials" || code === "email_not_confirmed") return "credentials";
  if (code === "otp_expired" || code === "otp_disabled") return "otpError";
  if (code === "provider_disabled" || code === "validation_failed" || code === "identity_already_exists") return "provider";
  return "error";
}
