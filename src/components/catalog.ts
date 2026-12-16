import { TEXTS } from "../content/texts";
import { h } from "./dom";

export type CatalogView = "compact" | "grid";

export interface CatalogViewToggle {
    element: HTMLElement;
    getView: () => CatalogView;
}

export function createCatalogViewToggle(onChange: (view: CatalogView) => void): CatalogViewToggle {
    let view: CatalogView = "compact";

    const compactButton = h("button", {
        class: "view-toggle__button",
        type: "button",
        "aria-pressed": "true",
        title: TEXTS.catalogViewCompact,
    }, [TEXTS.catalogViewCompact]);

    const gridButton = h("button", {
        class: "view-toggle__button",
        type: "button",
        "aria-pressed": "false",
        title: TEXTS.catalogViewGrid,
    }, [TEXTS.catalogViewGrid]);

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
