import { h } from "./dom";
import type { CanvasComponentHandle } from "./neuralField";

type TokenColor = "plain" | "keyword" | "function" | "macro" | "string" | "type" | "punct";

interface CodeToken {
    text: string;
    color: TokenColor;
}

interface CodeWindowSpec {
    file: string;
    language: string;
    variant: "core" | "web";
    lines: string[];
}

const CODE_WINDOWS: CodeWindowSpec[] = [
    {
        file: "mgdsc · api_v0_shared_minecraft_maps.rs",
        language: "Rust",
        variant: "core",
        lines: [
            "pub async fn api_v0_shared_minecraft_maps_list(",
            "    State(service): State<Arc<MinecraftMapsService>>,",
            ") -> Result<Json<Arc<Vec<String>>>, ApiError> {",
            "    service",
            "        .get_minecraft_maps_public_list()",
            "        .map(Json)",
            "        .map_err(|_| ApiError::Internal)",
            "}",
        ],
    },
    {
        file: "mgdsw · src/api/client.ts",
        language: "TypeScript",
        variant: "web",
        lines: [
            "export async function fetchMapsList() {",
            "    const data = await get<unknown>(apiPaths.mapsList);",
            "    if (!Array.isArray(data)) {",
            "        throw mapParseError(new Error(\"maps list\"));",
            "    }",
            "    return data as string[];",
            "}",
        ],
    },
];

const KEYWORDS = new Set([
    "async",
    "await",
    "const",
    "export",
    "fn",
    "function",
    "if",
    "new",
    "pub",
    "return",
    "throw",
    "typeof",
]);

const TYPES = new Set([
    "ApiError",
    "Arc",
    "Array",
    "Error",
    "Json",
    "MinecraftMapsService",
    "Promise",
    "Result",
    "State",
    "StatusCode",
    "String",
    "Vec",
    "string",
    "unknown",
]);

const TOKEN_PATTERN = /("(?:[^"\\]|\\.)*")|([A-Za-z_][A-Za-z0-9_]*!?)|(\s+)|([^\sA-Za-z0-9_"]+)/g;

function tokenColorFor(identifier: string, nextChar: string | undefined): TokenColor {
    if (identifier.endsWith("!")) return "macro";
    if (KEYWORDS.has(identifier)) return "keyword";
    if (TYPES.has(identifier)) return "type";
    if (nextChar === "(" || nextChar === "<") return "function";
    if (/^[A-Z]/.test(identifier)) return "type";
    return "plain";
}

function tokenizeLine(line: string): CodeToken[] {
    const tokens: CodeToken[] = [];
    for (const match of line.matchAll(TOKEN_PATTERN)) {
        const [raw, stringLiteral, identifier, whitespace, punctuation] = match;
        if (stringLiteral !== undefined) {
            tokens.push({ text: raw, color: "string" });
        } else if (identifier !== undefined) {
            const nextChar = line[match.index + raw.length];
            tokens.push({ text: raw, color: tokenColorFor(identifier, nextChar) });
        } else if (whitespace !== undefined) {
            tokens.push({ text: raw, color: "plain" });
        } else if (punctuation !== undefined) {
            tokens.push({ text: raw, color: "punct" });
        }
    }
    return tokens;
}

function createCodeWindow(spec: CodeWindowSpec, windowIndex: number): HTMLElement {
    const code = h("code", { class: "code-sample__code" }, spec.lines.map((line, lineIndex) =>
        h("span", {
            class: "code-sample__line",
            style: `--line:${lineIndex};--window:${windowIndex}`,
        }, [
            h("span", { class: "code-sample__num", "aria-hidden": "true" }, [String(lineIndex + 1)]),
            h("span", { class: "code-sample__text" }, tokenizeLine(line).map((token) =>
                h("span", { class: `code-sample__token code-sample__token--${token.color}` }, [token.text]),
            )),
        ]),
    ));

    return h("figure", { class: `code-sample__window code-sample__window--${spec.variant}` }, [
        h("figcaption", { class: "code-sample__bar" }, [
            h("span", { class: "code-sample__dots", "aria-hidden": "true" }, [
                h("span", { class: "code-sample__dot" }),
                h("span", { class: "code-sample__dot" }),
                h("span", { class: "code-sample__dot" }),
            ]),
            h("span", { class: "code-sample__file" }, [spec.file]),
            h("span", { class: "code-sample__lang" }, [spec.language]),
        ]),
        h("pre", { class: "code-sample__pre" }, [code]),
    ]);
}

export function createCodeSample(label: string): CanvasComponentHandle {
    const element = h("section", { class: "product-visual code-sample", "aria-label": label }, [
        h("div", { class: "code-sample__windows" }, CODE_WINDOWS.map(createCodeWindow)),
    ]);

    return {
        element,
        destroy: () => undefined,
    };
}
