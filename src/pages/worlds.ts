import { loadWorldsCollection } from "../api/collections";
import type { WorldMeta } from "../api/types";
import { createWorldCard, createWorldListItem } from "../components/cards";
import {
    createCatalogSearch,
    createCatalogSkeleton,
    createCatalogViewToggle,
} from "../components/catalog";
import { clear, h } from "../components/dom";
import { createEmptyState, createErrorState } from "../components/states";
import { TEXTS } from "../content/texts";
import { sortByReleaseDateDesc } from "../utils/sort";
import type { PageHandle } from "./types";

function matchesQuery(world: WorldMeta, query: string): boolean {
    const haystack = [
        world.name,
        world.description,
        world.minecraft_version,
    ]
        .join(" ")
        .toLocaleLowerCase();

    return haystack.includes(query);
}

export function createWorldsPage(): PageHandle {
    let active = true;
    let items: WorldMeta[] = [];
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

    const viewToggle = createCatalogViewToggle(() => renderResults());
    const search = createCatalogSearch({
        id: "worlds-search",
        label: TEXTS.worldSearchLabel,
        placeholder: TEXTS.worldSearchPlaceholder,
        onInput: () => renderResults(),
    });
    const searchInput = search.input;

    const element = h("div", { class: "container page page--catalog" }, [
        h("header", { class: "catalog-header" }, [
            h("p", { class: "catalog-header__eyebrow" }, [TEXTS.catalogEyebrow]),
            h("h1", {}, [TEXTS.catalogWorldsTitle]),
            h("p", { class: "lead catalog-header__lead" }, [TEXTS.worldsLead]),
        ]),
        h("div", { class: "catalog-toolbar" }, [
            search.element,
            viewToggle.element,
        ]),
        summary,
        results,
    ]);

    function renderResults(): void {
        clear(results);
        if (status === "loading") {
            summary.hidden = true;
            results.append(createCatalogSkeleton(viewToggle.getView()));
            return;
        }
        if (status === "error") {
            summary.hidden = true;
            results.append(createErrorState(loadError, load));
            return;
        }

        if (items.length === 0) {
            summary.hidden = true;
            results.append(createEmptyState(TEXTS.emptyWorlds));
            if (failedCount > 0) {
                results.append(h("p", { class: "notice catalog-results__notice" }, [
                    TEXTS.partialWorlds(failedCount),
                ]));
            }
            return;
        }

        const query = searchInput.value.trim().toLocaleLowerCase();
        const filtered = query ? items.filter((world) => matchesQuery(world, query)) : items;

        summary.hidden = false;
        summary.textContent = query
            ? TEXTS.searchResults(filtered.length, items.length)
            : TEXTS.worldsCount(items.length);

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
        } else if (viewToggle.getView() === "compact") {
            results.append(h("div", { class: "catalog-list" }, filtered.map(createWorldListItem)));
        } else {
            results.append(h("div", { class: "card-grid" }, filtered.map(createWorldCard)));
        }

        if (failedCount > 0) {
            results.append(h("p", { class: "notice catalog-results__notice" }, [
                TEXTS.partialWorlds(failedCount),
            ]));
        }
    }

    function load(): void {
        status = "loading";
        loadError = null;
        renderResults();

        loadWorldsCollection()
            .then(({ items: loaded, failed }) => {
                if (!active) return;
                items = sortByReleaseDateDesc(loaded);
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
