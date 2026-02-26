import { Company } from "./types";

export function calculateThesisScore(company: Partial<Company>): number {
    let score = 0;

    // Sector match: AI/ML, B2B SaaS, Climate Tech, Developer Tools = high score (+40)
    const highScoreSectors = ["AI/ML", "B2B SaaS", "Climate Tech", "Developer Tools"];
    if (company.sector && highScoreSectors.includes(company.sector)) {
        score += 40;
    }

    // Stage match: Seed, Series A = high score (+30), later stages = lower (+10)
    const earlyStages = ["Seed", "Series A"];
    if (company.stage && earlyStages.includes(company.stage)) {
        score += 30;
    } else if (company.stage) {
        score += 10;
    }

    // Tag bonuses: "API-first", "developer tools", "open source", "vertical SaaS" = +5 each
    const bonusTags = ["api-first", "developer tools", "open source", "vertical saas"];
    if (company.tags) {
        company.tags.forEach(tag => {
            if (bonusTags.includes(tag.toLowerCase())) {
                score += 5;
            }
        });
    }

    return Math.min(score, 100);
}
