import { describe, expect, it } from "vitest";
import { sortByReleaseDateDesc } from "../src/utils/sort";

describe("sortByReleaseDateDesc", () => {
    it("sorts items by release_date descending without mutating input", () => {
        const items = [
            { slug: "a", name: "A", release_date: "2025-01-01" },
            { slug: "b", name: "B", release_date: "2026-12-15" },
            { slug: "c", name: "C", release_date: "2026-01-01" },
        ];
        const original = items.map((item) => item.slug);

        const sorted = sortByReleaseDateDesc(items);

        expect(sorted.map((item) => item.slug)).toEqual(["b", "c", "a"]);
        expect(items.map((item) => item.slug)).toEqual(original);
    });

    it("breaks ties by name", () => {
        const items = [
            { slug: "b", name: "Beta", release_date: "2026-01-01" },
            { slug: "a", name: "Alpha", release_date: "2026-01-01" },
        ];

        expect(sortByReleaseDateDesc(items).map((item) => item.slug)).toEqual(["a", "b"]);
    });
});
