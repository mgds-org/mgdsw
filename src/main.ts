import "@fontsource-variable/inter";
import "./styles.css";
import { getLanguage } from "./content/i18n";
import { DOCUMENT_TEXTS } from "./content/texts";
import { createFooter } from "./components/footer";
import { createHeader, updateHeaderActive } from "./components/header";
import { parseHash, type Route } from "./router/router";
import { createGithubPage } from "./pages/github";
import { createHomePage } from "./pages/home";
import { createHuggingFacePage } from "./pages/huggingFace";
import { createMapDetailPage } from "./pages/mapDetail";
import { createMapsPage } from "./pages/maps";
import { createNotFoundPage } from "./pages/notFound";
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
    const route = parseHash(window.location.hash);
    updateHeaderActive(header, route);

    if (currentPage?.destroy) {
        currentPage.destroy();
    }

    const page = resolvePage(route);
    currentPage = page;
    main.replaceChildren(page.element);
    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", renderRoute);
renderRoute();
