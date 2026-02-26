import { List, SavedSearch, EnrichResult } from "./types";

const safeParse = <T>(item: string | null, fallback: T): T => {
    if (!item) return fallback;
    try {
        return JSON.parse(item) as T;
    } catch {
        return fallback;
    }
};

export const getLists = (): List[] => {
    if (typeof window === "undefined") return [];
    return safeParse<List[]>(localStorage.getItem("vc_lists"), []);
};

export const saveLists = (lists: List[]) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("vc_lists", JSON.stringify(lists));
    }
};

export const getSavedSearches = (): SavedSearch[] => {
    if (typeof window === "undefined") return [];
    return safeParse<SavedSearch[]>(localStorage.getItem("vc_saved_searches"), []);
};

export const saveSavedSearches = (searches: SavedSearch[]) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("vc_saved_searches", JSON.stringify(searches));
    }
};

export const getNotes = (companyId: string): string => {
    if (typeof window === "undefined") return "";
    const allNotes = safeParse<Record<string, string>>(localStorage.getItem("vc_notes"), {});
    return allNotes[companyId] || "";
};

export const saveNote = (companyId: string, note: string) => {
    if (typeof window !== "undefined") {
        const allNotes = safeParse<Record<string, string>>(localStorage.getItem("vc_notes"), {});
        allNotes[companyId] = note;
        localStorage.setItem("vc_notes", JSON.stringify(allNotes));
    }
};

export const getEnrichCache = (companyId: string): EnrichResult | null => {
    if (typeof window === "undefined") return null;
    const allCache = safeParse<Record<string, EnrichResult>>(localStorage.getItem("vc_enrich_cache"), {});
    return allCache[companyId] || null;
};

export const saveEnrichCache = (companyId: string, data: EnrichResult) => {
    if (typeof window !== "undefined") {
        const allCache = safeParse<Record<string, EnrichResult>>(localStorage.getItem("vc_enrich_cache"), {});
        allCache[companyId] = data;
        localStorage.setItem("vc_enrich_cache", JSON.stringify(allCache));
    }
};
