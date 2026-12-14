// Traducciones del panel y de los toasts. El idioma sigue al de Steam (el de la
// consola); si no es uno de los incluidos, se usa inglés.
//
// Límite de los toasts (altura fija en Steam): título ≤ 28 y cuerpo ≤ 34 de
// ancho, contando doble los caracteres anchos (chino, japonés, coreano), con
// valores extremos: 100% y 999 min. tests/notifications.test.mjs lo comprueba.

type N = number | null;

export type Strings = {
  settingsTitle: string;
  loading: string;
  readError: string;
  retry: string;
  batteryTitle: string;
  batteryUnavailable: string;
  states: Record<"Charging" | "Discharging" | "Full" | "Not charging" | "Unknown", string>;
  estimate: (minutes: N, target: N) => string;
  estimateUnavailable: string;
  notificationsTitle: string;
  enable: string;
  finalToggle: string;
  earlyToggle: string;
  duration: string;
  limitsTitle: string;
  lowLimit: string;
  chargeLimit: string;
  margin: string;
  reduceMargin: (points: number) => string;
  disableEarly: string;
  earlyAt: (discharging: number, charging: number) => string;
  configTitle: string;
  configSummary: (hysteresis: number, seconds: number) => string;
  saving: string;
  save: string;
  saved: string;
  saveError: string;
  testError: string;
  testGeneral: string;
  testPending: string;
  testEach: string;
  cases: Record<"early_low_battery" | "low_battery" | "early_charging" | "charging", string>;
  toast: {
    earlyLowTitle: (capacity: N) => string;
    lowTitle: (capacity: N) => string;
    earlyChargeTitle: (capacity: N) => string;
    chargeTitle: (capacity: N) => string;
    towards: (minutes: N, target: N) => string;
    towardsUnknown: (target: N) => string;
    lowLeft: (minutes: N) => string;
    lowReached: string;
    chargeReached: string;
    testBody: string;
  };
};

const en: Strings = {
  settingsTitle: "Battery settings",
  loading: "Loading…",
  readError: "Couldn't load the settings.",
  retry: "Retry",
  batteryTitle: "Battery",
  batteryUnavailable: "Battery reading unavailable",
  states: {
    Charging: "Charging", Discharging: "Discharging", Full: "Fully charged",
    "Not charging": "Charging paused", Unknown: "Unknown status",
  },
  estimate: (m, t) => `About ${m} min to reach ${t}%.`,
  estimateUnavailable: "Estimated time unavailable",
  notificationsTitle: "Notifications",
  enable: "Enable notifications",
  finalToggle: "Alert when reaching the limit",
  earlyToggle: "Alert before reaching it",
  duration: "Time on screen (s)",
  limitsTitle: "Limits",
  lowLimit: "Discharge limit (%)",
  chargeLimit: "Charge limit (%)",
  margin: "Early warning margin (points)",
  reduceMargin: (n) => `Reduce the margin to ${n} points or less.`,
  disableEarly: "With these limits, turn off the early warning.",
  earlyAt: (a, b) => `Early warning at ${a}% when discharging and ${b}% when charging.`,
  configTitle: "Configuration",
  configSummary: (h, s) => `Hysteresis ${h} points · Reading every ${s} s`,
  saving: "Saving…",
  save: "Save settings",
  saved: "Settings saved.",
  saveError: "Couldn't save the settings.",
  testError: "Couldn't send the test notification.",
  testGeneral: "Test notification",
  testPending: "Test in 5 s · Close the panel",
  testEach: "Test each alert",
  cases: {
    early_low_battery: "Early discharge warning",
    low_battery: "Discharge limit reached",
    early_charging: "Early charge warning",
    charging: "Charge limit reached",
  },
  toast: {
    earlyLowTitle: (c) => `Battery at ${c}%`,
    lowTitle: (c) => `Battery low: ${c}%`,
    earlyChargeTitle: (c) => `Charging: ${c}%`,
    chargeTitle: (c) => `Charged to ${c}%`,
    towards: (m, t) => `About ${m} min to reach ${t}%`,
    towardsUnknown: (t) => `Limit ${t}% · time unavailable`,
    lowLeft: (m) => `About ${m} min of battery left`,
    lowReached: "Discharge limit reached",
    chargeReached: "Charge limit reached",
    testBody: "Test notification",
  },
};

