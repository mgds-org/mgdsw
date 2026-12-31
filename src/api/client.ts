import { API_BASE } from "../config/site";
import { getJson } from "./http";
import { mapParseError } from "./errors";
import { apiPaths, buildApiUrl } from "./url";
import type {
    HealthResponse,
    InstructionMarkdownResponse,
    InstructionMeta,
    MapMeta,
    ScreenshotMeta,
    ServersListResponse,
    ServersStatusResponse,
    ServerStatus,
    StatusResponse,
    VersionResponse,
    WorldMeta,
} from "./types";

function get<T>(path: string): Promise<T> {
    return getJson<T>(buildApiUrl(API_BASE, path));
}

export function mapPreviewUrl(slug: string): string {
    return buildApiUrl(API_BASE, apiPaths.mapPreview(slug));
}

export function worldPreviewUrl(slug: string): string {
    return buildApiUrl(API_BASE, apiPaths.worldPreview(slug));
}

export function screenshotPngUrl(slug: string): string {
    return buildApiUrl(API_BASE, apiPaths.screenshotPng(slug));
}

export function mapZipUrl(slug: string): string {
    return buildApiUrl(API_BASE, apiPaths.mapZip(slug));
}

export function worldZipUrl(slug: string): string {
    return buildApiUrl(API_BASE, apiPaths.worldZip(slug));
}

export async function fetchHealth(): Promise<HealthResponse> {
    return get<HealthResponse>(apiPaths.health);
}

export async function fetchStatus(): Promise<StatusResponse> {
    return get<StatusResponse>(apiPaths.status);
}

export async function fetchVersion(): Promise<string> {
    const data = await get<VersionResponse>(apiPaths.version);
    if (!data || typeof data.version !== "string") {
        throw mapParseError(new Error("version field is missing"));
    }
    return data.version;
}

export async function fetchMapsList(): Promise<string[]> {
    const data = await get<unknown>(apiPaths.mapsList);
    if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
        throw mapParseError(new Error("maps list must be an array of strings"));
    }
    return data;
}

export async function fetchMap(slug: string): Promise<MapMeta> {
    const data = await get<MapMeta>(apiPaths.mapYaml(slug));
    if (!data || typeof data !== "object" || typeof data.slug !== "string") {
        throw mapParseError(new Error("map metadata is malformed"));
    }
    return data;
}

export async function fetchScreenshotsList(): Promise<string[]> {
    const data = await get<unknown>(apiPaths.screenshotsList);
    if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
        throw mapParseError(new Error("screenshots list must be an array of strings"));
    }
    return data;
}

export async function fetchScreenshot(slug: string): Promise<ScreenshotMeta> {
    const data = await get<ScreenshotMeta>(apiPaths.screenshotYaml(slug));
    if (!data || typeof data !== "object" || typeof data.slug !== "string") {
        throw mapParseError(new Error("screenshot metadata is malformed"));
    }
    return data;
}

export async function fetchWorldsList(): Promise<string[]> {
    const data = await get<unknown>(apiPaths.worldsList);
    if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
        throw mapParseError(new Error("worlds list must be an array of strings"));
    }
    return data;
}

export async function fetchWorld(slug: string): Promise<WorldMeta> {
    const data = await get<WorldMeta>(apiPaths.worldYaml(slug));
    if (!data || typeof data !== "object" || typeof data.slug !== "string") {
        throw mapParseError(new Error("world metadata is malformed"));
    }
    return data;
}

export async function fetchInstructionsList(): Promise<string[]> {
    const data = await get<unknown>(apiPaths.instructionsList);
    if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
        throw mapParseError(new Error("instructions list must be an array of strings"));
    }
    return data;
}

export async function fetchInstruction(slug: string): Promise<InstructionMeta> {
    const data = await get<InstructionMeta>(apiPaths.instructionYaml(slug));
    if (!data || typeof data !== "object" || typeof data.slug !== "string") {
        throw mapParseError(new Error("instruction metadata is malformed"));
    }
    return data;
}

export async function fetchInstructionMarkdown(slug: string): Promise<string> {
    const data = await get<InstructionMarkdownResponse>(apiPaths.instructionMarkdown(slug));
    if (!data || typeof data !== "object" || typeof data.markdown !== "string") {
        throw mapParseError(new Error("instruction markdown is malformed"));
    }
    return data.markdown;
}

export async function fetchServersList(): Promise<string[]> {
    const data = await get<ServersListResponse>(apiPaths.serversList);
    if (!data || !Array.isArray(data.servers) || !data.servers.every((item) => typeof item === "string")) {
        throw mapParseError(new Error("servers list is malformed"));
    }
    return data.servers;
}

export async function fetchServersStatuses(): Promise<ServersStatusResponse> {
    const data = await get<ServersStatusResponse>(apiPaths.serversStatus);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw mapParseError(new Error("servers statuses are malformed"));
    }
    return data;
}

export async function fetchServerStatus(slug: string): Promise<ServerStatus> {
    const data = await get<ServerStatus>(apiPaths.serverStatus(slug));
    if (!data || typeof data !== "object" || typeof data.status !== "string") {
        throw mapParseError(new Error("server status is malformed"));
    }
    return data;
}

let versionPromise: Promise<string> | null = null;

export function fetchVersionCached(): Promise<string> {
    if (!versionPromise) {
        versionPromise = fetchVersion().catch((error) => {
            versionPromise = null;
            throw error;
        });
    }
    return versionPromise;
}
