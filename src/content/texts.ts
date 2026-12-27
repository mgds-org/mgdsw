import { getLanguage, type Language } from "./i18n";

interface NavLink {
    label: string;
    href: string;
    route: string;
}

interface NavGroup {
    label: string;
    group?: string;
    href?: string;
    children: NavItem[];
}

type NavItem = NavLink | NavGroup;

const EN = {
    nav: [
        {
            label: "Community",
            group: "community",
            href: "/community/maps",
            children: [
                {
                    label: "Shared",
                    children: [
                        { label: "Minecraft Maps", href: "/community/maps", route: "maps" },
                        { label: "Minecraft Worlds", href: "/community/worlds", route: "worlds" },
                        { label: "Instructions", href: "/community/instructions", route: "instructions" },
                    ],
                },
                { label: "Servers", href: "/servers", route: "servers" },
            ],
        },
        {
            label: "Products",
            group: "products",
            children: [
                { label: "Hugging Face", href: "/product/hugging-face", route: "product-hugging-face" },
                { label: "GitHub", href: "/product/github", route: "product-github" },
            ],
        },
    ] as NavItem[],
    header: {
        brandLabel: "MGDS — home",
        navLabel: "Main navigation",
        languageButtonLabel: "Switch language",
    },
    document: {
        skipToContent: "Skip to content",
        description:
            "Community website of the Maxim Games Discord Server: maps, worlds, Minecraft server status, AI models, and open-source projects.",
    },
    home: {
        description:
            "MGDS creates open-source tools, AI models, datasets, and shared worlds for gaming communities.",
        eyebrow: "Maxim Games Discord Server",
        title: "Building things together",
        sections: "Explore",
        mapsLabel: "Maps",
        worldsLabel: "Worlds",
        instructionsLabel: "Instructions",
        serversLabel: "Servers",
        mapsDescription: "Community maps and adventures for Minecraft.",
        worldsDescription: "Worlds you can share.",
        serversDescription: "Check server availability.",
        exploreAction: "Go to explore",
        serversAction: "Server status",
        communityGroup: "Community:",
        productsGroup: "Products:",
        huggingFaceLabel: "Hugging Face",
        githubLabel: "GitHub",
    },
    huggingFace: {
        eyebrow: "Products",
        title: "Hugging Face",
        description:
            "Lightweight AI models and open datasets for gaming tasks and the MGDS community.",
        profileAction: "Open organization on Hugging Face",
        modelsTitle: "Models",
        modelsLead: "Small, focused models we train and publish.",
        datasetsTitle: "Datasets",
        datasetsLead: "Open data collected for Minecraft and gaming tasks.",
        modelsEmpty: "No public models yet.",
        datasetsEmpty: "No public datasets yet.",
        neuralLabel: "A neural network of connected dots",
    },
    github: {
        eyebrow: "Products",
        title: "GitHub",
        description: "Open-source tools, bots and libraries for the MGDS community.",
        orgAction: "Open mgds-org on GitHub",
        coreTitle: "Core",
        core: {
            mgdscTitle: "mgdsc",
            mgdscDescription: "Core service and API for the MGDS platform.",
            mgdswTitle: "mgdsw",
            mgdswDescription: "Community website you are looking at right now.",
            action: "Open repository",
        },
        botsTitle: "Bots",
        botsLead: "Discord bots built for the server and its community.",
        librariesTitle: "Libraries",
        librariesLead: "Reusable Rust crates and shared components.",
        botsEmpty: "No public bots yet.",
        librariesEmpty: "No public libraries yet.",
        codeLabel: "MGDS code samples: mgdsc in Rust and mgdsw in TypeScript",
    },
    footerMission: {
        title: "Our Mission",
        text: "Make stuff that will be useful for the gaming community and especially for MGDS.",
    },
    footerSocialTitle: "Social",
    statuses: {
        online: "Online",
        offline: "Offline",
        unknown: "Unknown",
        shutdown: "Shut down",
    },
    texts: {
        loading: "Loading…",
        retry: "Retry",
        refresh: "Refresh",
        emptyMaps: "No published maps yet.",
        emptyWorlds: "No published worlds yet.",
        emptySearch: "Nothing matches your query.",
        emptyServers: "The server list is empty.",
        serversNote: "Only server availability is shown here.",
        backToMaps: "Back to maps",
        backToWorlds: "Back to worlds",
        catalogMapsTitle: "Maps",
        catalogWorldsTitle: "Worlds",
        catalogEyebrow: "Community archive",
        mapsLead: "Community-made Minecraft maps to download and play together.",
        worldsLead: "Shared Minecraft worlds you can download and explore.",
        mapsCount: (n: number) => `${n} ${n === 1 ? "map" : "maps"}`,
        worldsCount: (n: number) => `${n} ${n === 1 ? "world" : "worlds"}`,
        searchResults: (shown: number, total: number) => `Showing ${shown} of ${total}`,
        clearSearch: "Clear search",
        mapEyebrow: "Minecraft map",
        worldEyebrow: "Minecraft world",
        detailsTitle: "Details",
        archiveTitle: "Archive",
        serversTitle: "Servers",
        mapSearchLabel: "Search maps",
        mapSearchPlaceholder: "Name, author, description, or Minecraft version",
        worldSearchLabel: "Search worlds",
        worldSearchPlaceholder: "Name, description, or Minecraft version",
        catalogViewLabel: "Catalog view",
        catalogViewCompact: "List",
        catalogViewGrid: "Grid",
        mapNotFoundTitle: "Map not found",
        mapNotFoundText: "No map was found at this address.",
        worldNotFoundTitle: "World not found",
        worldNotFoundText: "No world was found at this address.",
        pageNotFoundTitle: "Page not found",
        pageNotFoundText: "The requested page does not exist.",
        goHome: "Go home",
        goMaps: "Go to maps",
        goWorlds: "Go to worlds",
        mapDownload: "Download map",
        worldDownload: "Download world",
        previewUnavailable: "The archive for this map is not available for download.",
        archiveUnavailable: "The archive is not available for download.",
        versionLabel: "API Version",
        catalogInstructionsTitle: "Instructions",
        instructionsLead: "Guides and instructions from the MGDS community.",
        instructionsCount: (n: number) => `${n} ${n === 1 ? "instruction" : "instructions"}`,
        emptyInstructions: "No published instructions yet.",
        instructionSearchLabel: "Search instructions",
        instructionSearchPlaceholder: "Name, author, description, or tag",
        partialInstructions: (n: number) => `Failed to load some instructions: ${n}.`,
        instructionEyebrow: "Instruction",
        backToInstructions: "Back to instructions",
        instructionNotFoundTitle: "Instruction not found",
        instructionNotFoundText: "No instruction was found at this address.",
        goInstructions: "Go to instructions",
        partialMaps: (n: number) => `Failed to load some maps: ${n}.`,
        partialWorlds: (n: number) => `Failed to load some worlds: ${n}.`,
    },
    fields: {
        authors: "Authors",
        description: "Description",
        license: "License",
        mapVersion: "Map version",
        minecraftVersion: "Minecraft version",
        releaseDate: "Release date",
        createDate: "Created",
        tags: "Tags",
        sha256: "Archive SHA-256",
    },
};