const es: Strings = {
  settingsTitle: "Ajustes de batería",
  loading: "Cargando…",
  readError: "No se pudieron leer los ajustes.",
  retry: "Reintentar",
  batteryTitle: "Batería",
  batteryUnavailable: "Lectura de batería no disponible",
  states: {
    Charging: "Cargando", Discharging: "Descargando", Full: "Carga completa",
    "Not charging": "Carga en pausa", Unknown: "Estado desconocido",
  },
  estimate: (m, t) => `Aproximadamente ${m} min para alcanzar el ${t}%.`,
  estimateUnavailable: "Tiempo estimado no disponible",
  notificationsTitle: "Notificaciones",
  enable: "Activar notificaciones",
  finalToggle: "Avisar al llegar al límite",
  earlyToggle: "Avisar antes de llegar",
  duration: "Duración en pantalla (s)",
  limitsTitle: "Límites",
  lowLimit: "Límite de descarga (%)",
  chargeLimit: "Límite de carga (%)",
  margin: "Margen de aviso (puntos)",
  reduceMargin: (n) => `Reduce el margen a ${n} puntos o menos.`,
  disableEarly: "Para estos límites, desactiva el aviso anticipado.",
  earlyAt: (a, b) => `Aviso previo al ${a}% al descargar y al ${b}% al cargar.`,
  configTitle: "Configuración",
  configSummary: (h, s) => `Histéresis de ${h} puntos · Lectura cada ${s} s`,
  saving: "Guardando…",
  save: "Guardar ajustes",
  saved: "Ajustes guardados.",
  saveError: "No se pudieron guardar los ajustes.",
  testError: "No se pudo enviar la notificación de prueba.",
  testGeneral: "Probar notificación",
  testPending: "Prueba en 5 s · Cierra el panel",
  testEach: "Probar cada aviso",
  cases: {
    early_low_battery: "Aviso previo de descarga",
    low_battery: "Límite de descarga alcanzado",
    early_charging: "Aviso previo de carga",
    charging: "Límite de carga alcanzado",
  },
  toast: {
    earlyLowTitle: (c) => `Batería al ${c}%`,
    lowTitle: (c) => `Batería baja: ${c}%`,
    earlyChargeTitle: (c) => `Cargando: ${c}%`,
    chargeTitle: (c) => `Carga al ${c}%`,
    towards: (m, t) => `Aprox. ${m} min para llegar al ${t}%`,
    towardsUnknown: (t) => `Límite ${t}% · tiempo no disponible`,
    lowLeft: (m) => `Quedan aprox. ${m} min de batería`,
    lowReached: "Límite de descarga alcanzado",
    chargeReached: "Límite de carga alcanzado",
    testBody: "Notificación de prueba",
  },
};

const pt: Strings = {
  settingsTitle: "Ajustes da bateria",
  loading: "Carregando…",
  readError: "Não foi possível ler os ajustes.",
  retry: "Tentar novamente",
  batteryTitle: "Bateria",
  batteryUnavailable: "Leitura da bateria indisponível",
  states: {
    Charging: "Carregando", Discharging: "Descarregando", Full: "Carga completa",
    "Not charging": "Carga pausada", Unknown: "Estado desconhecido",
  },
  estimate: (m, t) => `Aproximadamente ${m} min para chegar a ${t}%.`,
  estimateUnavailable: "Tempo estimado indisponível",
  notificationsTitle: "Notificações",
  enable: "Ativar notificações",
  finalToggle: "Avisar ao atingir o limite",
  earlyToggle: "Avisar antes de atingir",
  duration: "Tempo na tela (s)",
  limitsTitle: "Limites",
  lowLimit: "Limite de descarga (%)",
  chargeLimit: "Limite de carga (%)",
  margin: "Margem de aviso (pontos)",
  reduceMargin: (n) => `Reduza a margem para ${n} pontos ou menos.`,
  disableEarly: "Com estes limites, desative o aviso antecipado.",
  earlyAt: (a, b) => `Aviso prévio em ${a}% ao descarregar e em ${b}% ao carregar.`,
  configTitle: "Configuração",
  configSummary: (h, s) => `Histerese de ${h} pontos · Leitura a cada ${s} s`,
  saving: "Salvando…",
  save: "Salvar ajustes",
  saved: "Ajustes salvos.",
  saveError: "Não foi possível salvar os ajustes.",
  testError: "Não foi possível enviar a notificação de teste.",
  testGeneral: "Testar notificação",
  testPending: "Teste em 5 s · Feche o painel",
  testEach: "Testar cada aviso",
  cases: {
    early_low_battery: "Aviso prévio de descarga",
    low_battery: "Limite de descarga atingido",
    early_charging: "Aviso prévio de carga",
    charging: "Limite de carga atingido",
  },
  toast: {
    earlyLowTitle: (c) => `Bateria em ${c}%`,
    lowTitle: (c) => `Bateria fraca: ${c}%`,
    earlyChargeTitle: (c) => `Carregando: ${c}%`,
    chargeTitle: (c) => `Carga em ${c}%`,
    towards: (m, t) => `Aprox. ${m} min para chegar a ${t}%`,
    towardsUnknown: (t) => `Limite ${t}% · tempo indisponível`,
    lowLeft: (m) => `Restam aprox. ${m} min de bateria`,
    lowReached: "Limite de descarga atingido",
    chargeReached: "Limite de carga atingido",
    testBody: "Notificação de teste",
  },
};

