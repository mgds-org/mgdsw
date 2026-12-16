const rawApiBase = import.meta.env.VITE_MGDSC_API_BASE;

export const API_BASE = rawApiBase && rawApiBase.trim() !== ""
    ? rawApiBase.trim()
    : "/api/v0";

export const DISCORD_INVITE_URL = (import.meta.env.VITE_DISCORD_INVITE_URL ?? "").trim();

export const SITE_NAME = "MGDS";
export const CATALOG_LATEST_LIMIT = 6;

export const GITHUB_ORG = "mgds-org";
export const GITHUB_ORG_URL = `https://github.com/${GITHUB_ORG}`;
export const GITHUB_REPOS_URL =
    `https://api.github.com/orgs/${GITHUB_ORG}/repos?per_page=100&type=public&sort=updated`;

export const HUGGING_FACE_ORG = "mgds-org";
export const HUGGING_FACE_ORG_URL = `https://huggingface.co/${HUGGING_FACE_ORG}`;
export const HUGGING_FACE_MODELS_URL =
    `https://huggingface.co/api/models?author=${HUGGING_FACE_ORG}&limit=100`;
export const HUGGING_FACE_DATASETS_URL =
    `https://huggingface.co/api/datasets?author=${HUGGING_FACE_ORG}&limit=100`;
