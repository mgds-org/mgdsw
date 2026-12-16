export type Language = "en" | "ru" | "ja";

const STORAGE_KEY = "mgds-language";

function readStoredLanguage(): Language | null {
    try {
        if (typeof localStorage === "undefined") return null;
        const value = localStorage.getItem(STORAGE_KEY);
        return value === "en" || value === "ru" || value === "ja" ? value : null;
    } catch {
        return null;
    }
}

let currentLanguage: Language = readStoredLanguage() ?? "en";

export function getLanguage(): Language {
    return currentLanguage;
}

export function setLanguage(language: Language): void {
    currentLanguage = language;
    try {
        if (typeof localStorage !== "undefined") {
            localStorage.setItem(STORAGE_KEY, language);
        }
    } catch {
        // Storage may be unavailable; language still applies for this session.
    }
}

export function toggleLanguage(): Language {
    const next: Language = currentLanguage === "en" ? "ru" : currentLanguage === "ru" ? "ja" : "en";
    setLanguage(next);
    return next;
}