const fr: Strings = {
  settingsTitle: "Réglages de la batterie",
  loading: "Chargement…",
  readError: "Impossible de lire les réglages.",
  retry: "Réessayer",
  batteryTitle: "Batterie",
  batteryUnavailable: "Lecture de la batterie indisponible",
  states: {
    Charging: "En charge", Discharging: "En décharge", Full: "Charge complète",
    "Not charging": "Charge en pause", Unknown: "État inconnu",
  },
  estimate: (m, t) => `Environ ${m} min pour atteindre ${t}%.`,
  estimateUnavailable: "Temps estimé indisponible",
  notificationsTitle: "Notifications",
  enable: "Activer les notifications",
  finalToggle: "Alerter à la limite",
  earlyToggle: "Alerter avant la limite",
  duration: "Durée d'affichage (s)",
  limitsTitle: "Limites",
  lowLimit: "Limite de décharge (%)",
  chargeLimit: "Limite de charge (%)",
  margin: "Marge d'alerte (points)",
  reduceMargin: (n) => `Réduisez la marge à ${n} points ou moins.`,
  disableEarly: "Avec ces limites, désactivez l'alerte anticipée.",
  earlyAt: (a, b) => `Alerte anticipée à ${a}% en décharge et à ${b}% en charge.`,
  configTitle: "Configuration",
  configSummary: (h, s) => `Hystérésis de ${h} points · Lecture toutes les ${s} s`,
  saving: "Enregistrement…",
  save: "Enregistrer les réglages",
  saved: "Réglages enregistrés.",
  saveError: "Impossible d'enregistrer les réglages.",
  testError: "Impossible d'envoyer la notification de test.",
  testGeneral: "Tester la notification",
  testPending: "Test dans 5 s · Fermez le panneau",
  testEach: "Tester chaque alerte",
  cases: {
    early_low_battery: "Alerte anticipée de décharge",
    low_battery: "Limite de décharge atteinte",
    early_charging: "Alerte anticipée de charge",
    charging: "Limite de charge atteinte",
  },
  toast: {
    earlyLowTitle: (c) => `Batterie à ${c}%`,
    lowTitle: (c) => `Batterie faible : ${c}%`,
    earlyChargeTitle: (c) => `En charge : ${c}%`,
    chargeTitle: (c) => `Chargée à ${c}%`,
    towards: (m, t) => `Env. ${m} min pour atteindre ${t}%`,
    towardsUnknown: (t) => `Limite ${t}% · durée inconnue`,
    lowLeft: (m) => `Env. ${m} min d'autonomie restante`,
    lowReached: "Limite de décharge atteinte",
    chargeReached: "Limite de charge atteinte",
    testBody: "Notification de test",
  },
};

