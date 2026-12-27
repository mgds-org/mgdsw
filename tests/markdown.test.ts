import { describe, expect, it } from "vitest";
import { safeHref } from "../src/components/markdown";

describe("markdown link safety", () => {
    it("allows web, mail, and relative links", () => {
        expect(safeHref("https://example.com/path")).toBe("https://example.com/path");
        expect(safeHref("http://example.com")).toBe("http://example.com");
        expect(safeHref("mailto:test@example.com")).toBe("mailto:test@example.com");
        expect(safeHref("/community/instructions")).toBe("/community/instructions");
        expect(safeHref("#section")).toBe("#section");
        expect(safeHref("relative/page")).toBe("relative/page");
    });

    it("rejects script, data, protocol-relative, and control-character links", () => {
        expect(safeHref("javascript:alert(1)")).toBeNull();
        expect(safeHref("JavaScript:alert(1)")).toBeNull();
        expect(safeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
        expect(safeHref("vbscript:msgbox(1)")).toBeNull();
        expect(safeHref("//evil.example/path")).toBeNull();
        expect(safeHref("https://example.com/\nbad")).toBeNull();
        expect(safeHref("   ")).toBeNull();
    });
});
