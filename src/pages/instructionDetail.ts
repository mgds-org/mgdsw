import { fetchInstruction, fetchInstructionMarkdown } from "../api/client";
import { ApiError } from "../api/errors";
import type { InstructionMeta } from "../api/types";
import { createMetaRow } from "../components/cards";
import { clear, h } from "../components/dom";
import { renderMarkdown } from "../components/markdown";
import { createErrorState, createLoadingState } from "../components/states";
import { FIELD_LABELS, TEXTS } from "../content/texts";
import { createNotFoundContent } from "./notFound";
import type { PageHandle } from "./types";

function renderInstructionDetails(instruction: InstructionMeta, markdown: string): HTMLElement {
    const authors = Array.isArray(instruction.authors) && instruction.authors.length > 0
        ? instruction.authors.join(", ")
        : "—";
    const tags = Array.isArray(instruction.tags) && instruction.tags.length > 0
        ? instruction.tags.join(", ")
        : "—";

    const content = h("article", { class: "instruction-content markdown-body" });
    content.append(renderMarkdown(markdown));

    return h("div", { class: "container page page--detail instruction-detail" }, [
        h("p", { class: "back-link" }, [
            h("a", { href: "/community/instructions" }, [
                h("span", { class: "back-link__arrow", "aria-hidden": "true" }, ["←"]),
                TEXTS.backToInstructions,
            ]),
        ]),
        h("header", { class: "detail-header" }, [
            h("p", { class: "detail-header__eyebrow" }, [TEXTS.instructionEyebrow]),
            h("h1", {}, [instruction.name || instruction.slug]),
            h("p", { class: "lead detail-lead" }, [instruction.description || "—"]),
        ]),
        h("dl", { class: "meta-list instruction-meta" }, [
            createMetaRow(FIELD_LABELS.authors, authors),
            createMetaRow(FIELD_LABELS.createDate, instruction.create_date || "—"),
            createMetaRow(FIELD_LABELS.tags, tags, "meta-row--wide"),
        ]),
        content,
    ]);
}

export function createInstructionDetailPage(slug: string): PageHandle {
    let active = true;
    const root = h("div");

    function load(): void {
        clear(root);
        root.append(h("div", { class: "container page" }, [createLoadingState()]));

        Promise.all([fetchInstruction(slug), fetchInstructionMarkdown(slug)])
            .then(([instruction, markdown]) => {
                if (!active) return;
                clear(root);
                root.append(renderInstructionDetails(instruction, markdown));
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(root);
                if (error instanceof ApiError && error.isNotFound) {
                    root.append(createNotFoundContent({
                        title: TEXTS.instructionNotFoundTitle,
                        message: TEXTS.instructionNotFoundText,
                        links: [
                            { label: TEXTS.goInstructions, href: "/community/instructions" },
                            { label: TEXTS.goHome, href: "/" },
                        ],
                    }));
                    return;
                }
                root.append(h("div", { class: "container page" }, [
                    createErrorState(error, load),
                ]));
            });
    }

    load();

    return {
        element: root,
        destroy: () => {
            active = false;
        },
    };
}