const de: Strings = {
  settingsTitle: "Akku-Einstellungen",
  loading: "Wird geladen…",
  readError: "Einstellungen konnten nicht gelesen werden.",
  retry: "Erneut versuchen",
  batteryTitle: "Akku",
  batteryUnavailable: "Akkustand nicht verfügbar",
  states: {
    Charging: "Lädt", Discharging: "Entlädt", Full: "Voll geladen",
    "Not charging": "Laden pausiert", Unknown: "Unbekannter Status",
  },
  estimate: (m, t) => `Ca. ${m} Min. bis ${t}%.`,
  estimateUnavailable: "Geschätzte Zeit nicht verfügbar",
  notificationsTitle: "Benachrichtigungen",
  enable: "Benachrichtigungen aktivieren",
  finalToggle: "Beim Erreichen der Grenze warnen",
  earlyToggle: "Vorher warnen",
  duration: "Anzeigedauer (s)",
  limitsTitle: "Grenzen",
  lowLimit: "Entladegrenze (%)",
  chargeLimit: "Ladegrenze (%)",
  margin: "Vorwarnabstand (Punkte)",
  reduceMargin: (n) => `Verringere den Abstand auf ${n} Punkte oder weniger.`,
  disableEarly: "Deaktiviere bei diesen Grenzen die Vorwarnung.",
  earlyAt: (a, b) => `Vorwarnung bei ${a}% beim Entladen und bei ${b}% beim Laden.`,
  configTitle: "Konfiguration",
  configSummary: (h, s) => `Hysterese ${h} Punkte · Messung alle ${s} s`,
  saving: "Wird gespeichert…",
  save: "Einstellungen speichern",
  saved: "Einstellungen gespeichert.",
  saveError: "Einstellungen konnten nicht gespeichert werden.",
  testError: "Testbenachrichtigung konnte nicht gesendet werden.",
  testGeneral: "Benachrichtigung testen",
  testPending: "Test in 5 s · Panel schließen",
  testEach: "Jede Warnung testen",
  cases: {
    early_low_battery: "Vorwarnung Entladen",
    low_battery: "Entladegrenze erreicht",
    early_charging: "Vorwarnung Laden",
    charging: "Ladegrenze erreicht",
  },
  toast: {
    earlyLowTitle: (c) => `Akku bei ${c}%`,
    lowTitle: (c) => `Akku schwach: ${c}%`,
    earlyChargeTitle: (c) => `Lädt: ${c}%`,
    chargeTitle: (c) => `Geladen auf ${c}%`,
    towards: (m, t) => `Ca. ${m} Min. bis ${t}%`,
    towardsUnknown: (t) => `Grenze ${t}% · Zeit unbekannt`,
    lowLeft: (m) => `Noch ca. ${m} Min. Akkulaufzeit`,
    lowReached: "Entladegrenze erreicht",
    chargeReached: "Ladegrenze erreicht",
    testBody: "Testbenachrichtigung",
  },
};

const it: Strings = {
  settingsTitle: "Impostazioni batteria",
  loading: "Caricamento…",
  readError: "Impossibile leggere le impostazioni.",
  retry: "Riprova",
  batteryTitle: "Batteria",
  batteryUnavailable: "Lettura della batteria non disponibile",
  states: {
    Charging: "In carica", Discharging: "In scarica", Full: "Carica completa",
    "Not charging": "Carica in pausa", Unknown: "Stato sconosciuto",
  },
  estimate: (m, t) => `Circa ${m} min per arrivare al ${t}%.`,
  estimateUnavailable: "Tempo stimato non disponibile",
  notificationsTitle: "Notifiche",
  enable: "Attiva notifiche",
  finalToggle: "Avvisa al raggiungimento del limite",
  earlyToggle: "Avvisa prima del limite",
  duration: "Durata a schermo (s)",
  limitsTitle: "Limiti",
  lowLimit: "Limite di scarica (%)",
  chargeLimit: "Limite di carica (%)",
  margin: "Margine di preavviso (punti)",
  reduceMargin: (n) => `Riduci il margine a ${n} punti o meno.`,
  disableEarly: "Con questi limiti, disattiva il preavviso.",
  earlyAt: (a, b) => `Preavviso al ${a}% in scarica e al ${b}% in carica.`,
  configTitle: "Configurazione",
  configSummary: (h, s) => `Isteresi di ${h} punti · Lettura ogni ${s} s`,
  saving: "Salvataggio…",
  save: "Salva impostazioni",
  saved: "Impostazioni salvate.",
  saveError: "Impossibile salvare le impostazioni.",
  testError: "Impossibile inviare la notifica di prova.",
  testGeneral: "Prova notifica",
  testPending: "Prova tra 5 s · Chiudi il pannello",
  testEach: "Prova ogni avviso",
  cases: {
    early_low_battery: "Preavviso di scarica",
    low_battery: "Limite di scarica raggiunto",
    early_charging: "Preavviso di carica",
    charging: "Limite di carica raggiunto",
  },
  toast: {
    earlyLowTitle: (c) => `Batteria al ${c}%`,
    lowTitle: (c) => `Batteria scarica: ${c}%`,
    earlyChargeTitle: (c) => `In carica: ${c}%`,
    chargeTitle: (c) => `Carica al ${c}%`,
    towards: (m, t) => `Circa ${m} min per arrivare al ${t}%`,
    towardsUnknown: (t) => `Limite ${t}% · tempo sconosciuto`,
    lowLeft: (m) => `Ancora circa ${m} min di batteria`,
    lowReached: "Limite di scarica raggiunto",
    chargeReached: "Limite di carica raggiunto",
    testBody: "Notifica di prova",
  },
};

