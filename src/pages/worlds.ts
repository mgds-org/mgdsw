import { loadWorldsCollection } from "../api/collections";
import type { WorldMeta } from "../api/types";
import { createWorldCard, createWorldListItem } from "../components/cards";
import { createCatalogViewToggle } from "../components/catalog";
import { clear, h } from "../components/dom";
import {
    createEmptyState,
    createErrorState,
    createLoadingState,
} from "../components/states";
import { TEXTS } from "../content/texts";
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

    const searchInput = h("input", {
        id: "worlds-search",
        class: "search-input",
        type: "search",
        placeholder: TEXTS.worldSearchPlaceholder,
        autocomplete: "off",
        spellcheck: "false",
    });

    const results = h("div", { class: "catalog-results" });
    const viewToggle = createCatalogViewToggle(() => renderResults());

    const element = h("div", { class: "container page" }, [
        h("h1", {}, [TEXTS.catalogWorldsTitle]),
        h("div", { class: "catalog-toolbar" }, [
            viewToggle.element,
            h("div", { class: "search-field" }, [
                h("label", { class: "search-field__label", for: "worlds-search" }, [TEXTS.worldSearchLabel]),
                searchInput,
            ]),
        ]),
        results,
    ]);

    function renderResults(): void {
        clear(results);
        const query = searchInput.value.trim().toLocaleLowerCase();

        if (items.length === 0) {
            results.append(createEmptyState(TEXTS.emptyWorlds));
            return;
        }

        const filtered = query ? items.filter((world) => matchesQuery(world, query)) : items;

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
            return;
        }

        if (viewToggle.getView() === "compact") {
            results.append(h("div", { class: "catalog-list" }, filtered.map(createWorldListItem)));
        } else {
            results.append(h("div", { class: "card-grid" }, filtered.map(createWorldCard)));
        }
    }

    function load(): void {
        clear(results);
        results.append(createLoadingState());

        loadWorldsCollection()
            .then(({ items: loaded, failed }) => {
                if (!active) return;
                items = loaded;
                renderResults();
                if (failed > 0) {
                    results.append(h("p", { class: "notice" }, [TEXTS.partialWorlds(failed)]));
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
