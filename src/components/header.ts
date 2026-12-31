import { getLanguage, setLanguage, type Language } from "../content/i18n";
import { HEADER_TEXTS, NAV_ITEMS } from "../content/texts";
import type { Route } from "../router/router";
import { h } from "./dom";

const LANGUAGE_OPTIONS: Array<{ code: Language; label: string }> = [
    { code: "en", label: "English" },
    { code: "ru", label: "Русский" },
    { code: "ja", label: "日本語" },
];

type NavItemShape =
    | { label: string; href: string; route: string }
    | { label: string; group?: string; href?: string; children: NavItemShape[] };

const openMenus = new Set<HTMLElement>();

function closeMenus(except?: HTMLElement): void {
    for (const menu of openMenus) {
        if (menu === except) continue;
        menu.classList.remove("is-open");
        const trigger = menu.querySelector<HTMLElement>(".nav-menu__toggle, .nav-menu__chevron");
        trigger?.setAttribute("aria-expanded", "false");
        if (document.activeElement instanceof HTMLElement && menu.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        openMenus.delete(menu);
    }
}

function toggleMenu(menu: HTMLElement, trigger: HTMLElement): void {
    const willOpen = !menu.classList.contains("is-open");
    closeMenus(menu);
    menu.classList.toggle("is-open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
        openMenus.add(menu);
    } else {
        openMenus.delete(menu);
    }
}

function createChevron(): HTMLElement {
    return h("span", { class: "language-toggle__chevron", "aria-hidden": "true" });
}

function createNavLink(link: Extract<NavItemShape, { href: string }>): HTMLElement {
    const anchor = h("a", {
        class: "language-menu__item",
        href: link.href,
        "data-route": link.route,
        role: "menuitem",
    }, [link.label]);
    anchor.addEventListener("click", () => {
        anchor.blur();
        closeMenus();
    });
    return anchor;
}

function fillMenuPanel(panel: HTMLElement, items: NavItemShape[]): void {
    for (const item of items) {
        if ("children" in item) {
            panel.append(h("div", { class: "nav-menu__group-label", role: "presentation" }, [item.label]));
            fillMenuPanel(panel, item.children);
            continue;
        }
        panel.append(createNavLink(item));
    }
}

export function createHeader(): HTMLElement {
    const currentLanguage = getLanguage();

    const brand = h("a", { class: "brand", href: "/", "aria-label": HEADER_TEXTS.brandLabel }, [
        h("span", { class: "brand__name" }, ["MGDS"]),
    ]);

    const languageButton = h("button", {
        class: "language-toggle",
        type: "button",
        "aria-label": HEADER_TEXTS.languageButtonLabel,
        "aria-haspopup": "true",
    }, [
        h("span", { class: "language-toggle__code" }, [currentLanguage.toUpperCase()]),
        createChevron(),
    ]);

    const languageMenu = h("div", { class: "language-menu" }, [
        languageButton,
        h("div", { class: "language-menu__dropdown" }, [
            h("div", { class: "language-menu__panel", role: "menu" }, LANGUAGE_OPTIONS.map((option) =>
                h("button", {
                    class: `language-menu__item${option.code === currentLanguage ? " language-menu__item--active" : ""}`,
                    type: "button",
                    role: "menuitemradio",
                    "aria-checked": String(option.code === currentLanguage),
                    "data-language": option.code,
                    lang: option.code,
                }, [option.label]),
            )),
        ]),
    ]);

    for (const item of languageMenu.querySelectorAll<HTMLButtonElement>(".language-menu__item")) {
        const option = LANGUAGE_OPTIONS.find((candidate) => candidate.code === item.dataset.language);
        if (!option || option.code === currentLanguage) continue;
        item.addEventListener("click", () => {
            setLanguage(option.code);
            window.location.reload();
        });
    }

    const nav = h("nav", { class: "site-nav", "aria-label": HEADER_TEXTS.navLabel });

    for (const item of NAV_ITEMS as NavItemShape[]) {
        if (!("children" in item)) {
            const link = h("a", { href: item.href, "data-route": item.route }, [item.label]);
            nav.appendChild(link);
            continue;
        }

        const menu = h("div", {
            class: "language-menu nav-menu",
            "data-nav-group": item.group,
        });
        const panel = h("div", { class: "language-menu__panel", role: "menu" }, []);
        fillMenuPanel(panel, item.children);
        const dropdown = h("div", { class: "language-menu__dropdown" }, [panel]);

        if ("href" in item && item.href) {
            const main = h("a", {
                class: "nav-menu__main",
                href: item.href,
            }, [item.label]);
            main.addEventListener("click", () => {
                closeMenus();
            });
            const chevron = h("button", {
                class: "nav-menu__chevron",
                type: "button",
                "aria-label": item.label,
                "aria-haspopup": "true",
                "aria-expanded": "false",
            }, [createChevron()]);
            chevron.addEventListener("click", (event) => {
                event.stopPropagation();
                toggleMenu(menu, chevron);
            });
            menu.append(
                h("div", { class: "nav-menu__control" }, [main, chevron]),
                dropdown,
            );
        } else {
            const toggle = h("button", {
                class: "language-toggle nav-menu__toggle",
                type: "button",
                "aria-haspopup": "true",
                "aria-expanded": "false",
            }, [
                h("span", {}, [item.label]),
                createChevron(),
            ]);
            toggle.addEventListener("click", (event) => {
                event.stopPropagation();
                toggleMenu(menu, toggle);
            });
            menu.append(toggle, dropdown);
        }

        nav.appendChild(menu);
    }

    document.addEventListener("click", (event) => {
        const target = event.target;
        if (target instanceof Node && !nav.contains(target)) {
            closeMenus();
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenus();
        }
    });

    return h("header", { class: "site-header" }, [
        h("div", { class: "container site-header__inner" }, [
            brand,
            nav,
            languageMenu,
        ]),
    ]);
}

export function updateHeaderActive(header: HTMLElement, route: Route): void {
    let activeRoute: string = route.name;
    if (route.name === "map") activeRoute = "maps";
    if (route.name === "world") activeRoute = "worlds";
    if (route.name === "instruction") activeRoute = "instructions";
    if (route.name === "productHuggingFace") activeRoute = "product-hugging-face";
    if (route.name === "productGithub") activeRoute = "product-github";

    const links = header.querySelectorAll<HTMLAnchorElement>(".site-nav a[data-route]");
    for (const link of links) {
        if (link.dataset.route === activeRoute) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    }

    const groups = header.querySelectorAll<HTMLElement>(".nav-menu[data-nav-group]");
    for (const group of groups) {
        const key = group.dataset.navGroup;
        const isActive = key === "community"
            ? activeRoute === "maps" ||
                activeRoute === "worlds" ||
                activeRoute === "screenshots" ||
                activeRoute === "instructions" ||
                activeRoute === "servers"
            : key === "products"
                ? activeRoute.startsWith("product-")
                : false;

        const main = group.querySelector<HTMLElement>(".nav-menu__main, .nav-menu__toggle");
        if (main) {
            if (isActive) {
                main.setAttribute("aria-current", "page");
            } else {
                main.removeAttribute("aria-current");
            }
        }
    }
}