const ru: Strings = {
  settingsTitle: "Настройки батареи",
  loading: "Загрузка…",
  readError: "Не удалось загрузить настройки.",
  retry: "Повторить",
  batteryTitle: "Батарея",
  batteryUnavailable: "Данные о батарее недоступны",
  states: {
    Charging: "Заряжается", Discharging: "Разряжается", Full: "Полностью заряжена",
    "Not charging": "Зарядка приостановлена", Unknown: "Неизвестное состояние",
  },
  estimate: (m, t) => `Примерно ${m} мин до ${t}%.`,
  estimateUnavailable: "Оценка времени недоступна",
  notificationsTitle: "Уведомления",
  enable: "Включить уведомления",
  finalToggle: "Уведомлять при достижении предела",
  earlyToggle: "Уведомлять заранее",
  duration: "Время на экране (с)",
  limitsTitle: "Пределы",
  lowLimit: "Предел разрядки (%)",
  chargeLimit: "Предел зарядки (%)",
  margin: "Запас для предупреждения (п.)",
  reduceMargin: (n) => `Уменьшите запас до ${n} п. или меньше.`,
  disableEarly: "При этих пределах отключите раннее предупреждение.",
  earlyAt: (a, b) => `Раннее предупреждение: ${a}% при разрядке и ${b}% при зарядке.`,
  configTitle: "Конфигурация",
  configSummary: (h, s) => `Гистерезис ${h} п. · Опрос каждые ${s} с`,
  saving: "Сохранение…",
  save: "Сохранить настройки",
  saved: "Настройки сохранены.",
  saveError: "Не удалось сохранить настройки.",
  testError: "Не удалось отправить тестовое уведомление.",
  testGeneral: "Тестовое уведомление",
  testPending: "Тест через 5 с · Закройте панель",
  testEach: "Проверить каждое уведомление",
  cases: {
    early_low_battery: "Предупреждение о разрядке",
    low_battery: "Предел разрядки достигнут",
    early_charging: "Предупреждение о зарядке",
    charging: "Предел зарядки достигнут",
  },
  toast: {
    earlyLowTitle: (c) => `Заряд батареи ${c}%`,
    lowTitle: (c) => `Низкий заряд: ${c}%`,
    earlyChargeTitle: (c) => `Зарядка: ${c}%`,
    chargeTitle: (c) => `Заряжено до ${c}%`,
    towards: (m, t) => `Ок. ${m} мин до ${t}%`,
    towardsUnknown: (t) => `Предел ${t}% · время неизвестно`,
    lowLeft: (m) => `Осталось ок. ${m} мин работы`,
    lowReached: "Достигнут предел разрядки",
    chargeReached: "Достигнут предел зарядки",
    testBody: "Тестовое уведомление",
  },
};

