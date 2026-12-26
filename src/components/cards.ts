import { mapPreviewUrl, worldPreviewUrl } from "../api/client";
import { createPreviewImage } from "./preview";
import { FIELD_LABELS, serverStatusLabel } from "../content/texts";
import type { MapMeta, WorldMeta } from "../api/types";
import { mapHref, worldHref } from "../router/router";
import { h } from "./dom";

function coverVariant(slug: string): number {
    let hash = 0;
    for (const char of slug) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
    return (hash >>> 0) % 4;
}

export function createCover(slug: string, mark: string, url: string, className = ""): HTMLElement {
    return h("div", {
        class: `cover cover--${coverVariant(slug)}${className ? ` ${className}` : ""}`,
        "aria-hidden": "true",
    }, [
        h("span", { class: "cover__mark" }, [mark]),
        createPreviewImage(url, "cover__image"),
    ]);
}

export function createDetailCover(slug: string, mark: string, url: string): HTMLElement {
    return h("figure", { class: "detail-hero" }, [
        createCover(slug, mark, url, "detail-hero__cover"),
    ]);
}

export function createMetaRow(label: string, value: string, className = ""): HTMLElement {
    return h("div", { class: `meta-row${className ? ` ${className}` : ""}` }, [
        h("dt", { class: "meta-row__label" }, [label]),
        h("dd", { class: "meta-row__value" }, [value]),
    ]);
}

function createTag(label: string, value: string): HTMLElement {
    return h("span", { class: "tag" }, [
        h("span", { class: "visually-hidden" }, [`${label}: `]),
        value,
    ]);
}

interface MetaItem {
    label: string;
    value: string;
}

function createCardMeta(items: MetaItem[]): HTMLElement {
    return h("dl", { class: "card__meta" }, items.map((item) =>
        h("div", { class: "card__meta-item" }, [
            h("dt", { class: "visually-hidden" }, [item.label]),
            h("dd", { class: "tag" }, [item.value]),
        ]),
    ));
}

export function createMapCard(map: MapMeta): HTMLElement {
    const authors = Array.isArray(map.authors) && map.authors.length > 0
        ? map.authors.join(", ")
        : "—";

    return h("article", { class: "card" }, [
        createCover(map.slug, "M", mapPreviewUrl(map.slug), "card__cover"),
        h("div", { class: "card__body" }, [
            h("h2", { class: "card__title" }, [
                h("a", { href: mapHref(map.slug) }, [map.name || map.slug]),
            ]),
            h("p", { class: "card__byline" }, [
                h("span", { class: "card__byline-label" }, [FIELD_LABELS.authors]),
                h("span", { class: "card__byline-value", title: authors }, [authors]),
            ]),
            h("p", { class: "card__description" }, [map.description || "—"]),
            createCardMeta([
                { label: FIELD_LABELS.minecraftVersion, value: map.minecraft_version || "—" },
                { label: FIELD_LABELS.releaseDate, value: map.release_date || "—" },
            ]),
        ]),
    ]);
}

interface EntryOptions {
    href: string;
    name: string;
    description: string;
    slug: string;
    mark: string;
    coverUrl: string;
    meta: MetaItem[];
    index: number;
}

function createCatalogEntry(options: EntryOptions): HTMLElement {
    const descriptionText = options.description || "—";
    return h("a", { class: "catalog-entry", href: options.href }, [
        h("span", { class: "catalog-entry__index", "aria-hidden": "true" }, [
            String(options.index + 1).padStart(2, "0"),
        ]),
        createCover(options.slug, options.mark, options.coverUrl, "catalog-entry__thumb"),
        h("span", { class: "catalog-entry__body" }, [
            h("span", { class: "catalog-entry__name", title: options.name }, [options.name]),
            h("span", { class: "catalog-entry__desc", title: descriptionText }, [descriptionText]),
        ]),
        h("span", { class: "catalog-entry__meta" }, options.meta.map((item) =>
            createTag(item.label, item.value),
        )),
        h("span", { class: "catalog-entry__arrow", "aria-hidden": "true" }, ["→"]),
    ]);
}

export function createMapListItem(map: MapMeta, index = 0): HTMLElement {
    return createCatalogEntry({
        href: mapHref(map.slug),
        name: map.name || map.slug,
        description: map.description,
        slug: map.slug,
        mark: "M",
        coverUrl: mapPreviewUrl(map.slug),
        index,
        meta: [
            { label: FIELD_LABELS.minecraftVersion, value: map.minecraft_version || "—" },
            { label: FIELD_LABELS.releaseDate, value: map.release_date || "—" },
        ],
    });
}

export function createWorldListItem(world: WorldMeta, index = 0): HTMLElement {
    return createCatalogEntry({
        href: worldHref(world.slug),
        name: world.name || world.slug,
        description: world.description,
        slug: world.slug,
        mark: "W",
        coverUrl: worldPreviewUrl(world.slug),
        index,
        meta: [
            { label: FIELD_LABELS.minecraftVersion, value: world.minecraft_version || "—" },
            { label: FIELD_LABELS.releaseDate, value: world.release_date || "—" },
        ],
    });
}

export function createWorldCard(world: WorldMeta): HTMLElement {
    return h("article", { class: "card" }, [
        createCover(world.slug, "W", worldPreviewUrl(world.slug), "card__cover"),
        h("div", { class: "card__body" }, [
            h("h2", { class: "card__title" }, [
                h("a", { href: worldHref(world.slug) }, [world.name || world.slug]),
            ]),
            h("p", { class: "card__description" }, [world.description || "—"]),
            createCardMeta([
                { label: FIELD_LABELS.minecraftVersion, value: world.minecraft_version || "—" },
                { label: FIELD_LABELS.releaseDate, value: world.release_date || "—" },
            ]),
        ]),
    ]);
}

export function createStatusBadge(status: string | undefined): HTMLElement {
    const key = status ?? "unknown";
    const known = key === "online" || key === "offline" || key === "unknown" || key === "shutdown"
        ? key
        : "unknown";
    return h("span", { class: `status-badge status-badge--${known}` }, [
        serverStatusLabel(key),
    ]);
}
