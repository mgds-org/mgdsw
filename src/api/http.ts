import { mapHttpError, mapNetworkError, mapParseError } from "./errors";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export async function getJson<T>(
    url: string,
    fetchImpl: FetchLike = fetch,
    extraHeaders: Record<string, string> = {},
): Promise<T> {
    let response: Response;

    try {
        response = await fetchImpl(url, {
            method: "GET",
            headers: { Accept: "application/json", ...extraHeaders },
        });
    } catch (error) {
        throw mapNetworkError(error);
    }

    if (!response.ok) {
        let bodyText = "";
        try {
            bodyText = await response.text();
        } catch {
            bodyText = "";
        }
        throw mapHttpError(response.status, bodyText, response.statusText);
    }

    const bodyText = await response.text();
    try {
        return JSON.parse(bodyText) as T;
    } catch (error) {
        throw mapParseError(error);
    }
}