const zh: Strings = {
  settingsTitle: "电池设置",
  loading: "加载中…",
  readError: "无法读取设置。",
  retry: "重试",
  batteryTitle: "电池",
  batteryUnavailable: "无法读取电池信息",
  states: {
    Charging: "充电中", Discharging: "放电中", Full: "已充满",
    "Not charging": "充电已暂停", Unknown: "未知状态",
  },
  estimate: (m, t) => `约 ${m} 分钟后达到 ${t}%。`,
  estimateUnavailable: "无法估算时间",
  notificationsTitle: "通知",
  enable: "启用通知",
  finalToggle: "达到上下限时提醒",
  earlyToggle: "提前提醒",
  duration: "显示时长（秒）",
  limitsTitle: "上下限",
  lowLimit: "放电下限（%）",
  chargeLimit: "充电上限（%）",
  margin: "提前提醒幅度（百分点）",
  reduceMargin: (n) => `请将幅度降至 ${n} 个百分点或以下。`,
  disableEarly: "在当前上下限下，请关闭提前提醒。",
  earlyAt: (a, b) => `放电至 ${a}% 或充电至 ${b}% 时提前提醒。`,
  configTitle: "配置",
  configSummary: (h, s) => `回差 ${h} 个百分点 · 每 ${s} 秒读取一次`,
  saving: "保存中…",
  save: "保存设置",
  saved: "设置已保存。",
  saveError: "无法保存设置。",
  testError: "无法发送测试通知。",
  testGeneral: "测试通知",
  testPending: "5 秒后测试 · 请关闭面板",
  testEach: "逐项测试提醒",
  cases: {
    early_low_battery: "放电提前提醒",
    low_battery: "已达放电下限",
    early_charging: "充电提前提醒",
    charging: "已达充电上限",
  },
  toast: {
    earlyLowTitle: (c) => `电量 ${c}%`,
    lowTitle: (c) => `电量低：${c}%`,
    earlyChargeTitle: (c) => `充电中：${c}%`,
    chargeTitle: (c) => `已充至 ${c}%`,
    towards: (m, t) => `约 ${m} 分钟后达到 ${t}%`,
    towardsUnknown: (t) => `上限 ${t}% · 时间未知`,
    lowLeft: (m) => `剩余电量约可用 ${m} 分钟`,
    lowReached: "已达放电下限",
    chargeReached: "已达充电上限",
    testBody: "测试通知",
  },
};

const ja: Strings = {
  settingsTitle: "バッテリー設定",
  loading: "読み込み中…",
  readError: "設定を読み込めませんでした。",
  retry: "再試行",
  batteryTitle: "バッテリー",
  batteryUnavailable: "バッテリー情報を取得できません",
  states: {
    Charging: "充電中", Discharging: "放電中", Full: "充電完了",
    "Not charging": "充電一時停止", Unknown: "状態不明",
  },
  estimate: (m, t) => `約 ${m} 分で ${t}% に到達します。`,
  estimateUnavailable: "推定時間を取得できません",
  notificationsTitle: "通知",
  enable: "通知を有効にする",
  finalToggle: "上限・下限に達したら通知",
  earlyToggle: "到達前に通知",
  duration: "表示時間（秒）",
  limitsTitle: "上限・下限",
  lowLimit: "放電の下限（%）",
  chargeLimit: "充電の上限（%）",
  margin: "事前通知の幅（ポイント）",
  reduceMargin: (n) => `幅を ${n} ポイント以下にしてください。`,
  disableEarly: "この設定では事前通知をオフにしてください。",
  earlyAt: (a, b) => `放電時は ${a}%、充電時は ${b}% で事前通知します。`,
  configTitle: "構成",
  configSummary: (h, s) => `ヒステリシス ${h} ポイント · ${s} 秒ごとに読み取り`,
  saving: "保存中…",
  save: "設定を保存",
  saved: "設定を保存しました。",
  saveError: "設定を保存できませんでした。",
  testError: "テスト通知を送信できませんでした。",
  testGeneral: "通知をテスト",
  testPending: "5 秒後にテスト · パネルを閉じてください",
  testEach: "各通知をテスト",
  cases: {
    early_low_battery: "放電の事前通知",
    low_battery: "放電の下限に到達",
    early_charging: "充電の事前通知",
    charging: "充電の上限に到達",
  },
  toast: {
    earlyLowTitle: (c) => `バッテリー ${c}%`,
    lowTitle: (c) => `バッテリー残量低下：${c}%`,
    earlyChargeTitle: (c) => `充電中：${c}%`,
    chargeTitle: (c) => `充電済み：${c}%`,
    towards: (m, t) => `約 ${m} 分で ${t}% に到達`,
    towardsUnknown: (t) => `上限 ${t}% · 時間不明`,
    lowLeft: (m) => `残り約 ${m} 分使用できます`,
    lowReached: "放電の下限に到達しました",
    chargeReached: "充電の上限に到達しました",
    testBody: "テスト通知",
  },
};

