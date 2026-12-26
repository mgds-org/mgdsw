import { TEXTS } from "../content/texts";
import { h } from "./dom";

export type CatalogView = "compact" | "grid";

export interface CatalogViewToggle {
    element: HTMLElement;
    getView: () => CatalogView;
}

export interface CatalogSearchOptions {
    id: string;
    label: string;
    placeholder: string;
    onInput: () => void;
}

export interface CatalogSearch {
    element: HTMLElement;
    input: HTMLInputElement;
}

export function createCatalogViewToggle(onChange: (view: CatalogView) => void): CatalogViewToggle {
    let view: CatalogView = "compact";

    const compactButton = h("button", {
        class: "view-toggle__button",
        type: "button",
        "aria-pressed": "true",
        title: TEXTS.catalogViewCompact,
    }, [
        h("span", { class: "view-toggle__icon view-toggle__icon--list", "aria-hidden": "true" }),
        TEXTS.catalogViewCompact,
    ]);

    const gridButton = h("button", {
        class: "view-toggle__button",
        type: "button",
        "aria-pressed": "false",
        title: TEXTS.catalogViewGrid,
    }, [
        h("span", { class: "view-toggle__icon view-toggle__icon--grid", "aria-hidden": "true" }),
        TEXTS.catalogViewGrid,
    ]);

    function update(): void {
        compactButton.setAttribute("aria-pressed", String(view === "compact"));
        gridButton.setAttribute("aria-pressed", String(view === "grid"));
        compactButton.classList.toggle("view-toggle__button--active", view === "compact");
        gridButton.classList.toggle("view-toggle__button--active", view === "grid");
    }

    function select(next: CatalogView): void {
        if (view === next) return;
        view = next;
        update();
        onChange(view);
    }

    compactButton.addEventListener("click", () => select("compact"));
    gridButton.addEventListener("click", () => select("grid"));
    update();

    return {
        element: h("div", {
            class: "view-toggle",
            role: "group",
            "aria-label": TEXTS.catalogViewLabel,
        }, [compactButton, gridButton]),
        getView: () => view,
    };
}

export function createCatalogSearch(options: CatalogSearchOptions): CatalogSearch {
    const input = h("input", {
        id: options.id,
        class: "search-input",
        type: "search",
        placeholder: options.placeholder,
        autocomplete: "off",
        spellcheck: "false",
    });

    const clearButton = h("button", {
        class: "search-clear",
        type: "button",
        "aria-label": TEXTS.clearSearch,
        title: TEXTS.clearSearch,
    }, ["×"]);
    clearButton.hidden = true;

    function syncClearButton(): void {
        clearButton.hidden = input.value.length === 0;
    }

    clearButton.addEventListener("click", () => {
        input.value = "";
        syncClearButton();
        options.onInput();
        input.focus();
    });

    input.addEventListener("input", () => {
        syncClearButton();
        options.onInput();
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
        }
    });

    const element = h("div", { class: "search-field" }, [
        h("label", { class: "search-field__label", for: options.id }, [options.label]),
        h("div", { class: "search-control" }, [
            h("span", { class: "search-control__icon", "aria-hidden": "true" }),
            input,
            clearButton,
        ]),
    ]);

    return { element, input };
}

export function createCatalogSkeleton(view: CatalogView): HTMLElement {
    const loadingLabel = h("span", { class: "visually-hidden" }, [TEXTS.loading]);

    if (view === "compact") {
        const rows = Array.from({ length: 4 }, () =>
            h("div", { class: "catalog-skeleton__row" }, [
                h("span", { class: "skeleton catalog-skeleton__thumb" }),
                h("span", { class: "catalog-skeleton__body" }, [
                    h("span", { class: "skeleton catalog-skeleton__line catalog-skeleton__line--title" }),
                    h("span", { class: "skeleton catalog-skeleton__line" }),
                ]),
                h("span", { class: "skeleton catalog-skeleton__pill" }),
            ]),
        );

        return h("div", {
            class: "catalog-skeleton catalog-skeleton--list",
            role: "status",
            "aria-label": TEXTS.loading,
        }, [loadingLabel, ...rows]);
    }

    const cards = Array.from({ length: 6 }, () =>
        h("div", { class: "catalog-skeleton__card" }, [
            h("span", { class: "skeleton catalog-skeleton__cover" }),
            h("span", { class: "catalog-skeleton__lines" }, [
                h("span", { class: "skeleton catalog-skeleton__line catalog-skeleton__line--title" }),
                h("span", { class: "skeleton catalog-skeleton__line" }),
                h("span", { class: "skeleton catalog-skeleton__line catalog-skeleton__line--short" }),
                h("span", { class: "skeleton catalog-skeleton__pill catalog-skeleton__pill--small" }),
            ]),
        ]),
    );

    return h("div", {
        class: "catalog-skeleton catalog-skeleton--grid",
        role: "status",
        "aria-label": TEXTS.loading,
    }, [loadingLabel, ...cards]);
}
