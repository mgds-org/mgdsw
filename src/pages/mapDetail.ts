import { fetchMap, mapPreviewUrl, mapZipUrl } from "../api/client";
import { ApiError } from "../api/errors";
import type { MapMeta } from "../api/types";
import { createDetailCover, createMetaRow } from "../components/cards";
import { clear, h } from "../components/dom";
import { createErrorState, createLoadingState } from "../components/states";
import { FIELD_LABELS, TEXTS } from "../content/texts";
import { createNotFoundContent } from "./notFound";
import type { PageHandle } from "./types";

function renderMapDetails(map: MapMeta): HTMLElement {
    const authors = Array.isArray(map.authors) && map.authors.length > 0
        ? map.authors.join(", ")
        : "—";

    const hasArchive = typeof map.zip_sha256 === "string" && map.zip_sha256.length > 0;
    const downloadable = !map.preview && hasArchive;

    const downloadBlock = h("div", { class: "download-block" });

    if (downloadable) {
        downloadBlock.append(h("a", {
            class: "button",
            href: mapZipUrl(map.slug),
        }, [TEXTS.mapDownload]));
    } else {
        downloadBlock.append(
            h("button", { class: "button", type: "button", disabled: true }, [TEXTS.mapDownload]),
            h("p", { class: "notice" }, [
                map.preview ? TEXTS.previewUnavailable : TEXTS.archiveUnavailable,
            ]),
        );
    }

    return h("div", { class: "container page page--detail" }, [
        h("p", { class: "back-link" }, [
            h("a", { href: "/community/maps" }, [
                h("span", { class: "back-link__arrow", "aria-hidden": "true" }, ["←"]),
                TEXTS.backToMaps,
            ]),
        ]),
        h("header", { class: "detail-header" }, [
            h("p", { class: "detail-header__eyebrow" }, [TEXTS.mapEyebrow]),
            h("h1", {}, [map.name || map.slug]),
            h("p", { class: "lead detail-lead" }, [map.description || "—"]),
        ]),
        h("div", { class: "detail-layout" }, [
            h("div", { class: "detail-main" }, [
                createDetailCover(map.slug, "M", mapPreviewUrl(map.slug)),
                h("section", { class: "detail-section" }, [
                    h("h2", { class: "detail-section__title" }, [TEXTS.detailsTitle]),
                    h("dl", { class: "meta-list" }, [
                        createMetaRow(FIELD_LABELS.authors, authors, "meta-row--wide"),
                        createMetaRow(FIELD_LABELS.license, map.license || "—"),
                        createMetaRow(FIELD_LABELS.mapVersion, map.map_version || "—"),
                        createMetaRow(FIELD_LABELS.minecraftVersion, map.minecraft_version || "—"),
                        createMetaRow(FIELD_LABELS.releaseDate, map.release_date || "—"),
                        createMetaRow(
                            FIELD_LABELS.sha256,
                            map.zip_sha256 || "—",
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

export function createMapDetailPage(slug: string): PageHandle {
    let active = true;
    const root = h("div");

    function load(): void {
        clear(root);
        root.append(h("div", { class: "container page" }, [createLoadingState()]));

        fetchMap(slug)
            .then((map) => {
                if (!active) return;
                clear(root);
                root.append(renderMapDetails(map));
            })
            .catch((error: unknown) => {
                if (!active) return;
                clear(root);
                if (error instanceof ApiError && error.isNotFound) {
                    root.append(createNotFoundContent({
                        title: TEXTS.mapNotFoundTitle,
                        message: TEXTS.mapNotFoundText,
                        links: [
                            { label: TEXTS.goMaps, href: "/community/maps" },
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
