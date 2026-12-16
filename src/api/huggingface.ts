import { HUGGING_FACE_DATASETS_URL, HUGGING_FACE_MODELS_URL } from "../config/site";
import { mapParseError } from "./errors";
import { getJson } from "./http";

export type HuggingFaceKind = "model" | "dataset";

export interface HuggingFaceItem {
    id: string;
    name: string;
    url: string;
    kind: HuggingFaceKind;
    pipelineTag: string;
    tags: string[];
    likes: number;
    downloads: number;
    updatedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function encodeIdPath(id: string): string {
    return id.split("/").map(encodeURIComponent).join("/");
}

export function parseHuggingFaceItems(data: unknown, kind: HuggingFaceKind): HuggingFaceItem[] {
    if (!Array.isArray(data)) {
        throw mapParseError(new Error("Hugging Face response must be an array"));
    }

    return data.map((entry) => {
        if (!isRecord(entry) || typeof entry.id !== "string" || entry.id === "") {
            throw mapParseError(new Error("Hugging Face entry is malformed"));
        }

        const id = entry.id;
        const name = id.includes("/") ? id.slice(id.indexOf("/") + 1) : id;
        const path = encodeIdPath(id);
        const pipelineTag = typeof entry.pipeline_tag === "string" ? entry.pipeline_tag : "";
        const tags = Array.isArray(entry.tags)
            ? entry.tags.filter((tag): tag is string => typeof tag === "string")
            : [];

        return {
            id,
            name,
            url: kind === "model"
                ? `https://huggingface.co/${path}`
                : `https://huggingface.co/datasets/${path}`,
            kind,
            pipelineTag,
            tags,
            likes: typeof entry.likes === "number" ? entry.likes : 0,
            downloads: typeof entry.downloads === "number" ? entry.downloads : 0,
            updatedAt: typeof entry.lastModified === "string"
                ? entry.lastModified
                : typeof entry.createdAt === "string"
                    ? entry.createdAt
                    : "",
        };
    });
}

export async function fetchHfModels(): Promise<HuggingFaceItem[]> {
    const data = await getJson<unknown>(HUGGING_FACE_MODELS_URL);
    return parseHuggingFaceItems(data, "model");
}

export async function fetchHfDatasets(): Promise<HuggingFaceItem[]> {
    const data = await getJson<unknown>(HUGGING_FACE_DATASETS_URL);
    return parseHuggingFaceItems(data, "dataset");
}

let modelsPromise: Promise<HuggingFaceItem[]> | null = null;
let datasetsPromise: Promise<HuggingFaceItem[]> | null = null;

export function fetchHfModelsCached(): Promise<HuggingFaceItem[]> {
    if (!modelsPromise) {
        modelsPromise = fetchHfModels().catch((error) => {
            modelsPromise = null;
            throw error;
        });
    }
    return modelsPromise;
}

export function fetchHfDatasetsCached(): Promise<HuggingFaceItem[]> {
    if (!datasetsPromise) {
        datasetsPromise = fetchHfDatasets().catch((error) => {
            datasetsPromise = null;
            throw error;
        });
    }
    return datasetsPromise;
}
