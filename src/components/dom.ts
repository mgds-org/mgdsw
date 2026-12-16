type AttrValue = string | number | boolean | undefined | null;

export function h<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attrs: Record<string, AttrValue> = {},
    children: Array<Node | string> = [],
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);

    for (const [name, value] of Object.entries(attrs)) {
        if (value === undefined || value === null || value === false) continue;
        if (value === true) {
            element.setAttribute(name, "");
        } else {
            element.setAttribute(name, String(value));
        }
    }

    for (const child of children) {
        if (typeof child === "string") {
            element.appendChild(document.createTextNode(child));
        } else {
            element.appendChild(child);
        }
    }

    return element;
}

export function text(value: string): Text {
    return document.createTextNode(value);
}

export function clear(element: Element): void {
    element.replaceChildren();
}

export function externalLink(label: string, href: string, className = "button"): HTMLAnchorElement {
    return h("a", {
        class: className,
        href,
        target: "_blank",
        rel: "noopener noreferrer",
    }, [label]);
}

export function internalLink(label: string, href: string, className = ""): HTMLAnchorElement {
    return h("a", {
        class: className || undefined,
        href,
    }, [label]);
}