type Texts = typeof EN;

function pluralRu(value: number, one: string, few: string, many: string): string {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
}

const RU: Texts = {
    nav: [
        {
            label: "Сообщество",
            group: "community",
            href: "/community/maps",
            children: [
                {
                    label: "Общее",
                    children: [
                        { label: "Карты Minecraft", href: "/community/maps", route: "maps" },
                        { label: "Миры Minecraft", href: "/community/worlds", route: "worlds" },
                        { label: "Инструкции", href: "/community/instructions", route: "instructions" },
                    ],
                },
                { label: "Серверы", href: "/servers", route: "servers" },
            ],
        },
        {
            label: "Продукты",
            group: "products",
            children: [
                { label: "Hugging Face", href: "/product/hugging-face", route: "product-hugging-face" },
                { label: "GitHub", href: "/product/github", route: "product-github" },
            ],
        },
    ],
    header: {
        brandLabel: "MGDS — на главную",
        navLabel: "Основная навигация",
        languageButtonLabel: "Сменить язык",
    },
    document: {
        skipToContent: "Перейти к содержимому",
        description:
            "Сайт сообщества Maxim Games Discord Server: карты, миры, статус Minecraft-серверов, ИИ-модели и открытые проекты.",
    },
    home: {
        description:
            "MGDS создаёт инструменты с открытым исходным кодом, ИИ-модели, датасеты и общие миры для игровых сообществ.",
        eyebrow: "Maxim Games Discord Server",
        title: "Создаём вместе",
        sections: "Разделы",
        mapsLabel: "Карты",
        worldsLabel: "Миры",
        instructionsLabel: "Инструкции",
        serversLabel: "Серверы",
        mapsDescription: "Карты сообщества и приключения для Minecraft.",
        worldsDescription: "Миры, которыми можно поделиться.",
        serversDescription: "Проверить доступность серверов.",
        exploreAction: "Перейти к разделам",
        serversAction: "Статус серверов",
        communityGroup: "Сообщество:",
        productsGroup: "Продукты:",
        huggingFaceLabel: "Hugging Face",
        githubLabel: "GitHub",
    },
    huggingFace: {
        eyebrow: "Продукты",
        title: "Hugging Face",
        description:
            "Лёгкие ИИ-модели и открытые датасеты для игровых задач и сообщества MGDS.",
        profileAction: "Открыть организацию на Hugging Face",
        modelsTitle: "Модели",
        modelsLead: "Небольшие специализированные модели, которые мы обучаем и публикуем.",
        datasetsTitle: "Датасеты",
        datasetsLead: "Открытые данные, собранные для Minecraft и игровых задач.",
        modelsEmpty: "Публичных моделей пока нет.",
        datasetsEmpty: "Публичных датасетов пока нет.",
        neuralLabel: "Нейронная сеть из соединённых точек",
    },
    github: {
        eyebrow: "Продукты",
        title: "GitHub",
        description: "Открытые инструменты, боты и библиотеки для сообщества MGDS.",
        orgAction: "Открыть mgds-org на GitHub",
        coreTitle: "Ядро",
        core: {
            mgdscTitle: "mgdsc",
            mgdscDescription: "Основной сервис и API платформы MGDS.",
            mgdswTitle: "mgdsw",
            mgdswDescription: "Сайт сообщества, который вы сейчас смотрите.",
            action: "Открыть репозиторий",
        },
        botsTitle: "Боты",
        botsLead: "Discord-боты для сервера и его сообщества.",
        librariesTitle: "Библиотеки",
        librariesLead: "Переиспользуемые Rust-крейты и общие компоненты.",
        botsEmpty: "Публичных ботов пока нет.",
        librariesEmpty: "Публичных библиотек пока нет.",
        codeLabel: "Примеры кода MGDS: mgdsc на Rust и mgdsw на TypeScript",
    },
    footerMission: {
        title: "Наша миссия",
        text: "Создавать вещи, которые будут полезны игровому сообществу и особенно MGDS.",
    },
    footerSocialTitle: "Соцсети",
    statuses: {
        online: "В сети",
        offline: "Не в сети",
        unknown: "Неизвестно",
        shutdown: "Отключён",
    },
    texts: {
        loading: "Загрузка…",
        retry: "Повторить",
        refresh: "Обновить",
        emptyMaps: "Опубликованных карт пока нет.",
        emptyWorlds: "Опубликованных миров пока нет.",
        emptySearch: "По вашему запросу ничего не найдено.",
        emptyServers: "Список серверов пуст.",
        serversNote: "Здесь отображается только доступность серверов.",
        backToMaps: "К списку карт",
        backToWorlds: "К списку миров",
        catalogMapsTitle: "Карты",
        catalogWorldsTitle: "Миры",
        catalogEyebrow: "Архив сообщества",
        mapsLead: "Карты Minecraft от сообщества — скачивайте и играйте вместе.",
        worldsLead: "Общие миры Minecraft, которые можно скачать и исследовать.",
        mapsCount: (n: number) => `${n} ${pluralRu(n, "карта", "карты", "карт")}`,
        worldsCount: (n: number) => `${n} ${pluralRu(n, "мир", "мира", "миров")}`,
        searchResults: (shown: number, total: number) => `Показано ${shown} из ${total}`,
        clearSearch: "Очистить поиск",
        mapEyebrow: "Карта Minecraft",
        worldEyebrow: "Мир Minecraft",
        detailsTitle: "Подробности",
        archiveTitle: "Архив",
        serversTitle: "Серверы",
        mapSearchLabel: "Поиск по картам",
        mapSearchPlaceholder: "Название, автор, описание или версия Minecraft",
        worldSearchLabel: "Поиск по мирам",
        worldSearchPlaceholder: "Название, описание или версия Minecraft",
        catalogViewLabel: "Вид каталога",
        catalogViewCompact: "Список",
        catalogViewGrid: "Плитка",
        mapNotFoundTitle: "Карта не найдена",
        mapNotFoundText: "Карта с таким адресом не найдена.",
        worldNotFoundTitle: "Мир не найден",
        worldNotFoundText: "Мир с таким адресом не найден.",
        pageNotFoundTitle: "Страница не найдена",
        pageNotFoundText: "Запрошенная страница не существует.",
        goHome: "На главную",
        goMaps: "Перейти к каталогу карт",
        goWorlds: "Перейти к каталогу миров",
        mapDownload: "Скачать карту",
        worldDownload: "Скачать мир",
        previewUnavailable: "Архив этой карты недоступен для скачивания.",
        archiveUnavailable: "Архив недоступен для скачивания.",
        versionLabel: "Версия API",
        catalogInstructionsTitle: "Инструкции",
        instructionsLead: "Руководства и инструкции сообщества MGDS.",
        instructionsCount: (n: number) => `${n} ${pluralRu(n, "инструкция", "инструкции", "инструкций")}`,
        emptyInstructions: "Опубликованных инструкций пока нет.",
        instructionSearchLabel: "Поиск по инструкциям",
        instructionSearchPlaceholder: "Название, автор, описание или тег",
        partialInstructions: (n: number) => `Не удалось загрузить часть инструкций: ${n}.`,
        instructionEyebrow: "Инструкция",
        backToInstructions: "К списку инструкций",
        instructionNotFoundTitle: "Инструкция не найдена",
        instructionNotFoundText: "Инструкция с таким адресом не найдена.",
        goInstructions: "Перейти к инструкциям",
        partialMaps: (n: number) => `Не удалось загрузить часть карт: ${n}.`,
        partialWorlds: (n: number) => `Не удалось загрузить часть миров: ${n}.`,
    },
    fields: {
        authors: "Авторы",
        description: "Описание",
        license: "Лицензия",
        mapVersion: "Версия карты",
        minecraftVersion: "Версия Minecraft",
        releaseDate: "Дата релиза",
        createDate: "Дата создания",
        tags: "Теги",
        sha256: "SHA-256 архива",
    },
};

