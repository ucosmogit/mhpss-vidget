export type RegistryStatus = 'verified' | 'assumption' | 'disputed' | 'forbidden';

export type RegistryGroup =
  | 'DONORS'
  | 'PROVIDERS'
  | 'OPERATIONAL'
  | 'COLLISION'
  | 'WORLD PANEL'
  | 'ANALYTICAL';

export interface RegistryPassport {
  code: string;
  name: string;
  plainLanguageTitle: string;
  plainLanguageSummary: string;
  value: number;
  displayValue: string;
  unit: string;
  period: string;
  origin: string;
  methodology: string;
  sourceUrl: string;
  pageLocator: string;
  formula: string;
  connectedness: string;
  status: RegistryStatus;
  group: RegistryGroup;
  unverifiedWeightPct: number;
}

export interface RegistryGate {
  gateId: string;
  ruleId: string;
  title: string;
  condition: string;
  threshold: string;
  actionOnFail: string;
}

export interface PrimarySourceItem {
  id: string;
  citation: string;
  methodology: string;
  sourceUrl: string;
  documentLength: string;
  locator: string;
  registryCodes: string[];
  notes: string;
}

export const VERIFIED_REGISTRY: RegistryPassport[] = [
  {
    code: 'R-001',
    name: 'HEAL Ukraine Component 1 цільове охоплення (ментальне здоров’я)',
    plainLanguageTitle: 'Стартовий план Світового банку для України',
    plainLanguageSummary:
      'Початкова мета державного проєкту HEAL (P180245) — надати послуги з ментального здоров’я 500 тис. українців.',
    value: 500000,
    displayValue: '500 000',
    unit: 'осіб',
    period: 'Базовий таргет проєкту (PAD 2022/2023)',
    origin: 'World Bank — Health Enhancement and Lifesaving (HEAL Ukraine) Project, Report No. PAD5232 (P180245)',
    methodology: 'Результативна рамка інвестиційного фінансування (World Bank IPF Results Framework / PBCs)',
    sourceUrl: 'https://documents.worldbank.org/curated/en/099155012092231772',
    pageLocator: 'Results Framework & Component 1 Description (PAD5232)',
    formula: 'PRIMARY INPUT (зафіксований базовий таргет проєкту)',
    connectedness: 'База порівняння для факту 2024 (R-002) та кумулятивного підсумку (R-003)',
    status: 'verified',
    group: 'DONORS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-002',
    name: 'HEAL Ukraine проміжний факт охоплення (2024)',
    plainLanguageTitle: 'Фактично охоплено за проєктом HEAL у 2024 році',
    plainLanguageSummary:
      'У 2024 році послуги з ментального здоров’я за програмою HEAL отримали 540 тис. людей — план перевиконано на 40 тис.',
    value: 540000,
    displayValue: '540 000',
    unit: 'осіб',
    period: '2024 рік',
    origin: 'МОЗ України / World Bank Implementation Status & Results (ISR), P180245 (2024)',
    methodology: 'Звітність виконання індикаторів проєкту (World Bank ISR / верифікація МОЗ України)',
    sourceUrl: 'https://projects.worldbank.org/en/projects-operations/project-detail/P180245',
    pageLocator: 'Implementation Status & Results (ISR) — Component 1 Indicator',
    formula: 'PRIMARY INPUT (перевищення R-001: 540 000 − 500 000 = +40 000 осіб, або +8,0%)',
    connectedness: 'Проміжна віха між R-001 та R-003',
    status: 'verified',
    group: 'DONORS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-003',
    name: 'HEAL Ukraine кумулятивне охоплення MHPSS',
    plainLanguageTitle: 'Скільки людей вже отримали допомогу за проєктом HEAL',
    plainLanguageSummary:
      'Понад 655 тисяч українців сумарно отримали послуги з ментального здоров’я за програмою Світового банку та МОЗ.',
    value: 655000,
    displayValue: '655 000+',
    unit: 'осіб (кумулятивно)',
    period: 'Кумулятивно за проєктом (ISR 2025/2026)',
    origin: 'World Bank — HEAL Ukraine (P180245) ISR / Portfolio Outcome Review',
    methodology: 'Кумулятивний агрегований облік отримувачів послуг ментального здоров’я (World Bank Results Measurement)',
    sourceUrl: 'https://projects.worldbank.org/en/projects-operations/project-detail/P180245',
    pageLocator: 'Project Overview & Cumulative Mental Health Beneficiaries (ISR)',
    formula: 'PRIMARY INPUT (кумулятивний підсумок верифікованих звітів МОЗ/Світового банку)',
    connectedness: 'Показується окремо від річних пацієнтів ЕСОЗ (R-004) через різні періоди (CALC-2)',
    status: 'verified',
    group: 'DONORS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-004',
    name: 'Пацієнти з ментальними запитами у сімейних лікарів (НСЗУ / ЕСОЗ ПМД)',
    plainLanguageTitle: 'Допомога у сімейного лікаря в поліклініці (2025)',
    plainLanguageSummary:
      'Понад 260 тисяч людей (17% з них — діти) у 2025 році безкоштовно отримали психологічну підтримку у сімейних лікарів за програмою mhGAP.',
    value: 260000,
    displayValue: '>260 000',
    unit: 'пацієнтів',
    period: '2025 рік (річний підсумок)',
    origin: 'МОЗ України — «Розбудова системи підтримки психічного здоров’я в Україні: підсумки 2025 року»',
    methodology: 'Облік електронних медичних записів в ЕСОЗ у понад 2 000 закладів ПМД за пакетом НСЗУ (навчання ВООЗ mhGAP)',
    sourceUrl: 'https://moz.gov.ua/uk/news/rozbudova-sistemi-pidtrimki-psihichnogo-zdorovja-v-ukrayini-pidsumki-2025-roku',
    pageLocator: 'Офіційний реліз МОЗ України за підсумками 2025 року (розділ первинної ланки ПМД)',
    formula: 'PRIMARY INPUT (річний витяг ЕСОЗ; без дедуплікації ID з R-003 не додається й не віднімається)',
    connectedness: 'Державна цифрова база первинної ланки (ЕСОЗ / НСЗУ)',
    status: 'verified',
    group: 'PROVIDERS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-005',
    name: 'Гуманітарне медичне охоплення Health Cluster Ukraine',
    plainLanguageTitle: 'Скільки людей отримали гуманітарну меддопомогу за пів року',
    plainLanguageSummary:
      'Гуманітарні організації допомогли 1,4 млн людей із ліками, базовою медициною та MHPSS за січень–липень 2024 (це 36,84% від плану 3,8 млн).',
    value: 1400000,
    displayValue: '1 400 000',
    unit: 'осіб (загальна гуманітарна меддопомога)',
    period: 'Січень – липень 2024 року',
    origin: 'WHO / Health Cluster Ukraine — Ukraine: Health Cluster Bulletin #7 (July 2024) & Response Snapshot',
    methodology: 'Щомісячна агрегація звітів партнерів кластера через платформу 4W / ActivityInfo (включає ПМД, травму, ліки та MHPSS)',
    sourceUrl: 'https://reliefweb.int/report/ukraine/ukraine-health-cluster-bulletin-7-july-2024',
    pageLocator: 'Key Figures / Humanitarian Response Reach Snapshot (стор. 1–2)',
    formula: 'PRIMARY INPUT; Частка виконання плану = 1 400 000 / 3 800 000 (R-017) × 100% = 36,84%',
    connectedness: 'Чисельник гуманітарного охоплення до річного плану R-017',
    status: 'verified',
    group: 'OPERATIONAL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-017',
    name: 'Річна цільова аудиторія гуманітарного плану Health Cluster (2024)',
    plainLanguageTitle: 'Річна мета гуманітарного медичного реагування (2024)',
    plainLanguageSummary:
      'За планом гуманітарного реагування ООН та ВООЗ на 2024 рік критично необхідну меддопомогу мали отримати 3,8 млн людей.',
    value: 3800000,
    displayValue: '3 800 000',
    unit: 'осіб (річний таргет HNRP)',
    period: '2024 рік (річний план)',
    origin: 'WHO / Health Cluster Ukraine — WHO 2024 Emergency Appeal: Ukraine (January 2024)',
    methodology: 'Оцінка гуманітарних потреб та цільової аудиторії (UN OCHA HNRP / WHO People Targeted)',
    sourceUrl: 'https://reliefweb.int/report/ukraine/who-2024-emergency-appeal-ukraine-january-2024',
    pageLocator: 'Key Appeal Figures / Target Population (стор. 1–3)',
    formula: 'PRIMARY INPUT; Непокритий залишок станом на липень 2024 = 3 800 000 − 1 400 000 = 2 400 000 осіб (63,16%)',
    connectedness: 'Знаменник для розрахунку частки гуманітарного покриття (R-005 / R-017)',
    status: 'verified',
    group: 'OPERATIONAL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-006',
    name: 'Частка учасників із симптомами депресії до старту 5 сесій WHO PM+',
    plainLanguageTitle: 'Рівень депресії до початку короткої підтримки (РКД)',
    plainLanguageSummary:
      'До початку 5 практичних зустрічей (WHO PM+) клінічно значущі симптоми депресії мали 94,2% учасників дослідження.',
    value: 94.2,
    displayValue: '94,2%',
    unit: '% учасників групи PM+',
    period: 'Базовий замір до старту (Baseline)',
    origin: 'Hamdani SU et al., The British Journal of Psychiatry, 2020; 217(5):623–629',
    methodology: 'Клінічний скринінг за шкалою HADS (Hospital Anxiety and Depression Scale) на старті РКД (n=346, Пешавар)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/32720628/',
    pageLocator: 'Results & Clinical Outcomes, стор. 625–627 (7 стор. усього)',
    formula: 'PRIMARY INPUT (вихідна точка для R-007 та R-008)',
    connectedness: 'База порівняння ефективності 5-сесійної програми WHO PM+',
    status: 'verified',
    group: 'PROVIDERS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-007',
    name: 'Частка учасників із депресією через 3 місяці після 5 сесій WHO PM+',
    plainLanguageTitle: 'Депресія знизилася в 3,5 раза за 5 коротких зустрічей',
    plainLanguageSummary:
      'Через 3 місяці після 5 сесій підтримки за протоколом ВООЗ (PM+) симптоми депресії залишилися лише у 26,9% людей (проти 94,2% на старті).',
    value: 26.9,
    displayValue: '26,9%',
    unit: '% учасників групи PM+',
    period: '3 місяці після старту (Follow-up)',
    origin: 'Hamdani SU et al., The British Journal of Psychiatry, 2020; 217(5):623–629',
    methodology: 'Рандомізоване контрольоване дослідження (5 сесій по 90 хв від навчених не-лікарів; повторний замір HADS через 3 міс.)',
    sourceUrl: 'https://doi.org/10.1192/bjp.2020.138',
    pageLocator: 'Results & Table 2, стор. 625–627 (7 стор. усього)',
    formula: 'PRIMARY INPUT; Зниження від бази = 94,2% − 26,9% = −67,3 в.п. (проти 58,9% у контролі R-008)',
    connectedness: 'Ключовий клінічний доказ 5-сесійного курсу PM+',
    status: 'verified',
    group: 'PROVIDERS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-008',
    name: 'Частка учасників із депресією через 3 місяці у контрольній групі EUC',
    plainLanguageTitle: 'Результат без програми (лише звичайна меддопомога)',
    plainLanguageSummary:
      'У групі, яка не проходила 5 сесій PM+ (отримувала лише звичайні поради лікаря), депресія через 3 місяці збереглася у 58,9% людей.',
    value: 58.9,
    displayValue: '58,9%',
    unit: '% учасників контрольної групи EUC',
    period: '3 місяці після старту (Follow-up)',
    origin: 'Hamdani SU et al., The British Journal of Psychiatry, 2020; 217(5):623–629',
    methodology: 'Контрольна група Enhanced Usual Care (EUC — стандартне спостереження первинної ланки); оцінка HADS',
    sourceUrl: 'https://doi.org/10.1192/bjp.2020.138',
    pageLocator: 'Results, стор. 625–627 (7 стор. усього)',
    formula: 'PRIMARY INPUT; Перевага PM+ над контролем = 58,9% − 26,9% = +32,0 в.п. менше депресії',
    connectedness: 'Контрольний бенчмарк для R-007',
    status: 'verified',
    group: 'OPERATIONAL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-009',
    name: 'Покращення щоденного функціонування (WHODAS 2.0) у РКД PM+',
    plainLanguageTitle: 'Відновлення здатності працювати та жити щоденним життям',
    plainLanguageSummary:
      'Після 5 сесій PM+ труднощі у побуті та роботі за шкалою ВООЗ (WHODAS 2.0) знизилися на −4,17 бала більше, ніж у контрольній групі.',
    value: -4.17,
    displayValue: '−4,17',
    unit: 'балів WHODAS 2.0',
    period: '3-місячний фолоу-ап',
    origin: 'Rahman A et al., JAMA, 2016; 316(24):2609–2617',
    methodology: 'Лінійна змішана модель РКД (n=346) за опитувальником ВООЗ WHODAS 2.0 (функціонування та працездатність)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/28028573/',
    pageLocator: 'Table 2, стор. 2613–2615 (9 стор. усього)',
    formula: 'Adjusted Mean Difference (AMD) = −4,17 (95% ДІ: від −5,84 до −2,51)',
    connectedness: 'Клінічне підґрунтя відновлення працездатності',
    status: 'verified',
    group: 'PROVIDERS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-010',
    name: 'Зниження симптомів ПТСР (шкала PCL-5) у РКД PM+',
    plainLanguageTitle: 'Зменшення симптомів посттравматичного стресу (PCL-5)',
    plainLanguageSummary:
      'Рівень симптомів ПТСР після 5 сесій PM+ зменшився на −5,86 бала краще порівняно зі звичайною допомогою.',
    value: -5.86,
    displayValue: '−5,86',
    unit: 'балів PCL-5',
    period: '3-місячний фолоу-ап',
    origin: 'Rahman A et al., JAMA, 2016; 316(24):2609–2617',
    methodology: 'Клінічна оцінка травматичних симптомів за шкалою PCL-5; скоригована різниця середніх у РКД',
    sourceUrl: 'https://doi.org/10.1001/jama.2016.17165',
    pageLocator: 'Table 2, стор. 2613–2615 (9 стор. усього)',
    formula: 'Adjusted Mean Difference (AMD) = −5,86 (95% ДІ: від −8,53 до −3,19)',
    connectedness: 'Доказ ефективності при травматичному стресі',
    status: 'verified',
    group: 'PROVIDERS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-011',
    name: 'Вартість 5 сесій PM+ з місцевим тренером-супервізором',
    plainLanguageTitle: 'Ціна курсу 5 зустрічей із місцевим (українським) наставником',
    plainLanguageSummary:
      'Повний курс із 5 сесій коштує лише $35,04 на людину, коли підготовлених консультантів у громаді навчає та перевіряє місцевий супервізор без міжнародних перельотів.',
    value: 35.04,
    displayValue: '$35,04',
    unit: 'USD / учасник за 5 сесій',
    period: 'Період економічної оцінки РКД (опубл. 2020)',
    origin: 'Hamdani SU et al., The British Journal of Psychiatry, 2020; 217(5):623–629',
    methodology: 'Мікрокостинг «знизу-вгору» (bottom-up health system costing): оплата консультантів + навчання і щотижнева супервізія місцевим експертом (ICER = $6 за 1 бал HADS)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/32720628/',
    pageLocator: 'Cost Analysis & Results Tables, стор. 625–627 (7 стор. усього)',
    formula: 'PRIMARY INPUT: PKR 3 645 → US$35,04; Бюджет когорти C = N × $35,04; ICER = PKR 588 ($6)',
    connectedness: 'Вхідна ціна локалізованого сценарію в симуляторі бюджету',
    status: 'verified',
    group: 'WORLD PANEL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-012',
    name: 'Вартість 5 сесій PM+ із міжнародним тренером-супервізором',
    plainLanguageTitle: 'Ціна того ж курсу із запрошеним іноземним експертом',
    plainLanguageSummary:
      'Якщо супервізором виступає запрошений іноземний фахівець (перельоти, проживання, міжнародний гонорар), курс дорожчає у 4,66 раза — до $163,14 на людину.',
    value: 163.14,
    displayValue: '$163,14',
    unit: 'USD / учасник за 5 сесій',
    period: 'Період економічної оцінки РКД (опубл. 2020)',
    origin: 'Hamdani SU et al., The British Journal of Psychiatry, 2020; 217(5):623–629',
    methodology: 'Мікрокостинг «знизу-вгору» із врахуванням міжнародних ставок і логістики закордонного тренера-супервізора (ICER = $28 за 1 бал HADS)',
    sourceUrl: 'https://doi.org/10.1192/bjp.2020.138',
    pageLocator: 'Cost Analysis & Results Tables, стор. 625–627 (7 стор. усього)',
    formula: 'PRIMARY INPUT: PKR 16 967 → US$163,14; Різниця = $163,14 / $35,04 = 4,66× дорожче',
    connectedness: 'Альтернативна ціна в симуляторі для обґрунтування локалізації кадрів',
    status: 'verified',
    group: 'WORLD PANEL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-013',
    name: 'Глобальна економічна віддача інвестицій у ментальне здоров’я (ROI)',
    plainLanguageTitle: 'Кожен вкладений $1 повертає $4 здоров’ям та працею',
    plainLanguageSummary:
      'Модель ВООЗ на даних 36 країн доводить: масштабування лікування депресії та тривожності дає середню віддачу 4 до 1 за рахунок збереженої працездатності.',
    value: 4,
    displayValue: '4,0×',
    unit: 'USD повернення на $1 інвестицій',
    period: 'Горизонт 2016–2030 рр.',
    origin: 'Chisholm D et al., The Lancet Psychiatry, 2016; 3(5):415–424',
    methodology: 'Макроекономічне моделювання ВООЗ (OneHealth Tool, 36 країн): сума прямого економічного повернення (2,3–3,0:1) та доданих років здорового життя (3,3–5,7:1)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/27083119/',
    pageLocator: 'Summary & Results, стор. 415–421 (10 стор. усього)',
    formula: 'ROI_очікуваний = Бюджет втручання C × 4,0',
    connectedness: 'Множник очікуваної віддачі в симуляторі бюджету',
    status: 'verified',
    group: 'WORLD PANEL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-014',
    name: 'Частка людей із психічними розладами в зонах конфлікту',
    plainLanguageTitle: 'Скільки людей у зоні війни потребують психологічної або психіатричної допомоги',
    plainLanguageSummary:
      'За даними ВООЗ (129 досліджень), 22,1% людей у зоні конфлікту мають психічні розлади: 13% — легкі, 4% — помірні, 5,1% — тяжкі.',
    value: 22.1,
    displayValue: '22,1%',
    unit: '% населення у зоні конфлікту',
    period: 'Мета-аналіз (129 досліджень, 39 країн, опубл. 2019)',
    origin: 'Charlson F et al., The Lancet, 2019; 394(10194):240–248',
    methodology: 'Систематичний огляд та байєсівський мета-аналіз ВООЗ зі стандартизацією за віком та супутніми діагнозами',
    sourceUrl: 'https://doi.org/10.1016/S0140-6736(19)30934-1',
    pageLocator: 'Summary & Table 2, стор. 240–245 (9 стор. усього)',
    formula: '13,0% (легкі) + 4,0% (помірні) + 5,1% (тяжкі) = 22,1% (95% UI: 18,8–25,7%)',
    connectedness: 'База маршрутизації: 13% на короткі інтервенції vs 9,1% на спеціалізовану допомогу',
    status: 'verified',
    group: 'OPERATIONAL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-015',
    name: 'Номінальний ВВП на душу населення України (2025)',
    plainLanguageTitle: 'Економічний контекст: ВВП України на одну людину',
    plainLanguageSummary:
      'Номінальний ВВП України на душу населення зріс із $5 139,60 у 2023 році до $5 865,88 у 2025 році — це орієнтир вартості втраченого робочого часу.',
    value: 5865.88,
    displayValue: '$5 865,88',
    unit: 'поточні USD / особа на рік',
    period: '2023 ($5 139,60), 2024 ($5 391,62), 2025 ($5 865,88)',
    origin: 'World Bank — World Development Indicators (серія NY.GDP.PCAP.CD)',
    methodology: 'Статистика національних рахунків Світового банку / ОЕСР (номінальний ВВП у поточних USD, поділений на населення)',
    sourceUrl: 'https://data.worldbank.org/indicator/NY.GDP.PCAP.CD?locations=UA',
    pageLocator: 'World Bank DataBank · NY.GDP.PCAP.CD · Ukraine (2023–2025)',
    formula: 'PRIMARY INPUT: Номінальний ВВП (USD) / Середньорічне населення',
    connectedness: 'Макроекономічна база в симуляторі бюджету та DLI трекері',
    status: 'verified',
    group: 'DONORS',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-016',
    name: 'Частка працівників у світі з добрим цілісним здоров’ям',
    plainLanguageTitle: 'Лише 57% працівників почуваються добре (втрати презентеїзму)',
    plainLanguageSummary:
      'Глобальне дослідження WEF та McKinsey показує: 43% працівників не мають доброго цілісного здоров’я — ці втрати продуктивності не видно у лікарняних листах.',
    value: 57,
    displayValue: '57%',
    unit: '% опитаних працівників',
    period: 'Січень 2025 року (вибірка n > 30 000, 30 країн)',
    origin: 'WEF & McKinsey Health Institute — Thriving Workplaces: How Employers Can Improve Productivity and Change Lives (Jan 2025)',
    methodology: 'Стандартизоване глобальне опитування працівників за 4 вимірами здоров’я (фізичне, психічне, соціальне, духовне)',
    sourceUrl: 'https://www.mckinsey.com/mhi/our-insights/thriving-workplaces-how-employers-can-improve-productivity-and-change-lives',
    pageLocator: 'Executive Summary & Workforce Survey Findings, стор. 4–8 (43 стор. усього)',
    formula: 'PRIMARY INPUT (глобальний бенчмарк; відхилення від 100% = 43% дефіцит благополуччя)',
    connectedness: 'Зовнішній бенчмарк для оцінки презентеїзму та Brain Capital',
    status: 'verified',
    group: 'ANALYTICAL',
    unverifiedWeightPct: 0,
  },
  {
    code: 'R-018',
    name: 'Коротка 5-сесійна терапія ПТСР (Written Exposure Therapy — WET)',
    plainLanguageTitle: 'Чи вистачає 5 сесій при діагностованому ПТСР?',
    plainLanguageSummary:
      'Дослідження довело, що 5 письмових сесій WET не поступаються за ефектом 12-сесійній когнітивній терапії (схвалено VA/DoD; для ТФ-КПТ NICE рекомендує 8–12 сесій).',
    value: 5,
    displayValue: '5 сесій',
    unit: 'клінічних сесій (60 хв + 4×40 хв)',
    period: 'Контрольні заміри на 6, 12, 24 і 36 тижнях',
    origin: 'Sloan DM et al., JAMA Psychiatry, 2018; 75(3):233–239',
    methodology: 'Рандомізоване дослідження негіршості (n=126, первинний ПТСР); клінічне інтерв’ю CAPS-5 проти 12 сесій CPT',
    sourceUrl: 'https://doi.org/10.1001/jamapsychiatry.2017.4249',
    pageLocator: 'Abstract & Results, стор. 233–237 (7 стор. усього)',
    formula: 'PRIMARY INPUT (різниця середніх CAPS-5 у межах встановленого порогу негіршості)',
    connectedness: 'Розмежування короткого протоколу WET (VA/DoD) та стандартної ТФ-КПТ (NICE NG116: 8–12 сесій)',
    status: 'verified',
    group: 'ANALYTICAL',
    unverifiedWeightPct: 0,
  },
];