const ko: Strings = {
  settingsTitle: "배터리 설정",
  loading: "불러오는 중…",
  readError: "설정을 불러올 수 없습니다.",
  retry: "다시 시도",
  batteryTitle: "배터리",
  batteryUnavailable: "배터리 정보를 읽을 수 없음",
  states: {
    Charging: "충전 중", Discharging: "방전 중", Full: "충전 완료",
    "Not charging": "충전 일시 중지", Unknown: "알 수 없는 상태",
  },
  estimate: (m, t) => `약 ${m}분 후 ${t}% 도달`,
  estimateUnavailable: "예상 시간을 알 수 없음",
  notificationsTitle: "알림",
  enable: "알림 사용",
  finalToggle: "한도 도달 시 알림",
  earlyToggle: "도달 전에 알림",
  duration: "화면 표시 시간(초)",
  limitsTitle: "한도",
  lowLimit: "방전 한도(%)",
  chargeLimit: "충전 한도(%)",
  margin: "사전 알림 범위(포인트)",
  reduceMargin: (n) => `범위를 ${n}포인트 이하로 줄이세요.`,
  disableEarly: "이 한도에서는 사전 알림을 끄세요.",
  earlyAt: (a, b) => `방전 시 ${a}%, 충전 시 ${b}%에서 사전 알림`,
  configTitle: "구성",
  configSummary: (h, s) => `히스테리시스 ${h}포인트 · ${s}초마다 확인`,
  saving: "저장 중…",
  save: "설정 저장",
  saved: "설정이 저장되었습니다.",
  saveError: "설정을 저장할 수 없습니다.",
  testError: "테스트 알림을 보낼 수 없습니다.",
  testGeneral: "알림 테스트",
  testPending: "5초 후 테스트 · 패널을 닫으세요",
  testEach: "각 알림 테스트",
  cases: {
    early_low_battery: "방전 사전 알림",
    low_battery: "방전 한도 도달",
    early_charging: "충전 사전 알림",
    charging: "충전 한도 도달",
  },
  toast: {
    earlyLowTitle: (c) => `배터리 ${c}%`,
    lowTitle: (c) => `배터리 부족: ${c}%`,
    earlyChargeTitle: (c) => `충전 중: ${c}%`,
    chargeTitle: (c) => `충전됨: ${c}%`,
    towards: (m, t) => `약 ${m}분 후 ${t}% 도달`,
    towardsUnknown: (t) => `한도 ${t}% · 시간 알 수 없음`,
    lowLeft: (m) => `배터리 약 ${m}분 남음`,
    lowReached: "방전 한도에 도달함",
    chargeReached: "충전 한도에 도달함",
    testBody: "테스트 알림",
  },
};

const translations = { en, es, pt, fr, de, it, ru, zh, ja, ko };
export type Locale = keyof typeof translations;

// Nombres de idioma de Steam (los de la consola) → traducción.
const steamLanguages: Record<string, Locale> = {
  english: "en", spanish: "es", latam: "es", brazilian: "pt", portuguese: "pt",
  french: "fr", german: "de", italian: "it", russian: "ru", schinese: "zh",
  japanese: "ja", koreana: "ko",
};

const has = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);

// Acepta nombres de Steam ("spanish", "schinese") y códigos BCP 47 ("es-419", "zh-CN").
export function localeFrom(value: unknown): Locale | null {
  if (typeof value !== "string" || !value) return null;
  const name = value.toLowerCase();
  if (has(steamLanguages, name)) return steamLanguages[name];
  const [base, ...rest] = name.split(/[-_]/);
  // El chino tradicional no está incluido: mejor inglés que chino simplificado.
  if (base === "zh" && rest.some((part) => ["tw", "hk", "mo", "hant"].includes(part))) return null;
  return has(translations, base) ? base as Locale : null;
}

let steamLanguage: string | null = null;

// SteamClient.Settings.GetCurrentLanguage() confirma el idioma de Steam de forma
// asíncrona; mientras tanto se usa LocalizationManager, que ya está cargado.
export async function loadSteamLanguage() {
  const client = (globalThis as {
    SteamClient?: { Settings?: { GetCurrentLanguage?: () => Promise<string> } };
  }).SteamClient;
  try {
    const language = await client?.Settings?.GetCurrentLanguage?.();
    if (typeof language === "string") steamLanguage = language;
  } catch {
    // Sin API de Steam se mantiene la detección síncrona.
  }
}

export function currentLocale(): Locale {
  const steamUi = (globalThis as { window?: Window }).window?.LocalizationManager?.m_rgLocalesToUse?.[0];
  const system = (globalThis as { navigator?: { language?: string } }).navigator?.language;
  return localeFrom(steamLanguage) ?? localeFrom(steamUi) ?? localeFrom(system) ?? "en";
}

export function strings(): Strings {
  return translations[currentLocale()];
}
