import { h } from "../components/dom";
import { createPointLogo } from "../components/pointLogo";
import { HOME_TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

function createHomeListItem(href: string, title: string): HTMLElement {
    return h("a", { class: "catalog-item", href }, [
        h("span", { class: "catalog-item__name" }, [title]),
    ]);
}

function createHomeGroup(title: string, links: Array<{ href: string; label: string }>): HTMLElement {
    return h("section", { class: "home-group" }, [
        h("h3", { class: "home-group__title" }, [title]),
        h("div", { class: "catalog-list" }, links.map((link) =>
            createHomeListItem(link.href, link.label),
        )),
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
                h("a", { class: "button", href: "/community/maps" }, [HOME_TEXTS.mapsAction]),
                h("a", { class: "button button--secondary", href: "/community/worlds" }, [HOME_TEXTS.worldsAction]),
            ]),
        ]),
        h("section", { class: "container home-visual" }, [pointLogo.element]),
        h("section", { class: "container home-sections" }, [
            h("h2", { class: "home-section-title" }, [HOME_TEXTS.sections]),
            h("div", { class: "home-groups" }, [
                createHomeGroup(HOME_TEXTS.communityGroup, [
                    { href: "/community/maps", label: HOME_TEXTS.mapsLabel },
                    { href: "/community/worlds", label: HOME_TEXTS.worldsLabel },
                    { href: "/servers", label: HOME_TEXTS.serversLabel },
                ]),
                createHomeGroup(HOME_TEXTS.productsGroup, [
                    { href: "/product/hugging-face", label: HOME_TEXTS.huggingFaceLabel },
                    { href: "/product/github", label: HOME_TEXTS.githubLabel },
                ]),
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