const JA: Texts = {
    nav: [
        {
            label: "コミュニティ",
            group: "community",
            href: "/community/maps",
            children: [
                {
                    label: "共有",
                    children: [
                        { label: "Minecraftマップ", href: "/community/maps", route: "maps" },
                        { label: "Minecraftワールド", href: "/community/worlds", route: "worlds" },
                        { label: "インストラクション", href: "/community/instructions", route: "instructions" },
                    ],
                },
                { label: "サーバー", href: "/servers", route: "servers" },
            ],
        },
        {
            label: "プロダクト",
            group: "products",
            children: [
                { label: "Hugging Face", href: "/product/hugging-face", route: "product-hugging-face" },
                { label: "GitHub", href: "/product/github", route: "product-github" },
            ],
        },
    ],
    header: {
        brandLabel: "MGDS — ホーム",
        navLabel: "メインナビゲーション",
        languageButtonLabel: "言語を切り替える",
    },
    document: {
        skipToContent: "コンテンツへスキップ",
        description:
            "Maxim Games Discord Serverのコミュニティサイト：マップ、ワールド、Minecraftサーバーの状態、AIモデル、オープンソースプロジェクト。",
    },
    home: {
        description:
            "MGDSは、ゲームコミュニティのためにオープンソースツール、AIモデル、データセット、共有ワールドを制作しています。",
        eyebrow: "Maxim Games Discord Server",
        title: "ともに、ものづくりを",
        sections: "コンテンツ",
        mapsLabel: "マップ",
        worldsLabel: "ワールド",
        instructionsLabel: "インストラクション",
        serversLabel: "サーバー",
        mapsDescription: "Minecraftのコミュニティマップと冒険。",
        worldsDescription: "共有できるワールド。",
        serversDescription: "サーバーの状態を確認。",
        exploreAction: "コンテンツを見る",
        serversAction: "サーバーの状態",
        communityGroup: "コミュニティ:",
        productsGroup: "プロダクト:",
        huggingFaceLabel: "Hugging Face",
        githubLabel: "GitHub",
    },
    huggingFace: {
        eyebrow: "プロダクト",
        title: "Hugging Face",
        description:
            "ゲーム向けタスクとMGDSコミュニティのための軽量なAIモデルとオープンデータセット。",
        profileAction: "Hugging Faceで組織を開く",
        modelsTitle: "モデル",
        modelsLead: "私たちが学習し公開している、小規模で特化したモデル。",
        datasetsTitle: "データセット",
        datasetsLead: "Minecraftとゲーム向けタスクのために収集したオープンデータ。",
        modelsEmpty: "公開されているモデルはまだありません。",
        datasetsEmpty: "公開されているデータセットはまだありません。",
        neuralLabel: "つながった点で描かれたニューラルネットワーク",
    },
    github: {
        eyebrow: "プロダクト",
        title: "GitHub",
        description: "MGDSコミュニティのためのオープンソースツール、ボット、ライブラリ。",
        orgAction: "GitHubでmgds-orgを開く",
        coreTitle: "コア",
        core: {
            mgdscTitle: "mgdsc",
            mgdscDescription: "MGDSプラットフォームのコアサービスとAPI。",
            mgdswTitle: "mgdsw",
            mgdswDescription: "現在ご覧いただいているコミュニティサイト。",
            action: "リポジトリを開く",
        },
        botsTitle: "ボット",
        botsLead: "サーバーとコミュニティのために作られたDiscordボット。",
        librariesTitle: "ライブラリ",
        librariesLead: "再利用可能なRustクレートと共通コンポーネント。",
        botsEmpty: "公開されているボットはまだありません。",
        librariesEmpty: "公開されているライブラリはまだありません。",
        codeLabel: "MGDSのコードサンプル：RustのmgdscとTypeScriptのmgdsw",
    },
    footerMission: {
        title: "私たちの使命",
        text: "ゲームコミュニティ、特にMGDSの役に立つものを作ること。",
    },
    footerSocialTitle: "ソーシャル",
    statuses: {
        online: "オンライン",
        offline: "オフライン",
        unknown: "不明",
        shutdown: "停止中",
    },
    texts: {
        loading: "読み込み中…",
        retry: "再試行",
        refresh: "更新",
        emptyMaps: "公開されているマップはまだありません。",
        emptyWorlds: "公開されているワールドはまだありません。",
        emptySearch: "検索条件に一致するものはありません。",
        emptyServers: "サーバーリストは空です。",
        serversNote: "ここではサーバーの可用性のみを表示しています。",
        backToMaps: "マップ一覧に戻る",
        backToWorlds: "ワールド一覧に戻る",
        catalogMapsTitle: "マップ",
        catalogWorldsTitle: "ワールド",
        catalogEyebrow: "コミュニティアーカイブ",
        mapsLead: "コミュニティ制作のMinecraftマップをダウンロードして一緒に遊べます。",
        worldsLead: "ダウンロードして探索できる共有Minecraftワールド。",
        mapsCount: (n: number) => `マップ ${n}件`,
        worldsCount: (n: number) => `ワールド ${n}件`,
        searchResults: (shown: number, total: number) => `${total}件中 ${shown}件を表示`,
        clearSearch: "検索をクリア",
        mapEyebrow: "Minecraft マップ",
        worldEyebrow: "Minecraft ワールド",
        detailsTitle: "詳細",
        archiveTitle: "アーカイブ",
        serversTitle: "サーバー",
        mapSearchLabel: "マップを検索",
        mapSearchPlaceholder: "名前、作者、説明、またはMinecraftバージョン",
        worldSearchLabel: "ワールドを検索",
        worldSearchPlaceholder: "名前、説明、またはMinecraftバージョン",
        catalogViewLabel: "表示形式",
        catalogViewCompact: "リスト",
        catalogViewGrid: "グリッド",
        mapNotFoundTitle: "マップが見つかりません",
        mapNotFoundText: "このアドレスにマップは見つかりませんでした。",
        worldNotFoundTitle: "ワールドが見つかりません",
        worldNotFoundText: "このアドレスにワールドは見つかりませんでした。",
        pageNotFoundTitle: "ページが見つかりません",
        pageNotFoundText: "要求されたページは存在しません。",
        goHome: "ホームへ",
        goMaps: "マップ一覧へ",
        goWorlds: "ワールド一覧へ",
        mapDownload: "マップをダウンロード",
        worldDownload: "ワールドをダウンロード",
        previewUnavailable: "このマップのアーカイブはダウンロードできません。",
        archiveUnavailable: "アーカイブはダウンロードできません。",
        versionLabel: "APIバージョン",
        catalogInstructionsTitle: "インストラクション",
        instructionsLead: "MGDSコミュニティのガイドとインストラクション。",
        instructionsCount: (n: number) => `${n}件のインストラクション`,
        emptyInstructions: "公開されているインストラクションはまだありません。",
        instructionSearchLabel: "インストラクションを検索",
        instructionSearchPlaceholder: "名前、作者、説明、またはタグ",
        partialInstructions: (n: number) => `一部のインストラクションを読み込めませんでした：${n}件。`,
        instructionEyebrow: "インストラクション",
        backToInstructions: "インストラクション一覧に戻る",
        instructionNotFoundTitle: "インストラクションが見つかりません",
        instructionNotFoundText: "このアドレスにインストラクションは見つかりませんでした。",
        goInstructions: "インストラクション一覧へ",
        partialMaps: (n: number) => `一部のマップを読み込めませんでした：${n}件。`,
        partialWorlds: (n: number) => `一部のワールドを読み込めませんでした：${n}件。`,
    },
    fields: {
        authors: "作者",
        description: "説明",
        license: "ライセンス",
        mapVersion: "マップバージョン",
        minecraftVersion: "Minecraftバージョン",
        releaseDate: "リリース日",
        createDate: "作成日",
        tags: "タグ",
        sha256: "アーカイブのSHA-256",
    },
};