export const REGISTRY_GATES: RegistryGate[] = [
  {
    gateId: 'GATE-01',
    ruleId: 'DATA-2 / THRESHOLD-10',
    title: 'Максимум впливу припущень у розрахунку ≤ 5% (жорстка відмова при > 10%)',
    condition: 'unverifiedImpactPct <= 5.0 (hard reject > 10.0)',
    threshold: '≤ 5,0% ціль / ≤ 10,0% жорсткий ліміт прийняття',
    actionOnFail: 'Відхилити розрахунок і вилучити будь-які непідтверджені коефіцієнти без прямого першоджерела',
  },
  {
    gateId: 'GATE-02',
    ruleId: 'DATA-3',
    title: 'Повний 8-польний паспорт джерела (включно з методологією, URL та сторінкою)',
    condition: 'origin && methodology && sourceUrl && pageLocator && unit && period && formula',
    threshold: '100% рядків реєстру мають заповнені всі 8 полів атрибуції',
    actionOnFail: 'Заборонити публікацію як верифікований показник',
  },
  {
    gateId: 'GATE-03',
    ruleId: 'CALC-2',
    title: 'Розмірнісна однорідність операцій (CALC-2)',
    condition: 'unit(operand_a) === unit(operand_b) before +/-/compare',
    threshold: '0 змішаних одиниць (кумулятивні віхи HEAL ≠ річні пацієнти ЕСОЗ)',
    actionOnFail: 'Зупинити віднімання та показати явне застереження щодо одиниць',
  },
  {
    gateId: 'GATE-04',
    ruleId: 'DATA-10 / EDIT-10',
    title: 'Повна заборона непідтверджених заглушок та макетних цифр у всіх шарах (DATA-10)',
    condition: 'mockArraysInVerifiedViews === 0',
    threshold: '0 вигаданих значень; телеметрія без першоджерела показується як «Немає публічних даних»',
    actionOnFail: 'Замінити на верифіковані першоджерела або чесний статус прогалини даних',
  },
  {
    gateId: 'GATE-05',
    ruleId: 'OUT-6 / UX-15S',
    title: 'Дальтонік-безпечність та зрозумілість за 15 секунд',
    condition: 'plainLanguageTitle && groupLabel && groupIcon && independentArrow',
    threshold: 'Кожна метрика зрозуміла за 15 секунд і відкриває 8-польний паспорт у drill-down',
    actionOnFail: 'Повернути на доопрацювання до проходження тесту зрозумілості',
  },
];

