import { mapPreviewUrl, worldPreviewUrl } from "../api/client";
import { createPreviewImage } from "./preview";
import { FIELD_LABELS } from "../content/texts";
import type { MapMeta, WorldMeta } from "../api/types";
import { mapHref, worldHref } from "../router/router";
import { h } from "./dom";
import { serverStatusLabel } from "../content/texts";

function cover(slug: string, mark: string, url: string): HTMLElement {
    let hash = 0;
    for (const char of slug) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
    return h("div", {
        class: `card__cover card__cover--${(hash >>> 0) % 4}`,
        "aria-hidden": "true",
    }, [
        h("span", { class: "card__cover-mark" }, [mark]),
        createPreviewImage(url, "card__cover-image"),
    ]);
}

export function createMetaRow(label: string, value: string): HTMLElement {
    return h("div", { class: "meta-row" }, [
        h("dt", { class: "meta-row__label" }, [label]),
        h("dd", { class: "meta-row__value" }, [value]),
    ]);
}

export function createMapCard(map: MapMeta): HTMLElement {
    const authors = Array.isArray(map.authors) && map.authors.length > 0
        ? map.authors.join(", ")
        : "—";

    return h("article", { class: "card" }, [
        cover(map.slug, "M", mapPreviewUrl(map.slug)),
        h("h2", { class: "card__title" }, [
            h("a", { href: mapHref(map.slug) }, [map.name || map.slug]),
        ]),
        h("dl", { class: "meta-list meta-list--compact" }, [
            createMetaRow(FIELD_LABELS.authors, authors),
            createMetaRow(FIELD_LABELS.minecraftVersion, map.minecraft_version || "—"),
            createMetaRow(FIELD_LABELS.releaseDate, map.release_date || "—"),
        ]),
        h("p", { class: "card__description" }, [map.description || "—"]),
    ]);
}

function createCompactItem(href: string, name: string, description: string): HTMLElement {
    const descriptionText = description || "—";
    return h("a", { class: "catalog-item", href }, [
        h("span", { class: "catalog-item__name", title: name }, [name]),
        h("span", { class: "catalog-item__desc", title: descriptionText }, [descriptionText]),
    ]);
}

export function createMapListItem(map: MapMeta): HTMLElement {
    return createCompactItem(
        mapHref(map.slug),
        map.name || map.slug,
        map.description,
    );
}

export function createWorldListItem(world: WorldMeta): HTMLElement {
    return createCompactItem(
        worldHref(world.slug),
        world.name || world.slug,
        world.description,
    );
}

export function createWorldCard(world: WorldMeta): HTMLElement {
    return h("article", { class: "card" }, [
        cover(world.slug, "W", worldPreviewUrl(world.slug)),
        h("h2", { class: "card__title" }, [
            h("a", { href: worldHref(world.slug) }, [world.name || world.slug]),
        ]),
        h("dl", { class: "meta-list meta-list--compact" }, [
            createMetaRow(FIELD_LABELS.minecraftVersion, world.minecraft_version || "—"),
            createMetaRow(FIELD_LABELS.releaseDate, world.release_date || "—"),
        ]),
        h("p", { class: "card__description" }, [world.description || "—"]),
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
