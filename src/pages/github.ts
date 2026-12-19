import { fetchOrgReposCached, groupRepos, type GitHubRepo } from "../api/github";
import { createCodeSample } from "../components/codeSample";
import { clear, externalLink, h } from "../components/dom";
import {
    createEmptyState,
    createErrorState,
    createLoadingState,
} from "../components/states";
import { GITHUB_ORG_URL } from "../config/site";
import { GITHUB_TEXTS } from "../content/texts";
import type { PageHandle } from "./types";

function createRepoCard(repo: GitHubRepo): HTMLElement {
    const children: Node[] = [
        h("span", { class: "product-item__name" }, [repo.name]),
    ];
    if (repo.description) {
        children.push(h("span", { class: "product-item__desc" }, [repo.description]));
    }
    const meta = [repo.language, repo.updatedAt.slice(0, 10)].filter(Boolean).join(" · ");
    if (meta) {
        children.push(h("span", { class: "product-item__meta" }, [meta]));
    }
    return h("a", {
        class: "product-item",
        href: repo.url,
        target: "_blank",
        rel: "noopener noreferrer",
    }, children);
}

function createCoreCard(title: string, description: string, url: string): HTMLElement {
    return h("a", {
        class: "product-item product-item--core",
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
    }, [
        h("span", { class: "product-item__name" }, [title]),
        h("span", { class: "product-item__desc" }, [description]),
        h("span", { class: "product-item__meta" }, [GITHUB_TEXTS.core.action]),
    ]);
}

function renderRepoList(container: HTMLElement, repos: GitHubRepo[], emptyMessage: string): void {
    clear(container);
    if (repos.length === 0) {
        container.append(createEmptyState(emptyMessage));
        return;
    }
    container.append(...repos.map(createRepoCard));
}

export function createGithubPage(): PageHandle {
    let active = true;
    const codeSample = createCodeSample(GITHUB_TEXTS.codeLabel);

    const status = h("div", { class: "product-status" });
    const botsList = h("div", { class: "product-list" });
    const librariesList = h("div", { class: "product-list" });

    const botsColumn = h("section", { class: "product-column" }, [
        h("h2", { class: "product-column__title" }, [GITHUB_TEXTS.botsTitle]),
        h("p", { class: "product-column__lead" }, [GITHUB_TEXTS.botsLead]),
        botsList,
    ]);
    const librariesColumn = h("section", { class: "product-column" }, [
        h("h2", { class: "product-column__title" }, [GITHUB_TEXTS.librariesTitle]),
        h("p", { class: "product-column__lead" }, [GITHUB_TEXTS.librariesLead]),
        librariesList,
    ]);

    function load(): void {
        clear(status);
        clear(botsList);
        clear(librariesList);
        status.append(createLoadingState());

        fetchOrgReposCached()
            .then((repos) => {
                if (!active) return;
                clear(status);
                const groups = groupRepos(repos);
                renderRepoList(botsList, groups.bots, GITHUB_TEXTS.botsEmpty);
                renderRepoList(librariesList, groups.libraries, GITHUB_TEXTS.librariesEmpty);
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(status);
                status.append(createErrorState(error, load));
            });
    }

    const element = h("div", { class: "page page--product" }, [
        h("h1", { class: "visually-hidden" }, [GITHUB_TEXTS.title]),
        h("section", { class: "container product-hero" }, [
            h("p", { class: "home-eyebrow" }, [GITHUB_TEXTS.eyebrow]),
            h("h2", { class: "product-title" }, [GITHUB_TEXTS.title]),
            h("p", { class: "product-lead" }, [GITHUB_TEXTS.description]),
            h("div", { class: "home-actions" }, [
                externalLink(GITHUB_TEXTS.orgAction, GITHUB_ORG_URL, "button button--secondary"),
            ]),
        ]),
        h("section", { class: "container product-visual-wrap" }, [codeSample.element]),
        h("section", { class: "container product-core" }, [
            h("h2", { class: "product-section-title" }, [GITHUB_TEXTS.coreTitle]),
            h("div", { class: "product-core-grid" }, [
                createCoreCard(
                    GITHUB_TEXTS.core.mgdscTitle,
                    GITHUB_TEXTS.core.mgdscDescription,
                    `${GITHUB_ORG_URL}/mgdsc`,
                ),
                createCoreCard(
                    GITHUB_TEXTS.core.mgdswTitle,
                    GITHUB_TEXTS.core.mgdswDescription,
                    `${GITHUB_ORG_URL}/mgdsw`,
                ),
            ]),
        ]),
        h("section", { class: "container product-section" }, [
            status,
            h("div", { class: "product-columns" }, [botsColumn, librariesColumn]),
        ]),
    ]);

    load();

    return {
        element,
        destroy: () => {
            active = false;
            codeSample.destroy();
        },
    };
}
