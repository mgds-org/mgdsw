import { describe, expect, it } from "vitest";
import { groupRepos, parseGitHubRepos, type GitHubRepo } from "../src/api/github";
import { parseHuggingFaceItems } from "../src/api/huggingface";

function repo(name: string, extra: Partial<GitHubRepo> = {}): GitHubRepo {
    return {
        name,
        fullName: `mgds-org/${name}`,
        url: `https://github.com/mgds-org/${name}`,
        description: "",
        language: "",
        stars: 0,
        topics: [],
        archived: false,
        fork: false,
        updatedAt: "",
        ...extra,
    };
}

describe("GitHub API parsing", () => {
    it("parses and fills optional fields", () => {
        const repos = parseGitHubRepos([
            {
                name: "mgdsb_role_chooser",
                full_name: "mgds-org/mgdsb_role_chooser",
                html_url: "https://github.com/mgds-org/mgdsb_role_chooser",
                description: "A bot",
                language: "Rust",
                stargazers_count: 3,
                topics: ["bot", 42],
                fork: false,
                archived: true,
            },
        ]);

        expect(repos).toEqual([
            {
                name: "mgdsb_role_chooser",
                fullName: "mgds-org/mgdsb_role_chooser",
                url: "https://github.com/mgds-org/mgdsb_role_chooser",
                description: "A bot",
                language: "Rust",
                stars: 3,
                topics: ["bot"],
                archived: true,
                fork: false,
                updatedAt: "",
            },
        ]);
    });

    it("rejects malformed responses", () => {
        expect(() => parseGitHubRepos({})).toThrow();
        expect(() => parseGitHubRepos([{ name: "mgdsc" }])).toThrow();
    });

    it("groups bots and libraries by prefix", () => {
        const groups = groupRepos([
            repo("mgdsc"),
            repo("mgdsw"),
            repo("mgdsb_template"),
            repo("mgdsb_role_chooser"),
            repo("mgdsb_minecraft_status"),
            repo("mgdsl_discord_roles"),
            repo("mgdsb_fork", { fork: true }),
            repo(".github"),
        ]);

        expect(groups.bots.map((item) => item.name)).toEqual([
            "mgdsb_role_chooser",
            "mgdsb_minecraft_status",
        ]);
        expect(groups.libraries.map((item) => item.name)).toEqual(["mgdsl_discord_roles"]);
    });
});

describe("Hugging Face API parsing", () => {
    it("normalizes models and datasets with safe URLs", () => {
        const models = parseHuggingFaceItems([
            {
                id: "mgds-org/guide-tagging",
                pipeline_tag: "text-classification",
                tags: ["multi-label-classification", "guides"],
                likes: 2,
                downloads: 10,
                lastModified: "2026-12-10T00:00:00.000Z",
            },
        ], "model");

        expect(models[0]).toMatchObject({
            id: "mgds-org/guide-tagging",
            name: "guide-tagging",
            url: "https://huggingface.co/mgds-org/guide-tagging",
            kind: "model",
            pipelineTag: "text-classification",
            tags: ["multi-label-classification", "guides"],
            likes: 2,
            downloads: 10,
        });

        const datasets = parseHuggingFaceItems([
            { id: "mgds-org/minecraft gameplay", tags: ["minecraft"] },
        ], "dataset");

        expect(datasets[0]).toMatchObject({
            name: "minecraft gameplay",
            url: "https://huggingface.co/datasets/mgds-org/minecraft%20gameplay",
            kind: "dataset",
        });
    });

    it("rejects malformed responses", () => {
        expect(() => parseHuggingFaceItems(null, "model")).toThrow();
        expect(() => parseHuggingFaceItems([{ id: 1 }], "dataset")).toThrow();
    });
});