export const PRIMARY_SOURCES: PrimarySourceItem[] = [
  {
    id: 'SRC-01',
    citation:
      'Rahman A, Hamdani SU, Awan NR, et al. Effect of a Multicomponent Behavioral Intervention in Adults Impaired by Psychological Distress in a Conflict-Affected Area of Pakistan. JAMA. 2016;316(24):2609–2617.',
    methodology: 'РКД (n=346), лінійна змішана модель за шкалами HADS, WHODAS 2.0, PCL-5',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/28028573/',
    documentLength: '9 сторінок',
    locator: 'Table 2 (стор. 2613–2615)',
    registryCodes: ['R-009', 'R-010'],
    notes: 'HADS-A 14,16→7,25 (AMD −2,77); HADS-D 12,67→6,30 (AMD −2,98); WHODAS −4,17; PCL-5 −5,86.',
  },
  {
    id: 'SRC-02',
    citation:
      'Hamdani SU, Zill-e-Huma, Rahman A, et al. Cost-effectiveness of WHO Problem Management Plus for adults with mood and anxiety disorders in a post-conflict area of Pakistan. Br J Psychiatry. 2020;217(5):623–629.',
    methodology: 'Економічний аналіз РКД (bottom-up мікрокостинг + HADS ICER)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/32720628/',
    documentLength: '7 сторінок',
    locator: 'Results & Cost Tables (стор. 625–627)',
    registryCodes: ['R-006', 'R-007', 'R-008', 'R-011', 'R-012'],
    notes: 'Депресія 94,2%→26,9% (PM+) vs 58,9% (EUC); $35,04 (місцевий супервізор) / $163,14 (міжнародний).',
  },
  {
    id: 'SRC-03',
    citation:
      'Sloan DM, Marx BP, Lee DJ, Resick PA. A Brief Exposure-Based Treatment vs Cognitive Processing Therapy for Posttraumatic Stress Disorder: A Randomized Noninferiority Clinical Trial. JAMA Psychiatry. 2018;75(3):233–239.',
    methodology: 'РКД негіршості (n=126), клінічне інтерв’ю CAPS-5 (5 сесій WET vs 12 сесій CPT)',
    sourceUrl: 'https://doi.org/10.1001/jamapsychiatry.2017.4249',
    documentLength: '7 сторінок',
    locator: 'Abstract & Results (стор. 233–237)',
    registryCodes: ['R-018'],
    notes: '5-сесійна WET не гірша за 12-сесійну CPT (входить до VA/DoD; NICE NG116 рекомендує 8–12 сесій ТФ-КПТ).',
  },
  {
    id: 'SRC-04',
    citation:
      'Charlson F, van Ommeren M, Flaxman A, et al. New WHO prevalence estimates of mental disorders in conflict settings. The Lancet. 2019;394(10194):240–248.',
    methodology: 'Систематичний огляд і байєсівський мета-аналіз 129 досліджень у 39 країнах',
    sourceUrl: 'https://doi.org/10.1016/S0140-6736(19)30934-1',
    documentLength: '9 сторінок',
    locator: 'Summary & Table 2 (стор. 240–245)',
    registryCodes: ['R-014'],
    notes: '22,1% поширеність розладів (13,0% легкі, 4,0% помірні, 5,1% тяжкі).',
  },
  {
    id: 'SRC-05',
    citation:
      'Chisholm D, Sweeny K, Sheehan P, et al. Scaling-up treatment of depression and anxiety: a global return on investment analysis. The Lancet Psychiatry. 2016;3(5):415–424.',
    methodology: 'Модель ВООЗ OneHealth Tool (36 країн, 2016–2030, продуктивність + здорові роки життя)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/27083119/',
    documentLength: '10 сторінок',
    locator: 'Summary & Results (стор. 415–421)',
    registryCodes: ['R-013'],
    notes: 'Середній сумарний коефіцієнт повернення інвестицій 4:1 ($4 на $1 витрат).',
  },
  {
    id: 'SRC-06',
    citation:
      'World Bank. Ukraine Health Enhancement and Lifesaving (HEAL Ukraine) Project (P180245), Report No. PAD5232 & Implementation Status and Results Reports (ISR); МОЗ України (2025).',
    methodology: 'IPF Results Framework / ISR (World Bank) та облік ЕМЗ ЕСОЗ за пакетом ПМГ mhGAP (МОЗ/НСЗУ)',
    sourceUrl: 'https://documents.worldbank.org/curated/en/099155012092231772',
    documentLength: '>5 сторінок (PAD/ISR)',
    locator: 'Results Framework (PAD5232) + ISR Component 1 + реліз МОЗ 2025',
    registryCodes: ['R-001', 'R-002', 'R-003', 'R-004'],
    notes: '500k таргет → 540k (2024) → 655k+ (кумулятивно HEAL); >260k пацієнтів ПМД ЕСОЗ у 2025 (17% діти).',
  },
  {
    id: 'SRC-07',
    citation:
      'WHO / Health Cluster Ukraine. Ukraine: Health Cluster Bulletin #7 (July 2024) & WHO 2024 Emergency Appeal; WEF & McKinsey Health Institute. Thriving Workplaces (Jan 2025); World Bank WDI (NY.GDP.PCAP.CD).',
    methodology: 'Кластерна агрегація 4W / ActivityInfo; опитування n>30 000 працівників; національні рахунки ВВП',
    sourceUrl: 'https://reliefweb.int/report/ukraine/ukraine-health-cluster-bulletin-7-july-2024',
    documentLength: '>5 сторінок',
    locator: 'Bulletin #7 (стор. 1–2); Appeal (стор. 1–3); Thriving Workplaces (стор. 4–8); WDI NY.GDP.PCAP.CD',
    registryCodes: ['R-005', 'R-015', 'R-016', 'R-017'],
    notes: '1,4M / 3,8M (36,84%) загальне мед-охоплення; 57% добре цілісне здоров’я; ВВП/душу 2025 $5 865,88.',
  },
];

export function computeRegistryAuditStats(rows: RegistryPassport[] = VERIFIED_REGISTRY) {
  const totalCount = rows.length;
  const verifiedCount = rows.filter((r) => r.status === 'verified').length;
  const fullyAttributedCount = rows.filter(
    (r) =>
      r.origin.trim().length > 0 &&
      r.methodology.trim().length > 0 &&
      r.sourceUrl.startsWith('https://') &&
      r.pageLocator.trim().length > 0 &&
      r.unit.trim().length > 0 &&
      r.period.trim().length > 0 &&
      r.formula.trim().length > 0
  ).length;
  const maxUnverifiedImpactPct = rows.reduce((max, r) => Math.max(max, r.unverifiedWeightPct), 0);
  return {
    totalCount,
    verifiedCount,
    fullyAttributedCount,
    maxUnverifiedImpactPct,
    passesFivePercentGate: maxUnverifiedImpactPct <= 5,
    passesTenPercentHardGate: maxUnverifiedImpactPct <= 10,
  };
}
