import { getErrorMessage } from "../api/errors";
import { TEXTS } from "../content/texts";
import { h } from "./dom";

export function createLoadingState(message: string = TEXTS.loading): HTMLElement {
    return h("div", { class: "state state--loading", role: "status", "aria-label": message }, [
        h("span", { class: "state__spinner", "aria-hidden": "true" }),
    ]);
}

export function createEmptyState(message: string): HTMLElement {
    return h("div", { class: "state state--empty" }, [message]);
}

export function createErrorState(error: unknown, onRetry: () => void): HTMLElement {
    const button = h("button", { class: "button button--secondary", type: "button" }, [
        TEXTS.retry,
    ]);
    button.addEventListener("click", onRetry);

    return h("div", { class: "state state--error", role: "alert" }, [
        h("p", { class: "state__message" }, [getErrorMessage(error)]),
        button,
    ]);
}
