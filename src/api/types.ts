export interface MapMeta {
    slug: string;
    name: string;
    authors: string[];
    description: string;
    license: string;
    map_version: string;
    release_date: string;
    minecraft_version: string;
    preview: boolean;
    zip_sha256: string;
}

export interface ScreenshotMeta {
    slug: string;
    name: string;
    tags: string[];
}

export interface WorldMeta {
    slug: string;
    name: string;
    description: string;
    minecraft_version: string;
    release_date: string;
    zip_sha256: string;
}

export interface InstructionMeta {
    slug: string;
    name: string;
    authors: string[];
    description: string;
    create_date: string;
    tags: string[];
}

export interface InstructionMarkdownResponse {
    markdown: string;
}

export interface ServersListResponse {
    servers: string[];
}

export type ServerStatusValue = "unknown" | "online" | "offline" | "shutdown";

export interface ServerStatus {
    status: ServerStatusValue | string;
}

export type ServersStatusResponse = Record<string, ServerStatus>;

export interface VersionResponse {
    version: string;
}

export interface HealthResponse {
    health: string;
}

export interface StatusResponse {
    status: string;
}
