export type Route =
    | { name: "home" }
    | { name: "maps" }
    | { name: "map"; slug: string }
    | { name: "worlds" }
    | { name: "world"; slug: string }
    | { name: "screenshots" }
    | { name: "instructions" }
    | { name: "instruction"; slug: string }
    | { name: "servers" }
    | { name: "productHuggingFace" }
    | { name: "productGithub" }
    | { name: "notFound" };

export function parsePath(pathname: string): Route {
    const trimmed = pathname.replace(/^\/+/, "").replace(/\/+$/, "");

    if (trimmed === "") {
        return { name: "home" };
    }

    const rawParts = trimmed.split("/");
    const parts: string[] = [];

    for (const part of rawParts) {
        try {
            parts.push(decodeURIComponent(part));
        } catch {
            return { name: "notFound" };
        }
    }

    if (parts.length === 1) {
        switch (parts[0]) {
            case "maps":
                return { name: "maps" };
            case "worlds":
                return { name: "worlds" };
            case "screenshots":
                return { name: "screenshots" };
            case "instructions":
                return { name: "instructions" };
            case "servers":
                return { name: "servers" };
            case "404":
                return { name: "notFound" };
            default:
                return { name: "notFound" };
        }
    }

    if (parts.length === 2) {
        const [section, slug] = parts;
        if (slug === "") return { name: "notFound" };

        if (section === "maps") {
            return { name: "map", slug };
        }
        if (section === "worlds") {
            return { name: "world", slug };
        }
        if (section === "instructions") {
            return { name: "instruction", slug };
        }
        if (section === "community") {
            if (slug === "maps") return { name: "maps" };
            if (slug === "worlds") return { name: "worlds" };
            if (slug === "screenshots") return { name: "screenshots" };
            if (slug === "instructions") return { name: "instructions" };
            if (slug === "servers") return { name: "servers" };
        }
        if (section === "product") {
            if (slug === "hugging-face") return { name: "productHuggingFace" };
            if (slug === "github") return { name: "productGithub" };
        }
    }

    if (parts.length === 3) {
        const [root, section, slug] = parts;
        if (root === "community" && slug !== "") {
            if (section === "maps") {
                return { name: "map", slug };
            }
            if (section === "worlds") {
                return { name: "world", slug };
            }
            if (section === "instructions") {
                return { name: "instruction", slug };
            }
        }
    }

    return { name: "notFound" };
}

export function mapHref(slug: string): string {
    return `/community/maps/${encodeURIComponent(slug)}`;
}

export function worldHref(slug: string): string {
    return `/community/worlds/${encodeURIComponent(slug)}`;
}

export function instructionHref(slug: string): string {
    return `/community/instructions/${encodeURIComponent(slug)}`;
}
