import { h } from "../components/dom";
import { createPointLogo } from "../components/pointLogo";
import { HOME_TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

function createHomeCard(
    index: string,
    href: string,
    title: string,
    description: string,
    action: string,
): HTMLElement {
    return h("a", { class: "home-card", href }, [
        h("span", { class: "home-card__index" }, [index]),
        h("h3", { class: "home-card__title" }, [title]),
        h("p", { class: "home-card__text" }, [description]),
        h("span", { class: "home-card__action" }, [action]),
    ]);
}

export function createHomePage(): PageHandle {
    const pointLogo = createPointLogo();

    const element = h("div", { class: "page page--home" }, [
        h("h1", { class: "visually-hidden" }, ["MGDS"]),
        h("section", { class: "container home-hero" }, [
            h("p", { class: "home-eyebrow" }, [HOME_TEXTS.eyebrow]),
            h("h2", { class: "home-title" }, [HOME_TEXTS.title]),
            h("p", { class: "home-intro__description" }, [HOME_TEXTS.description]),
            h("div", { class: "home-actions" }, [
                h("a", { class: "button", href: "#/maps" }, [HOME_TEXTS.mapsAction]),
                h("a", { class: "button button--secondary", href: "#/worlds" }, [HOME_TEXTS.worldsAction]),
            ]),
        ]),
        h("section", { class: "container home-visual" }, [pointLogo.element]),
        h("section", { class: "container home-sections" }, [
            h("h2", { class: "home-section-title" }, [HOME_TEXTS.sections]),
            h("div", { class: "home-cards" }, [
                createHomeCard(
                    "01",
                    "#/maps",
                    HOME_TEXTS.mapsLabel,
                    HOME_TEXTS.mapsDescription,
                    HOME_TEXTS.mapsAction,
                ),
                createHomeCard(
                    "02",
                    "#/worlds",
                    HOME_TEXTS.worldsLabel,
                    HOME_TEXTS.worldsDescription,
                    HOME_TEXTS.worldsAction,
                ),
                createHomeCard(
                    "03",
                    "#/servers",
                    HOME_TEXTS.serversLabel,
                    HOME_TEXTS.serversDescription,
                    HOME_TEXTS.serversAction,
                ),
            ]),
        ]),
    ]);

    return {
        element,
        destroy: () => {
            pointLogo.destroy();
        },
    };
}
