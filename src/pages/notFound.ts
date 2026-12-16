import { TEXTS } from "../content/texts";
import { h } from "../components/dom";
import type { PageHandle } from "./types";

export interface NotFoundOptions {
    title: string;
    message: string;
    links?: Array<{ label: string; href: string }>;
}

export function createNotFoundContent(options: NotFoundOptions): HTMLElement {
    const links = options.links ?? [
        { label: TEXTS.goHome, href: "/" },
        { label: TEXTS.goMaps, href: "/community/maps" },
    ];

    return h("div", { class: "container page" }, [
        h("h1", {}, [options.title]),
        h("p", { class: "lead" }, [options.message]),
        h("div", { class: "button-row" }, links.map((link) =>
            h("a", { class: "button", href: link.href }, [link.label]),
        )),
    ]);
}

export function createNotFoundPage(): PageHandle {
    return {
        element: createNotFoundContent({
            title: TEXTS.pageNotFoundTitle,
            message: TEXTS.pageNotFoundText,
        }),
    };
}
