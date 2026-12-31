import { describe, expect, it } from "vitest";
import { instructionHref, mapHref, parsePath, worldHref } from "../src/router/router";

describe("path routing", () => {
    it("parses static routes", () => {
        expect(parsePath("")).toEqual({ name: "home" });
        expect(parsePath("/")).toEqual({ name: "home" });
        expect(parsePath("/maps")).toEqual({ name: "maps" });
        expect(parsePath("/maps/")).toEqual({ name: "maps" });
        expect(parsePath("/worlds")).toEqual({ name: "worlds" });
        expect(parsePath("/screenshots")).toEqual({ name: "screenshots" });
        expect(parsePath("/instructions")).toEqual({ name: "instructions" });
        expect(parsePath("/servers")).toEqual({ name: "servers" });
        expect(parsePath("/404")).toEqual({ name: "notFound" });
    });

    it("parses community and product routes", () => {
        expect(parsePath("/community/maps")).toEqual({ name: "maps" });
        expect(parsePath("/community/worlds")).toEqual({ name: "worlds" });
        expect(parsePath("/community/screenshots")).toEqual({ name: "screenshots" });
        expect(parsePath("/community/instructions")).toEqual({ name: "instructions" });
        expect(parsePath("/community/servers")).toEqual({ name: "servers" });
        expect(parsePath("/community/maps/example-map")).toEqual({
            name: "map",
            slug: "example-map",
        });
        expect(parsePath("/community/instructions/example-instruction")).toEqual({
            name: "instruction",
            slug: "example-instruction",
        });
        expect(parsePath("/product/hugging-face")).toEqual({ name: "productHuggingFace" });
        expect(parsePath("/product/github")).toEqual({ name: "productGithub" });
        expect(parsePath("/product/unknown")).toEqual({ name: "notFound" });
    });

    it("decodes encoded slugs for entity routes", () => {
        expect(parsePath("/maps/example-map")).toEqual({
            name: "map",
            slug: "example-map",
        });
        expect(parsePath("/maps/map%20%23%E9%9B%AA")).toEqual({
            name: "map",
            slug: "map #雪",
        });
        expect(parsePath("/worlds/example-world")).toEqual({
            name: "world",
            slug: "example-world",
        });
        expect(parsePath("/instructions/example-instruction")).toEqual({
            name: "instruction",
            slug: "example-instruction",
        });
    });

    it("builds hrefs that round-trip special characters", () => {
        const slug = "map #雪 and more";
        expect(mapHref(slug)).toBe("/community/maps/map%20%23%E9%9B%AA%20and%20more");
        expect(worldHref(slug)).toBe("/community/worlds/map%20%23%E9%9B%AA%20and%20more");
        expect(instructionHref(slug)).toBe("/community/instructions/map%20%23%E9%9B%AA%20and%20more");
        expect(parsePath(mapHref(slug))).toEqual({ name: "map", slug });
        expect(parsePath(worldHref(slug))).toEqual({ name: "world", slug });
        expect(parsePath(instructionHref(slug))).toEqual({ name: "instruction", slug });
    });

    it("returns notFound for unknown and malformed routes", () => {
        expect(parsePath("/unknown")).toEqual({ name: "notFound" });
        expect(parsePath("/maps/a/b")).toEqual({ name: "notFound" });
        expect(parsePath("/maps/%E0%A4%A")).toEqual({ name: "notFound" });
        expect(parsePath("/community/maps/a/b")).toEqual({ name: "notFound" });
        expect(parsePath("/maps/")).toEqual({ name: "maps" });
        expect(parsePath("/worlds/")).toEqual({ name: "worlds" });
        expect(parsePath("/worlds/a/b")).toEqual({ name: "notFound" });
    });
});
