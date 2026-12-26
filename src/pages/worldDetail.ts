import { fetchWorld, worldPreviewUrl, worldZipUrl } from "../api/client";
import { ApiError } from "../api/errors";
import type { WorldMeta } from "../api/types";
import { createDetailCover, createMetaRow } from "../components/cards";
import { clear, h } from "../components/dom";
import { createErrorState, createLoadingState } from "../components/states";
import { FIELD_LABELS, TEXTS } from "../content/texts";
import { createNotFoundContent } from "./notFound";
import type { PageHandle } from "./types";

function renderWorldDetails(world: WorldMeta): HTMLElement {
    const hasArchive = typeof world.zip_sha256 === "string" && world.zip_sha256.length > 0;

    const downloadBlock = h("div", { class: "download-block" });
    if (hasArchive) {
        downloadBlock.append(h("a", {
            class: "button",
            href: worldZipUrl(world.slug),
        }, [TEXTS.worldDownload]));
    } else {
        downloadBlock.append(
            h("button", { class: "button", type: "button", disabled: true }, [TEXTS.worldDownload]),
            h("p", { class: "notice" }, [TEXTS.archiveUnavailable]),
        );
    }

    return h("div", { class: "container page page--detail" }, [
        h("p", { class: "back-link" }, [
            h("a", { href: "/community/worlds" }, [
                h("span", { class: "back-link__arrow", "aria-hidden": "true" }, ["←"]),
                TEXTS.backToWorlds,
            ]),
        ]),
        h("header", { class: "detail-header" }, [
            h("p", { class: "detail-header__eyebrow" }, [TEXTS.worldEyebrow]),
            h("h1", {}, [world.name || world.slug]),
            h("p", { class: "lead detail-lead" }, [world.description || "—"]),
        ]),
        h("div", { class: "detail-layout" }, [
            h("div", { class: "detail-main" }, [
                createDetailCover(world.slug, "W", worldPreviewUrl(world.slug)),
                h("section", { class: "detail-section" }, [
                    h("h2", { class: "detail-section__title" }, [TEXTS.detailsTitle]),
                    h("dl", { class: "meta-list" }, [
                        createMetaRow(FIELD_LABELS.minecraftVersion, world.minecraft_version || "—"),
                        createMetaRow(FIELD_LABELS.releaseDate, world.release_date || "—"),
                        createMetaRow(
                            FIELD_LABELS.sha256,
                            world.zip_sha256 || "—",
                            "meta-row--wide meta-row--mono",
                        ),
                    ]),
                ]),
            ]),
            h("aside", { class: "detail-sidebar" }, [
                h("div", { class: "download-card" }, [
                    h("h2", { class: "download-card__title" }, [TEXTS.archiveTitle]),
                    downloadBlock,
                ]),
            ]),
        ]),
    ]);
}

export function createWorldDetailPage(slug: string): PageHandle {
    let active = true;
    const root = h("div");

    function load(): void {
        clear(root);
        root.append(h("div", { class: "container page" }, [createLoadingState()]));

        fetchWorld(slug)
            .then((world) => {
                if (!active) return;
                clear(root);
                root.append(renderWorldDetails(world));
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(root);
                if (error instanceof ApiError && error.isNotFound) {
                    root.append(createNotFoundContent({
                        title: TEXTS.worldNotFoundTitle,
                        message: TEXTS.worldNotFoundText,
                        links: [
                            { label: TEXTS.goWorlds, href: "/community/worlds" },
                            { label: TEXTS.goHome, href: "/" },
                        ],
                    }));
                    return;
                }
                root.append(h("div", { class: "container page" }, [
                    createErrorState(error, load),
                ]));
            });
    }

    load();

    return {
        element: root,
        destroy: () => {
            active = false;
        },
    };
}
