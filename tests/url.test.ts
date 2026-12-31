import { describe, expect, it } from "vitest";
import { apiPaths, buildApiUrl, encodeSlug } from "../src/api/url";

describe("API URL building", () => {
    it("joins base and path without duplicate slashes", () => {
        expect(buildApiUrl("/api/v0/", "/version")).toBe("/api/v0/version");
        expect(buildApiUrl("/api/v0", "shared/minecraft/maps/list")).toBe(
            "/api/v0/shared/minecraft/maps/list",
        );
        expect(buildApiUrl("https://example.test/api/v0/", "/health")).toBe(
            "https://example.test/api/v0/health",
        );
    });

    it("URL-encodes slugs in map and world paths", () => {
        const slug = "map #雪";
        const encoded = encodeSlug(slug);

        expect(encoded).toBe("map%20%23%E9%9B%AA");
        expect(apiPaths.mapYaml(slug)).toBe(
            "/shared/minecraft/maps/map%20%23%E9%9B%AA/yaml",
        );
        expect(apiPaths.mapZip(slug)).toBe(
            "/shared/minecraft/maps/map%20%23%E9%9B%AA/zip",
        );
        expect(apiPaths.worldYaml(slug)).toBe(
            "/shared/minecraft/worlds/map%20%23%E9%9B%AA/yaml",
        );
        expect(apiPaths.worldZip(slug)).toBe(
            "/shared/minecraft/worlds/map%20%23%E9%9B%AA/zip",
        );
        expect(apiPaths.screenshotYaml(slug)).toBe(
            "/shared/minecraft/screenshots/map%20%23%E9%9B%AA/yaml",
        );
        expect(apiPaths.screenshotPng(slug)).toBe(
            "/shared/minecraft/screenshots/map%20%23%E9%9B%AA/png",
        );
    });

    it("exposes the screenshots list path", () => {
        expect(apiPaths.screenshotsList).toBe("/shared/minecraft/screenshots/list");
    });

    it("builds full download URLs with encoded slugs", () => {
        expect(buildApiUrl("/api/v0", apiPaths.mapZip("my map/1#2"))).toBe(
            "/api/v0/shared/minecraft/maps/my%20map%2F1%232/zip",
        );
    });
});
