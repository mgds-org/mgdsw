import { loadMapsCollection } from "../api/collections";
import type { MapMeta } from "../api/types";
import { createMapCard, createMapListItem } from "../components/cards";
import { createCatalogViewToggle } from "../components/catalog";
import { clear, h } from "../components/dom";
import {
    createEmptyState,
    createErrorState,
    createLoadingState,
} from "../components/states";
import { TEXTS } from "../content/texts";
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

    const searchInput = h("input", {
        id: "maps-search",
        class: "search-input",
        type: "search",
        placeholder: TEXTS.mapSearchPlaceholder,
        autocomplete: "off",
        spellcheck: "false",
    });

    const results = h("div", { class: "catalog-results" });
    const viewToggle = createCatalogViewToggle(() => renderResults());

    const element = h("div", { class: "container page" }, [
        h("h1", {}, [TEXTS.catalogMapsTitle]),
        h("div", { class: "catalog-toolbar" }, [
            viewToggle.element,
            h("div", { class: "search-field" }, [
                h("label", { class: "search-field__label", for: "maps-search" }, [TEXTS.mapSearchLabel]),
                searchInput,
            ]),
        ]),
        results,
    ]);

    function renderResults(): void {
        clear(results);
        const query = searchInput.value.trim().toLocaleLowerCase();

        if (items.length === 0) {
            results.append(createEmptyState(TEXTS.emptyMaps));
            return;
        }

        const filtered = query ? items.filter((map) => matchesQuery(map, query)) : items;

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
            return;
        }

        if (viewToggle.getView() === "compact") {
            results.append(h("div", { class: "catalog-list" }, filtered.map(createMapListItem)));
        } else {
            results.append(h("div", { class: "card-grid" }, filtered.map(createMapCard)));
        }
    }

    function load(): void {
        clear(results);
        results.append(createLoadingState());

        loadMapsCollection()
            .then(({ items: loaded, failed }) => {
                if (!active) return;
                items = loaded;
                renderResults();
                if (failed > 0) {
                    results.append(h("p", { class: "notice" }, [TEXTS.partialMaps(failed)]));
                }
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(results);
                results.append(createErrorState(error, load));
            });
    }

    searchInput.addEventListener("input", () => {
        renderResults();
    });

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
        }
    });

    load();

    return {
        element,
        destroy: () => {
            active = false;
        },
    };
}
