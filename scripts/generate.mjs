import fs from 'fs';
import path from 'path';

function calculateThesisScore(company) {
    let score = 0;
    const highScoreSectors = ["AI/ML", "B2B SaaS", "Climate Tech", "Developer Tools"];
    if (company.sector && highScoreSectors.includes(company.sector)) score += 40;

    const earlyStages = ["Seed", "Series A"];
    if (company.stage && earlyStages.includes(company.stage)) score += 30;
    else if (company.stage) score += 10;

    const bonusTags = ["api-first", "developer tools", "open source", "vertical saas"];
    if (company.tags) {
        company.tags.forEach(tag => {
            if (bonusTags.includes(tag.toLowerCase())) score += 5;
        });
    }
    return Math.min(score, 100);
}

const rawCompanies = [
    { name: "Linear", description: "Issue tracking tool", sector: "Developer Tools", stage: "Series B", geography: "San Francisco", website: "https://linear.app", foundedYear: 2019, headcount: "50-100", tags: ["developer tools", "B2B SaaS"] },
    { name: "Vercel", description: "Frontend cloud platform", sector: "Developer Tools", stage: "Series E", geography: "San Francisco", website: "https://vercel.com", foundedYear: 2015, headcount: "500-1000", tags: ["developer tools", "open source"] },
    { name: "Resend", description: "Email for developers", sector: "Developer Tools", stage: "Series A", geography: "San Francisco", website: "https://resend.com", foundedYear: 2023, headcount: "10-50", tags: ["API-first", "developer tools"] },
    { name: "Clerk", description: "Authentication for React", sector: "Developer Tools", stage: "Series B", geography: "San Francisco", website: "https://clerk.com", foundedYear: 2019, headcount: "50-100", tags: ["API-first", "developer tools"] },
    { name: "Supabase", description: "Open source Firebase alternative", sector: "Developer Tools", stage: "Series B", geography: "Remote", website: "https://supabase.com", foundedYear: 2020, headcount: "100-250", tags: ["open source", "developer tools"] },
    { name: "PlanetScale", description: "Serverless MySQL database", sector: "Developer Tools", stage: "Series C", geography: "San Francisco", website: "https://planetscale.com", foundedYear: 2018, headcount: "100-250", tags: ["developer tools"] },
    { name: "Neon", description: "Serverless Postgres", sector: "Developer Tools", stage: "Series B", geography: "San Francisco", website: "https://neon.tech", foundedYear: 2021, headcount: "50-100", tags: ["open source", "developer tools"] },
    { name: "Railway", description: "Deployment platform", sector: "Developer Tools", stage: "Series A", geography: "Remote", website: "https://railway.app", foundedYear: 2020, headcount: "10-50", tags: ["developer tools"] },
    { name: "Render", description: "Unified cloud to build and run all your apps", sector: "Developer Tools", stage: "Series B", geography: "San Francisco", website: "https://render.com", foundedYear: 2018, headcount: "50-100", tags: ["developer tools"] },
    { name: "Loom", description: "Video messaging for work", sector: "B2B SaaS", stage: "Acquired", geography: "San Francisco", website: "https://loom.com", foundedYear: 2015, headcount: "100-250", tags: ["B2B SaaS"] },
    { name: "Notion", description: "Connected workspace", sector: "B2B SaaS", stage: "Series C", geography: "San Francisco", website: "https://notion.so", foundedYear: 2016, headcount: "500-1000", tags: ["B2B SaaS"] },
    { name: "Figma", description: "Collaborative interface design", sector: "B2B SaaS", stage: "Series E", geography: "San Francisco", website: "https://figma.com", foundedYear: 2012, headcount: "1000+", tags: ["B2B SaaS"] },
    { name: "Retool", description: "Build internal tools safely", sector: "Developer Tools", stage: "Series C", geography: "San Francisco", website: "https://retool.com", foundedYear: 2017, headcount: "250-500", tags: ["developer tools", "B2B SaaS"] },
    { name: "Airtable", description: "Low-code platform for building collaborative apps", sector: "B2B SaaS", stage: "Series F", geography: "San Francisco", website: "https://airtable.com", foundedYear: 2012, headcount: "1000+", tags: ["B2B SaaS"] },
    { name: "Webflow", description: "Visual web development platform", sector: "B2B SaaS", stage: "Series C", geography: "San Francisco", website: "https://webflow.com", foundedYear: 2013, headcount: "500-1000", tags: ["B2B SaaS"] },
    { name: "Framer", description: "Web building tool for creative pros", sector: "B2B SaaS", stage: "Series C", geography: "Amsterdam", website: "https://framer.com", foundedYear: 2013, headcount: "50-100", tags: ["B2B SaaS"] },
    { name: "Descript", description: "Collaborative audio/video editor", sector: "B2B SaaS", stage: "Series C", geography: "San Francisco", website: "https://descript.com", foundedYear: 2017, headcount: "100-250", tags: ["B2B SaaS"] },
    { name: "Runway", description: "Advancing creativity with AI", sector: "AI/ML", stage: "Series C", geography: "New York", website: "https://runwayml.com", foundedYear: 2018, headcount: "50-100", tags: ["AI/ML"] },
    { name: "Cohere", description: "NLP toolkit for developers", sector: "AI/ML", stage: "Series C", geography: "Toronto", website: "https://cohere.com", foundedYear: 2019, headcount: "100-250", tags: ["AI/ML", "API-first"] },
    { name: "Mistral", description: "Open weight AI models", sector: "AI/ML", stage: "Series A", geography: "Paris", website: "https://mistral.ai", foundedYear: 2023, headcount: "10-50", tags: ["open source", "AI/ML"] },
    { name: "Together AI", description: "Open source AI models and cloud", sector: "AI/ML", stage: "Series A", geography: "San Francisco", website: "https://together.ai", foundedYear: 2022, headcount: "50-100", tags: ["open source", "API-first"] },
    { name: "Modal", description: "Cloud functions for AI", sector: "AI/ML", stage: "Seed", geography: "New York", website: "https://modal.com", foundedYear: 2021, headcount: "10-50", tags: ["developer tools"] },
    { name: "Replicate", description: "Run machine learning models in the cloud", sector: "AI/ML", stage: "Series B", geography: "San Francisco", website: "https://replicate.com", foundedYear: 2019, headcount: "10-50", tags: ["API-first", "developer tools"] },
    { name: "Hugging Face", description: "The AI community building the future", sector: "AI/ML", stage: "Series D", geography: "New York", website: "https://huggingface.co", foundedYear: 2016, headcount: "100-250", tags: ["open source"] },
    { name: "Weights & Biases", description: "Developer tools for AI", sector: "AI/ML", stage: "Series C", geography: "San Francisco", website: "https://wandb.ai", foundedYear: 2017, headcount: "250-500", tags: ["developer tools"] },
    { name: "Hex", description: "Collaborative data workspace", sector: "Data", stage: "Series C", geography: "San Francisco", website: "https://hex.tech", foundedYear: 2019, headcount: "100-250", tags: ["B2B SaaS"] },
    { name: "Observable", description: "Data collaboration platform", sector: "Data", stage: "Series B", geography: "San Francisco", website: "https://observablehq.com", foundedYear: 2017, headcount: "50-100", tags: ["developer tools"] },
    { name: "Metabase", description: "Open source business intelligence", sector: "Data", stage: "Series B", geography: "San Francisco", website: "https://metabase.com", foundedYear: 2014, headcount: "100-250", tags: ["open source"] },
    { name: "Preset", description: "Modern cloud analytics", sector: "Data", stage: "Series B", geography: "San Francisco", website: "https://preset.io", foundedYear: 2019, headcount: "50-100", tags: ["open source"] },
    { name: "Airbyte", description: "Open source data integration", sector: "Data", stage: "Series B", geography: "San Francisco", website: "https://airbyte.com", foundedYear: 2020, headcount: "50-100", tags: ["open source", "developer tools"] },
    { name: "Fivetran", description: "Automated data movement", sector: "Data", stage: "Series D", geography: "Oakland", website: "https://fivetran.com", foundedYear: 2012, headcount: "500-1000", tags: ["B2B SaaS"] },
    { name: "dbt Labs", description: "Data transformation framework", sector: "Data", stage: "Series D", geography: "Philadelphia", website: "https://getdbt.com", foundedYear: 2016, headcount: "250-500", tags: ["open source", "developer tools"] },
    { name: "Hightouch", description: "Data activation platform", sector: "Data", stage: "Series C", geography: "San Francisco", website: "https://hightouch.com", foundedYear: 2018, headcount: "100-250", tags: ["B2B SaaS"] },
    { name: "Census", description: "Data activation platform", sector: "Data", stage: "Series B", geography: "San Francisco", website: "https://getcensus.com", foundedYear: 2018, headcount: "50-100", tags: ["B2B SaaS"] },
    { name: "Segment", description: "Customer data platform", sector: "Data", stage: "Acquired", geography: "San Francisco", website: "https://segment.com", foundedYear: 2012, headcount: "500-1000", tags: ["API-first", "developer tools"] }
];

const companies = rawCompanies.map((c, index) => {
    const company = { ...c, id: `comp-${index + 1}` };
    company.thesisScore = calculateThesisScore(company);
    return company;
});

fs.writeFileSync(path.join(process.cwd(), 'data/companies.json'), JSON.stringify(companies, null, 2));
console.log("Mock data generated in data/companies.json");
