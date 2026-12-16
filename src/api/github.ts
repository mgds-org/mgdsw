import { GITHUB_REPOS_URL } from "../config/site";
import { mapParseError } from "./errors";
import { getJson } from "./http";

export interface GitHubRepo {
    name: string;
    fullName: string;
    url: string;
    description: string;
    language: string;
    stars: number;
    topics: string[];
    archived: boolean;
    fork: boolean;
    updatedAt: string;
}

export interface RepoGroups {
    bots: GitHubRepo[];
    libraries: GitHubRepo[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string {
    return typeof value === "string" ? value : "";
}

export function parseGitHubRepos(data: unknown): GitHubRepo[] {
    if (!Array.isArray(data)) {
        throw mapParseError(new Error("GitHub repositories response must be an array"));
    }

    return data.map((entry) => {
        if (!isRecord(entry) || typeof entry.name !== "string" || typeof entry.html_url !== "string") {
            throw mapParseError(new Error("GitHub repository entry is malformed"));
        }
        return {
            name: entry.name,
            fullName: optionalString(entry.full_name),
            url: entry.html_url,
            description: optionalString(entry.description),
            language: optionalString(entry.language),
            stars: typeof entry.stargazers_count === "number" ? entry.stargazers_count : 0,
            topics: Array.isArray(entry.topics)
                ? entry.topics.filter((topic): topic is string => typeof topic === "string")
                : [],
            archived: entry.archived === true,
            fork: entry.fork === true,
            updatedAt: optionalString(entry.updated_at),
        };
    });
}

export function groupRepos(repos: GitHubRepo[]): RepoGroups {
    const bots: GitHubRepo[] = [];
    const libraries: GitHubRepo[] = [];

    for (const repo of repos) {
        if (repo.fork) continue;
        if (repo.name.startsWith("mgdsb_")) {
            if (repo.name !== "mgdsb_template") bots.push(repo);
        } else if (repo.name.startsWith("mgdsl_")) {
            libraries.push(repo);
        }
    }

    return { bots, libraries };
}

export async function fetchOrgRepos(): Promise<GitHubRepo[]> {
    const data = await getJson<unknown>(GITHUB_REPOS_URL, fetch, {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    });
    return parseGitHubRepos(data);
}

let reposPromise: Promise<GitHubRepo[]> | null = null;

export function fetchOrgReposCached(): Promise<GitHubRepo[]> {
    if (!reposPromise) {
        reposPromise = fetchOrgRepos().catch((error) => {
            reposPromise = null;
            throw error;
        });
    }
    return reposPromise;
}
