import { h } from "./dom";
import type { CanvasComponentHandle } from "./neuralField";

type TokenColor = "plain" | "keyword" | "function" | "macro" | "string" | "punct";

interface CodeToken {
    text: string;
    color: TokenColor;
}

const CODE_LINES: CodeToken[][] = [
    [
        { text: "fn", color: "keyword" },
        { text: " ", color: "plain" },
        { text: "main", color: "function" },
        { text: "()", color: "punct" },
        { text: " {", color: "punct" },
    ],
    [
        { text: "    println!", color: "macro" },
        { text: "(", color: "punct" },
        { text: "\"MGDS\"", color: "string" },
        { text: ");", color: "punct" },
    ],
    [
        { text: "}", color: "punct" },
    ],
];

export function createCodeSample(label: string): CanvasComponentHandle {
    const code = h("code", { class: "code-sample__code" }, CODE_LINES.map((line, index) =>
        h("span", {
            class: "code-sample__line",
            style: `--line:${index}`,
        }, [
            h("span", { class: "code-sample__num", "aria-hidden": "true" }, [String(index + 1)]),
            h("span", { class: "code-sample__text" }, line.map((token) =>
                h("span", { class: `code-sample__token code-sample__token--${token.color}` }, [token.text]),
            )),
        ]),
    ));

    const element = h("section", { class: "product-visual code-sample", "aria-label": label }, [
        h("figure", { class: "code-sample__window" }, [
            h("figcaption", { class: "code-sample__bar" }, [
                h("span", { class: "code-sample__file" }, ["main.rs"]),
                h("span", { class: "code-sample__lang" }, ["Rust"]),
            ]),
            h("pre", { class: "code-sample__pre" }, [code]),
        ]),
    ]);

    return {
        element,
        destroy: () => undefined,
    };
}
