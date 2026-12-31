import { loadScreenshotsCollection } from "../api/collections";
import { screenshotPngUrl } from "../api/client";
import type { ScreenshotMeta } from "../api/types";
import { createCatalogSearch, createCatalogSkeleton } from "../components/catalog";
import { clear, h } from "../components/dom";
import { createEmptyState, createErrorState } from "../components/states";
import { TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

function matchesQuery(screenshot: ScreenshotMeta, query: string): boolean {
    const haystack = [
        screenshot.slug,
        screenshot.name,
        ...(Array.isArray(screenshot.tags) ? screenshot.tags : []),
    ]
        .join(" ")
        .toLocaleLowerCase();

    return haystack.includes(query);
}

function sortScreenshots(items: ScreenshotMeta[]): ScreenshotMeta[] {
    return [...items].sort((a, b) => {
        const byName = (a.name || a.slug).localeCompare(b.name || b.slug);
        if (byName !== 0) return byName;
        return a.slug.localeCompare(b.slug);
    });
}

function createScreenshotCard(screenshot: ScreenshotMeta): HTMLElement {
    const name = screenshot.name || screenshot.slug;
    const imageUrl = screenshotPngUrl(screenshot.slug);
    const tags = Array.isArray(screenshot.tags) ? screenshot.tags : [];

    const fallback = h("span", { class: "screenshot-card__fallback", "aria-hidden": "true" }, ["S"]);
    const image = h("img", {
        class: "screenshot-card__image",
        src: imageUrl,
        alt: name,
        loading: "lazy",
        decoding: "async",
    });
    image.addEventListener("error", () => {
        image.remove();
    });

    return h("article", { class: "screenshot-card" }, [
        h("a", {
            class: "screenshot-card__media",
            href: imageUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": `${name} — ${TEXTS.screenshotOpen}`,
        }, [fallback, image]),
        h("div", { class: "screenshot-card__body" }, [
            h("h2", { class: "screenshot-card__title" }, [name]),
            ...(tags.length > 0
                ? [h("div", { class: "screenshot-card__tags" }, tags.map((tag) =>
                    h("span", { class: "tag" }, [tag]),
                ))]
                : []),
        ]),
    ]);
}

export function createScreenshotsPage(): PageHandle {
    let active = true;
    let items: ScreenshotMeta[] = [];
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
        id: "screenshots-search",
        label: TEXTS.screenshotSearchLabel,
        placeholder: TEXTS.screenshotSearchPlaceholder,
        onInput: () => renderResults(),
    });
    const searchInput = search.input;

    const element = h("div", { class: "container page page--catalog" }, [
        h("header", { class: "catalog-header" }, [
            h("p", { class: "catalog-header__eyebrow" }, [TEXTS.catalogEyebrow]),
            h("h1", {}, [TEXTS.catalogScreenshotsTitle]),
            h("p", { class: "lead catalog-header__lead" }, [TEXTS.screenshotsLead]),
        ]),
        h("div", { class: "catalog-toolbar" }, [search.element]),
        summary,
        results,
    ]);

    function renderResults(): void {
        clear(results);
        if (status === "loading") {
            summary.hidden = true;
            results.append(createCatalogSkeleton("grid"));
            return;
        }
        if (status === "error") {
            summary.hidden = true;
            results.append(createErrorState(loadError, load));
            return;
        }

        if (items.length === 0) {
            summary.hidden = true;
            results.append(createEmptyState(TEXTS.emptyScreenshots));
            if (failedCount > 0) {
                results.append(h("p", { class: "notice catalog-results__notice" }, [
                    TEXTS.partialScreenshots(failedCount),
                ]));
            }
            return;
        }

        const query = searchInput.value.trim().toLocaleLowerCase();
        const filtered = query ? items.filter((item) => matchesQuery(item, query)) : items;

        summary.hidden = false;
        summary.textContent = query
            ? TEXTS.searchResults(filtered.length, items.length)
            : TEXTS.screenshotsCount(items.length);

        if (filtered.length === 0) {
            results.append(createEmptyState(TEXTS.emptySearch));
        } else {
            results.append(h("div", { class: "screenshot-grid" },
                filtered.map(createScreenshotCard),
            ));
        }

        if (failedCount > 0) {
            results.append(h("p", { class: "notice catalog-results__notice" }, [
                TEXTS.partialScreenshots(failedCount),
            ]));
        }
    }

    function load(): void {
        status = "loading";
        loadError = null;
        renderResults();

        loadScreenshotsCollection()
            .then(({ items: loaded, failed }) => {
                if (!active) return;
                items = sortScreenshots(loaded);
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
