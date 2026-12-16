import { fetchServersList, fetchServersStatuses } from "../api/client";
import type { ServersStatusResponse } from "../api/types";
import { createStatusBadge } from "../components/cards";
import { clear, h } from "../components/dom";
import {
    createEmptyState,
    createErrorState,
    createLoadingState,
} from "../components/states";
import { TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

export function createServersPage(): PageHandle {
    let active = true;
    let slugs: string[] = [];

    const refreshButton = h("button", {
        class: "button button--secondary",
        type: "button",
    }, [TEXTS.refresh]);

    const content = h("div", { class: "servers-content" });

    const element = h("div", { class: "container page" }, [
        h("div", { class: "page__header" }, [
            h("h1", {}, [TEXTS.serversTitle]),
            refreshButton,
        ]),
        h("p", { class: "lead" }, [TEXTS.serversNote]),
        content,
    ]);

    function renderServers(statuses: ServersStatusResponse): void {
        clear(content);
        if (slugs.length === 0) {
            content.append(createEmptyState(TEXTS.emptyServers));
            return;
        }

        content.append(h("ul", { class: "server-list server-list--full" }, slugs.map((slug) =>
            h("li", { class: "server-list__item" }, [
                h("span", { class: "server-list__name" }, [slug]),
                createStatusBadge(statuses[slug]?.status),
            ]),
        )));
    }

    async function loadStatuses(): Promise<void> {
        refreshButton.disabled = true;
        clear(content);
        content.append(createLoadingState());

        try {
            const statuses = await fetchServersStatuses();
            if (!active) return;
            renderServers(statuses);
        } catch (error) {
            if (!active) return;
            clear(content);
            content.append(createErrorState(error, () => {
                void loadStatuses();
            }));
        } finally {
            if (active) refreshButton.disabled = false;
        }
    }

    async function loadAll(): Promise<void> {
        refreshButton.disabled = true;
        clear(content);
        content.append(createLoadingState());

        try {
            const [list, statuses] = await Promise.all([
                fetchServersList(),
                fetchServersStatuses(),
            ]);
            if (!active) return;
            slugs = list;
            renderServers(statuses);
        } catch (error) {
            if (!active) return;
            clear(content);
            content.append(createErrorState(error, () => {
                void loadAll();
            }));
        } finally {
            if (active) refreshButton.disabled = false;
        }
    }

    refreshButton.addEventListener("click", () => {
        void loadStatuses();
    });

    void loadAll();

    return {
        element,
        destroy: () => {
            active = false;
        },
    };
}
