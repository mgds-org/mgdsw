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

    const exploreButton = h("button", { class: "home-explore", type: "button" }, [
        HOME_TEXTS.exploreAction,
        h("span", { "aria-hidden": "true" }, ["↓"]),
    ]);
    const sections = h("section", { class: "container home-sections" }, [
        h("h2", { class: "home-section-title" }, [HOME_TEXTS.sections]),
        h("div", { class: "home-groups" }, [
            createHomeGroup(HOME_TEXTS.communityGroup, [
                { href: "/community/maps", label: HOME_TEXTS.mapsLabel },
                { href: "/community/worlds", label: HOME_TEXTS.worldsLabel },
                { href: "/community/screenshots", label: HOME_TEXTS.screenshotsLabel },
                { href: "/community/instructions", label: HOME_TEXTS.instructionsLabel },
                { href: "/servers", label: HOME_TEXTS.serversLabel },
            ]),
            createHomeGroup(HOME_TEXTS.productsGroup, [
                { href: "/product/hugging-face", label: HOME_TEXTS.huggingFaceLabel },
                { href: "/product/github", label: HOME_TEXTS.githubLabel },
            ]),
        ]),
    ]);
    exploreButton.addEventListener("click", () => {
        const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
        const top = window.scrollY + sections.getBoundingClientRect().top - headerHeight - 16;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top, behavior: reduceMotion ? "instant" : "smooth" });
    });

    const element = h("div", { class: "page page--home" }, [
        h("h1", { class: "visually-hidden" }, ["MGDS"]),
        h("section", { class: "container home-hero" }, [
            h("p", { class: "home-eyebrow" }, [HOME_TEXTS.eyebrow]),
            h("h2", { class: "home-title" }, [HOME_TEXTS.title]),
            h("p", { class: "home-intro__description" }, [HOME_TEXTS.description]),
            h("div", { class: "home-actions" }, [
                exploreButton,
            ]),
        ]),
        h("section", { class: "container home-visual" }, [pointLogo.element]),
        sections,
    ]);

    return {
        element,
        destroy: () => {
            pointLogo.destroy();
        },
    };
}
