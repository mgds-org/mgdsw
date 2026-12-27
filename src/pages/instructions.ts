import { loadInstructionsCollection } from "../api/collections";
import type { InstructionMeta } from "../api/types";
import { createCatalogSearch, createCatalogSkeleton } from "../components/catalog";
import { clear, h } from "../components/dom";
import { createEmptyState, createErrorState } from "../components/states";
import { FIELD_LABELS, TEXTS } from "../content/texts";
import { instructionHref } from "../router/router";
import type { PageHandle } from "./types";

function matchesQuery(instruction: InstructionMeta, query: string): boolean {
    const haystack = [
        instruction.slug,
        instruction.name,
        instruction.description,
        ...(Array.isArray(instruction.authors) ? instruction.authors : []),
        ...(Array.isArray(instruction.tags) ? instruction.tags : []),
    ]
        .join(" ")
        .toLocaleLowerCase();

    return haystack.includes(query);
}

function sortInstructions(items: InstructionMeta[]): InstructionMeta[] {
    return [...items].sort((a, b) => {
        const byDate = (b.create_date ?? "").localeCompare(a.create_date ?? "");
        if (byDate !== 0) return byDate;
        return (a.name || a.slug).localeCompare(b.name || b.slug);
    });
}

function createInstructionListItem(instruction: InstructionMeta, index: number): HTMLElement {
    const authors = Array.isArray(instruction.authors) ? instruction.authors.join(", ") : "";
    const tags = Array.isArray(instruction.tags) ? instruction.tags : [];

    const body: Node[] = [
        h("span", { class: "instruction-entry__name" }, [instruction.name || instruction.slug]),
        h("span", { class: "instruction-entry__desc" }, [instruction.description || "—"]),
    ];
    if (authors) {
        body.push(h("span", { class: "instruction-entry__byline" }, [
            `${FIELD_LABELS.authors}: ${authors}`,
        ]));
    }

    return h("a", { class: "instruction-entry", href: instructionHref(instruction.slug) }, [
        h("span", { class: "instruction-entry__index", "aria-hidden": "true" }, [
            String(index + 1).padStart(2, "0"),
        ]),
        h("span", { class: "instruction-entry__body" }, body),
        h("span", { class: "instruction-entry__meta" }, [
            h("span", { class: "tag" }, [instruction.create_date || "—"]),
            ...tags.slice(0, 3).map((tag) => h("span", { class: "tag" }, [tag])),
        ]),
        h("span", { class: "instruction-entry__arrow", "aria-hidden": "true" }, ["→"]),
    ]);
}

export function createInstructionsPage(): PageHandle {
    let active = true;
    let items: InstructionMeta[] = [];
    let status: "loading" | "ready" | "error" = "loading";
    let loadError: unknown = null;
    let failedCount = 0;

    const results = h("div", { class: "catalog-results" });
    const summary = h("p", {
        class: "catalog-summary",
        role: "status",
        "aria-live": "polite",
    });
    summary.hidden = true;

    const search = createCatalogSearch({
        id: "instructions-search",
        label: TEXTS.instructionSearchLabel,
        placeholder: TEXTS.instructionSearchPlaceholder,
        onInput: () => renderResults(),
    });
    const searchInput = search.input;

    const element = h("div", { class: "container page page--catalog" }, [
        h("header", { class: "catalog-header" }, [
            h("p", { class: "catalog-header__eyebrow" }, [TEXTS.catalogEyebrow]),
            h("h1", {}, [TEXTS.catalogInstructionsTitle]),
            h("p", { class: "lead catalog-header__lead" }, [TEXTS.instructionsLead]),
        ]),
        h("div", { class: "catalog-toolbar" }, [search.element]),
        summary,
        results,
    ]);

    function renderResults(): void {
        clear(results);
        if (status === "loading") {
            summary.hidden = true;
            results.append(createCatalogSkeleton("compact"));
            return;
        }
        if (status === "error") {
            summary.hidden = true;
            results.append(createErrorState(loadError, load));
            return;
        }

        if (items.length === 0) {
            summary.hidden = true;
            results.append(createEmptyState(TEXTS.emptyInstructions));
            if (failedCount > 0) {
                results.append(h("p", { class: "notice catalog-results__notice" }, [
                    TEXTS.partialInstructions(failedCount),
                ]));
            }
            return;
        }

        const query = searchInput.value.trim().toLocaleLowerCase();
        const filtered = query ? items.filter((item) => matchesQuery(item, query)) : items;

        summary.hidden = false;
        summary.textContent = query
            ? TEXTS.searchResults(filtered.length, items.length)
            : TEXTS.instructionsCount(items.length);

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
        } else {
            results.append(h("div", { class: "instruction-list" },
                filtered.map(createInstructionListItem),
            ));
        }

        if (failedCount > 0) {
            results.append(h("p", { class: "notice catalog-results__notice" }, [
                TEXTS.partialInstructions(failedCount),
            ]));
        }
    }

    function load(): void {
        status = "loading";
        loadError = null;
        renderResults();

        loadInstructionsCollection()
            .then(({ items: loaded, failed }) => {
                if (!active) return;
                items = sortInstructions(loaded);
                failedCount = failed;
                status = "ready";
                renderResults();
            })
            .catch((error: unknown) => {
                if (!active) return;
                status = "error";
                loadError = error;
                renderResults();
            });
    }

    load();

    return {
        element,
        destroy: () => {
            active = false;
        },
    };
}
