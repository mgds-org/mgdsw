import { describe, expect, it } from "vitest";
import { ApiError, mapHttpError, mapNetworkError, mapParseError } from "../src/api/errors";
import { getJson } from "../src/api/http";

describe("API error mapping", () => {
    it("maps structured HTTP errors to ApiError", () => {
        const error = mapHttpError(
            404,
            JSON.stringify({ error: "not_found", message: "map 'x' not found" }),
            "Not Found",
        );

        expect(error).toBeInstanceOf(ApiError);
        expect(error.kind).toBe("http");
        expect(error.status).toBe(404);
        expect(error.code).toBe("not_found");
        expect(error.message).toBe("map 'x' not found");
        expect(error.isNotFound).toBe(true);
        expect(error.userMessage).toBe("The requested resource was not found.");
    });

    it("maps known API error codes and statuses", () => {
        expect(mapHttpError(400, JSON.stringify({ error: "bad_request", message: "bad" })).userMessage)
            .toBe("Invalid request to the server.");
        expect(mapHttpError(405, JSON.stringify({ error: "method_not_allowed", message: "no" })).userMessage)
            .toBe("The request method is not supported.");
        expect(mapHttpError(500, JSON.stringify({ error: "internal_error", message: "boom" })).userMessage)
            .toBe("Server error. Please try again later.");
    });

    it("handles non-JSON and empty error bodies", () => {
        const htmlError = mapHttpError(500, "<html>bad gateway</html>", "Internal Server Error");
        expect(htmlError.kind).toBe("http");
        expect(htmlError.status).toBe(500);
        expect(htmlError.code).toBeUndefined();
        expect(htmlError.message).toBe("Internal Server Error");
        expect(htmlError.userMessage).toBe("Server error. Please try again later.");

        const emptyError = mapHttpError(404, "");
        expect(emptyError.code).toBeUndefined();
        expect(emptyError.isNotFound).toBe(true);
    });

    it("maps network and parse errors", () => {
        const network = mapNetworkError(new TypeError("Failed to fetch"));
        expect(network.kind).toBe("network");
        expect(network.userMessage).toContain("Failed to connect");

        const parse = mapParseError(new SyntaxError("Unexpected token"));
        expect(parse.kind).toBe("parse");
        expect(parse.userMessage).toBe("The server returned an invalid response.");
    });
});

describe("getJson", () => {
    it("returns parsed JSON on success", async () => {
        const fakeFetch = async (): Promise<Response> =>
            new Response(JSON.stringify({ release_date: "2026-01-01" }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });

        await expect(getJson<{ release_date: string }>("/api/v0/test", fakeFetch))
            .resolves.toEqual({ release_date: "2026-01-01" });
    });

    it("throws parse ApiError on non-JSON success response", async () => {
        const fakeFetch = async (): Promise<Response> =>
            new Response("<html>oops</html>", { status: 200 });

        await expect(getJson("/api/v0/test", fakeFetch)).rejects.toMatchObject({
            kind: "parse",
        });
    });

    it("throws ApiError on HTTP error response", async () => {
        const fakeFetch = async (): Promise<Response> =>
            new Response(JSON.stringify({ error: "not_found", message: "missing" }), {
                status: 404,
                statusText: "Not Found",
            });

        await expect(getJson("/api/v0/test", fakeFetch)).rejects.toMatchObject({
            kind: "http",
            status: 404,
            code: "not_found",
        });
    });

    it("wraps rejected fetch into network ApiError", async () => {
        const fakeFetch = async (): Promise<Response> => {
            throw new TypeError("Failed to fetch");
        };

        await expect(getJson("/api/v0/test", fakeFetch)).rejects.toMatchObject({
            kind: "network",
        });
    });
});
