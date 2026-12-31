import "@fontsource-variable/inter";
import "./styles.css";
import { getLanguage } from "./content/i18n";
import { DOCUMENT_TEXTS } from "./content/texts";
import { createFooter } from "./components/footer";
import { createHeader, updateHeaderActive } from "./components/header";
import { parsePath, type Route } from "./router/router";
import { createGithubPage } from "./pages/github";
import { createHomePage } from "./pages/home";
import { createHuggingFacePage } from "./pages/huggingFace";
import { createInstructionDetailPage } from "./pages/instructionDetail";
import { createInstructionsPage } from "./pages/instructions";
import { createMapDetailPage } from "./pages/mapDetail";
import { createMapsPage } from "./pages/maps";
import { createNotFoundPage } from "./pages/notFound";
import { createScreenshotsPage } from "./pages/screenshots";
import { createServersPage } from "./pages/servers";
import { createWorldDetailPage } from "./pages/worldDetail";
import { createWorldsPage } from "./pages/worlds";
import type { PageHandle } from "./pages/types";

document.documentElement.lang = getLanguage();
const metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]');
if (metaDescription) metaDescription.content = DOCUMENT_TEXTS.description;

const app = document.getElementById("app");
if (!app) {
    throw new Error("App root element not found");
}

const header = createHeader();
const main = document.createElement("main");
main.id = "main-content";
main.className = "site-main";
main.tabIndex = -1;
const footer = createFooter();

app.append(header, main, footer);

const skipLink = document.getElementById("skip-link");
if (skipLink) skipLink.textContent = DOCUMENT_TEXTS.skipToContent;
skipLink?.addEventListener("click", () => {
    main.focus();
});

let currentPage: PageHandle | null = null;

function resolvePage(route: Route): PageHandle {
    switch (route.name) {
        case "home":
            return createHomePage();
        case "maps":
            return createMapsPage();
        case "map":
            return createMapDetailPage(route.slug);
        case "worlds":
            return createWorldsPage();
        case "world":
            return createWorldDetailPage(route.slug);
        case "screenshots":
            return createScreenshotsPage();
        case "instructions":
            return createInstructionsPage();
        case "instruction":
            return createInstructionDetailPage(route.slug);
        case "servers":
            return createServersPage();
        case "productHuggingFace":
            return createHuggingFacePage();
        case "productGithub":
            return createGithubPage();
        case "notFound":
            return createNotFoundPage();
    }
}

function renderRoute(): void {
    const route = parsePath(window.location.pathname);
    updateHeaderActive(header, route);

    if (currentPage?.destroy) {
        currentPage.destroy();
    }

    const page = resolvePage(route);
    currentPage = page;
    main.replaceChildren(page.element);
    window.scrollTo(0, 0);
}

function isAppHref(pathname: string): boolean {
    return !pathname.startsWith("/api/");
}

function handleDocumentClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>("a[href]");
    if (!anchor) return;
    if (anchor.target && anchor.target !== "_self") return;
    if (anchor.hasAttribute("download")) return;

    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (!isAppHref(url.pathname)) return;

    event.preventDefault();
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next === current) return;
    window.history.pushState(null, "", next);
    renderRoute();
}

function normalizeLegacyHash(): void {
    if (!window.location.hash.startsWith("#/")) return;
    const legacyPath = window.location.hash.slice(1);
    window.history.replaceState(null, "", legacyPath);
}

normalizeLegacyHash();
window.addEventListener("popstate", renderRoute);
document.addEventListener("click", handleDocumentClick);
renderRoute();
