import { loadMapsCollection } from "../api/collections";
import type { MapMeta } from "../api/types";
import { createMapCard, createMapListItem } from "../components/cards";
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

function matchesQuery(map: MapMeta, query: string): boolean {
    const haystack = [
        map.name,
        ...(Array.isArray(map.authors) ? map.authors : []),
        map.description,
        map.minecraft_version,
    ]
        .join(" ")
        .toLocaleLowerCase();

    return haystack.includes(query);
}

export function createMapsPage(): PageHandle {
    let active = true;
    let items: MapMeta[] = [];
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
        id: "maps-search",
        label: TEXTS.mapSearchLabel,
        placeholder: TEXTS.mapSearchPlaceholder,
        onInput: () => renderResults(),
    });
    const searchInput = search.input;

    const element = h("div", { class: "container page page--catalog" }, [
        h("header", { class: "catalog-header" }, [
            h("p", { class: "catalog-header__eyebrow" }, [TEXTS.catalogEyebrow]),
            h("h1", {}, [TEXTS.catalogMapsTitle]),
            h("p", { class: "lead catalog-header__lead" }, [TEXTS.mapsLead]),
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
            results.append(createEmptyState(TEXTS.emptyMaps));
            if (failedCount > 0) {
                results.append(h("p", { class: "notice catalog-results__notice" }, [
                    TEXTS.partialMaps(failedCount),
                ]));
            }
            return;
        }

        const query = searchInput.value.trim().toLocaleLowerCase();
        const filtered = query ? items.filter((map) => matchesQuery(map, query)) : items;

        summary.hidden = false;
        summary.textContent = query
            ? TEXTS.searchResults(filtered.length, items.length)
            : TEXTS.mapsCount(items.length);

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
        } else if (viewToggle.getView() === "compact") {
            results.append(h("div", { class: "catalog-list" }, filtered.map(createMapListItem)));
        } else {
            results.append(h("div", { class: "card-grid" }, filtered.map(createMapCard)));
        }

        if (failedCount > 0) {
            results.append(h("p", { class: "notice catalog-results__notice" }, [
                TEXTS.partialMaps(failedCount),
            ]));
        }
    }

    function load(): void {
        status = "loading";
        loadError = null;
        renderResults();

        loadMapsCollection()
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
