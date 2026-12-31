import {
    fetchInstruction,
    fetchInstructionsList,
    fetchMap,
    fetchMapsList,
    fetchScreenshot,
    fetchScreenshotsList,
    fetchWorld,
    fetchWorldsList,
} from "./client";
import type { InstructionMeta, MapMeta, ScreenshotMeta, WorldMeta } from "./types";

export interface CollectionResult<T> {
    items: T[];
    failed: number;
}

export async function loadMapsCollection(): Promise<CollectionResult<MapMeta>> {
    const slugs = await fetchMapsList();
    const results = await Promise.allSettled(slugs.map((slug) => fetchMap(slug)));
    const items: MapMeta[] = [];
    let failed = 0;

    for (const result of results) {
        if (result.status === "fulfilled") {
            items.push(result.value);
        } else {
            failed += 1;
        }
    }

    return { items, failed };
}

export async function loadScreenshotsCollection(): Promise<CollectionResult<ScreenshotMeta>> {
    const slugs = await fetchScreenshotsList();
    const results = await Promise.allSettled(slugs.map((slug) => fetchScreenshot(slug)));
    const items: ScreenshotMeta[] = [];
    let failed = 0;

    for (const result of results) {
        if (result.status === "fulfilled") {
            items.push(result.value);
        } else {
            failed += 1;
        }
    }

    return { items, failed };
}

export async function loadWorldsCollection(): Promise<CollectionResult<WorldMeta>> {
    const slugs = await fetchWorldsList();
    const results = await Promise.allSettled(slugs.map((slug) => fetchWorld(slug)));
    const items: WorldMeta[] = [];
    let failed = 0;

    for (const result of results) {
        if (result.status === "fulfilled") {
            items.push(result.value);
        } else {
            failed += 1;
        }
    }

    return { items, failed };
}

export async function loadInstructionsCollection(): Promise<CollectionResult<InstructionMeta>> {
    const slugs = await fetchInstructionsList();
    const results = await Promise.allSettled(slugs.map((slug) => fetchInstruction(slug)));
    const items: InstructionMeta[] = [];
    let failed = 0;

    for (const result of results) {
        if (result.status === "fulfilled") {
            items.push(result.value);
        } else {
            failed += 1;
        }
    }

    return { items, failed };
}
