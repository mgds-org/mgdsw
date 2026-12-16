export interface ReleaseDated {
    release_date: string;
    name?: string;
    slug?: string;
}

export function sortByReleaseDateDesc<T extends ReleaseDated>(items: readonly T[]): T[] {
    return [...items].sort((a, b) => {
        const byDate = (b.release_date ?? "").localeCompare(a.release_date ?? "");
        if (byDate !== 0) return byDate;
        return (a.name ?? a.slug ?? "").localeCompare(b.name ?? b.slug ?? "");
    });
}