const TRANSLATIONS: Record<Language, Texts> = { en: EN, ru: RU, ja: JA };
const current = TRANSLATIONS[getLanguage()];

export const NAV_ITEMS = current.nav;
export const HEADER_TEXTS = current.header;
export const DOCUMENT_TEXTS = current.document;
export const HOME_TEXTS = current.home;
export const HUGGING_FACE_TEXTS = current.huggingFace;
export const GITHUB_TEXTS = current.github;
export const FOOTER_MISSION = current.footerMission;
export const SERVER_STATUS_LABELS: Record<string, string> = current.statuses;

export const FOOTER_LINKS = [
    {
        title: "GitHub",
        links: [
            { label: "mgds-org", href: "https://github.com/mgds-org" },
            { label: "mgdsc", href: "https://github.com/mgds-org/mgdsc" },
            { label: "mgdsw", href: "https://github.com/mgds-org/mgdsw" },
        ],
    },
    {
        title: "Hugging Face",
        links: [
            { label: "mgds-org", href: "https://huggingface.co/mgds-org" },
            {
                label: "Minecraft Gameplay Frames",
                href: "https://huggingface.co/datasets/mgds-org/minecraft-gameplay-frames",
            },
        ],
    },
    {
        title: current.footerSocialTitle,
        links: [
            { label: "YouTube", href: "https://www.youtube.com/@mgds-org" },
            { label: "Instagram", href: "https://www.instagram.com/mgds_org/" },
        ],
    },
];

export const TEXTS = current.texts;
export const FIELD_LABELS = current.fields;

export function serverStatusLabel(status: string | undefined): string {
    if (!status) return SERVER_STATUS_LABELS.unknown;
    return SERVER_STATUS_LABELS[status] ?? SERVER_STATUS_LABELS.unknown;
}
