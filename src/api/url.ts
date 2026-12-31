export function normalizeBase(base: string): string {
    const trimmed = base.trim().replace(/\/+$/, "");
    return trimmed;
}

export function buildApiUrl(base: string, path: string): string {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${normalizeBase(base)}${normalizedPath}`;
}

export function encodeSlug(slug: string): string {
    return encodeURIComponent(slug);
}

export const apiPaths = {
    health: "/health",
    status: "/status",
    version: "/version",
    mapsList: "/shared/minecraft/maps/list",
    mapYaml: (slug: string) =>
        `/shared/minecraft/maps/${encodeSlug(slug)}/yaml`,
    mapPreview: (slug: string) =>
        `/shared/minecraft/maps/${encodeSlug(slug)}/preview`,
    mapZip: (slug: string) =>
        `/shared/minecraft/maps/${encodeSlug(slug)}/zip`,
    screenshotsList: "/shared/minecraft/screenshots/list",
    screenshotYaml: (slug: string) =>
        `/shared/minecraft/screenshots/${encodeSlug(slug)}/yaml`,
    screenshotPng: (slug: string) =>
        `/shared/minecraft/screenshots/${encodeSlug(slug)}/png`,
    worldsList: "/shared/minecraft/worlds/list",
    worldYaml: (slug: string) =>
        `/shared/minecraft/worlds/${encodeSlug(slug)}/yaml`,
    worldPreview: (slug: string) =>
        `/shared/minecraft/worlds/${encodeSlug(slug)}/preview`,
    worldZip: (slug: string) =>
        `/shared/minecraft/worlds/${encodeSlug(slug)}/zip`,
    instructionsList: "/shared/instructions/list",
    instructionYaml: (slug: string) =>
        `/shared/instructions/${encodeSlug(slug)}/yaml`,
    instructionMarkdown: (slug: string) =>
        `/shared/instructions/${encodeSlug(slug)}/markdown`,
    serversList: "/status/minecraft/servers/list",
    serversStatus: "/status/minecraft/servers",
    serverStatus: (slug: string) =>
        `/status/minecraft/servers/${encodeSlug(slug)}`,
} as const;
