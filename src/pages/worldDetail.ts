import { fetchWorld, worldPreviewUrl, worldZipUrl } from "../api/client";
import { ApiError } from "../api/errors";
import type { WorldMeta } from "../api/types";
import { createMetaRow } from "../components/cards";
import { createPreviewImage } from "../components/preview";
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
            h("a", { href: "/community/worlds", "aria-label": TEXTS.backToWorlds }, ["←"]),
        ]),
        h("h1", {}, [world.name || world.slug]),
        h("p", { class: "lead" }, [world.description || "—"]),
        createPreviewImage(worldPreviewUrl(world.slug), "detail-preview"),
        h("dl", { class: "meta-list" }, [
            createMetaRow(FIELD_LABELS.minecraftVersion, world.minecraft_version || "—"),
            createMetaRow(FIELD_LABELS.releaseDate, world.release_date || "—"),
            createMetaRow(FIELD_LABELS.sha256, world.zip_sha256 || "—"),
        ]),
        downloadBlock,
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
