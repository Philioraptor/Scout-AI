export interface Company {
    id: string;
    name: string;
    description: string;
    sector: string;
    stage: string;
    geography: string;
    website: string;
    foundedYear: number;
    headcount: string;
    thesisScore: number;
    tags: string[];
}

export interface List {
    id: string;
    name: string;
    companyIds: string[];
    createdAt: string;
}

export interface SavedSearch {
    id: string;
    query: string;
    filters: FilterState;
    savedAt: string;
}

export interface FilterState {
    sector: string;
    stage: string;
    geography: string;
    minScore: number;
}

export interface EnrichResult {
    summary: string;
    whatTheyDo: string[];
    keywords: string[];
    signals: { label: string; type: "positive" | "neutral" | "warning" }[];
    sources: { url: string; fetchedAt: string }[];
}
