import { describe, expect, it } from "vitest";
import { mapHref, parseHash, worldHref } from "../src/router/router";

describe("hash routing", () => {
    it("parses static routes", () => {
        expect(parseHash("")).toEqual({ name: "home" });
        expect(parseHash("#/")).toEqual({ name: "home" });
        expect(parseHash("#/maps")).toEqual({ name: "maps" });
        expect(parseHash("#/maps/")).toEqual({ name: "maps" });
        expect(parseHash("#/worlds")).toEqual({ name: "worlds" });
        expect(parseHash("#/servers")).toEqual({ name: "servers" });
        expect(parseHash("#/404")).toEqual({ name: "notFound" });
    });

    it("parses community and product routes", () => {
        expect(parseHash("#/community/maps")).toEqual({ name: "maps" });
        expect(parseHash("#/community/worlds")).toEqual({ name: "worlds" });
        expect(parseHash("#/community/servers")).toEqual({ name: "servers" });
        expect(parseHash("#/community/maps/example-map")).toEqual({
            name: "map",
            slug: "example-map",
        });
        expect(parseHash("#/product/hugging-face")).toEqual({ name: "productHuggingFace" });
        expect(parseHash("#/product/github")).toEqual({ name: "productGithub" });
        expect(parseHash("#/product/unknown")).toEqual({ name: "notFound" });
    });

    it("decodes encoded slugs for entity routes", () => {
        expect(parseHash("#/maps/example-map")).toEqual({
            name: "map",
            slug: "example-map",
        });
        expect(parseHash("#/maps/map%20%23%E9%9B%AA")).toEqual({
            name: "map",
            slug: "map #雪",
        });
        expect(parseHash("#/worlds/example-world")).toEqual({
            name: "world",
            slug: "example-world",
        });
    });

    it("builds hrefs that round-trip special characters", () => {
        const slug = "map #雪 and more";
        expect(mapHref(slug)).toBe("#/community/maps/map%20%23%E9%9B%AA%20and%20more");
        expect(worldHref(slug)).toBe("#/community/worlds/map%20%23%E9%9B%AA%20and%20more");
        expect(parseHash(mapHref(slug))).toEqual({ name: "map", slug });
        expect(parseHash(worldHref(slug))).toEqual({ name: "world", slug });
    });

    it("returns notFound for unknown and malformed routes", () => {
        expect(parseHash("#/unknown")).toEqual({ name: "notFound" });
        expect(parseHash("#/maps/a/b")).toEqual({ name: "notFound" });
        expect(parseHash("#/maps/%E0%A4%A")).toEqual({ name: "notFound" });
        expect(parseHash("#/community/maps/a/b")).toEqual({ name: "notFound" });
        expect(parseHash("#/maps/")).toEqual({ name: "maps" });
        expect(parseHash("#/worlds/")).toEqual({ name: "worlds" });
        expect(parseHash("#/worlds/a/b")).toEqual({ name: "notFound" });
    });
});
