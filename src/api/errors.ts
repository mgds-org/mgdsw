import { getLanguage } from "../content/i18n";

export type ApiErrorKind = "http" | "network" | "parse";

interface ApiErrorOptions {
    kind: ApiErrorKind;
    message: string;
    userMessage: string;
    status?: number;
    code?: string;
}

export class ApiError extends Error {
    readonly kind: ApiErrorKind;
    readonly status?: number;
    readonly code?: string;
    readonly userMessage: string;

    constructor(options: ApiErrorOptions) {
        super(options.message);
        this.name = "ApiError";
        this.kind = options.kind;
        this.status = options.status;
        this.code = options.code;
        this.userMessage = options.userMessage;
    }

    get isNotFound(): boolean {
        return this.kind === "http" && this.status === 404;
    }
}

interface ErrorBody {
    error?: unknown;
    message?: unknown;
}

const ERROR_MESSAGES = {
    en: {
        notFound: "The requested resource was not found.",
        badRequest: "Invalid request to the server.",
        methodNotAllowed: "The request method is not supported.",
        serverError: "Server error. Please try again later.",
        fetchFailed: "Failed to fetch data from the server.",
        network: "Failed to connect to the server. Check your connection and try again.",
        parse: "The server returned an invalid response.",
        unexpected: "An unexpected error occurred.",
    },
    ru: {
        notFound: "Запрошенный ресурс не найден.",
        badRequest: "Некорректный запрос к серверу.",
        methodNotAllowed: "Метод запроса не поддерживается.",
        serverError: "Ошибка на стороне сервера. Попробуйте позже.",
        fetchFailed: "Не удалось получить данные от сервера.",
        network: "Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.",
        parse: "Сервер вернул некорректный ответ.",
        unexpected: "Произошла непредвиденная ошибка.",
    },
    ja: {
        notFound: "要求されたリソースは見つかりませんでした。",
        badRequest: "サーバーへのリクエストが無効です。",
        methodNotAllowed: "このリクエストメソッドはサポートされていません。",
        serverError: "サーバーエラーが発生しました。しばらくしてからもう一度お試しください。",
        fetchFailed: "サーバーからデータを取得できませんでした。",
        network: "サーバーに接続できませんでした。接続を確認してもう一度お試しください。",
        parse: "サーバーから無効な応答が返されました。",
        unexpected: "予期しないエラーが発生しました。",
    },
} as const;

function messages() {
    return ERROR_MESSAGES[getLanguage()];
}

function parseErrorBody(bodyText: string): ErrorBody | null {
    if (!bodyText) return null;
    try {
        const parsed: unknown = JSON.parse(bodyText);
        if (parsed && typeof parsed === "object") {
            return parsed as ErrorBody;
        }
    } catch {
        return null;
    }
    return null;
}

function userMessageForStatus(status: number, code?: string): string {
    const t = messages();
    if (status === 404 || code === "not_found") {
        return t.notFound;
    }
    if (status === 400 || code === "bad_request") {
        return t.badRequest;
    }
    if (status === 405 || code === "method_not_allowed") {
        return t.methodNotAllowed;
    }
    if (status >= 500 || code === "internal_error") {
        return t.serverError;
    }
    return t.fetchFailed;
}

export function mapHttpError(status: number, bodyText: string, statusText = ""): ApiError {
    const body = parseErrorBody(bodyText);
    const code = typeof body?.error === "string" ? body.error : undefined;
    const serverMessage = typeof body?.message === "string" ? body.message : "";
    const message = serverMessage || statusText || `HTTP ${status}`;

    return new ApiError({
        kind: "http",
        status,
        code,
        message,
        userMessage: userMessageForStatus(status, code),
    });
}

export function mapNetworkError(cause: unknown): ApiError {
    const detail = cause instanceof Error ? cause.message : String(cause);
    return new ApiError({
        kind: "network",
        message: detail,
        userMessage: messages().network,
    });
}

export function mapParseError(cause: unknown): ApiError {
    const detail = cause instanceof Error ? cause.message : String(cause);
    return new ApiError({
        kind: "parse",
        message: detail,
        userMessage: messages().parse,
    });
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof ApiError) return error.userMessage;
    return messages().unexpected;
}
