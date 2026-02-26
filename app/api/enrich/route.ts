// Requires GEMINI_API_KEY in .env.local
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY;

export async function POST(request: Request) {
    if (!apiKey) {
        return Response.json({ error: "Missing GEMINI_API_KEY" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        const { companyId, website } = await request.json();

        if (!companyId || !website) {
            return NextResponse.json({ error: "Missing companyId or website params" }, { status: 400 });
        }

        // 1. Scrape via Jina AI
        const urlsToScrape = [
            website,
            `${website}/about`,
            `${website}/careers`
        ];

        const scrapePromises = urlsToScrape.map(async (url) => {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s individual timeout

                const response = await fetch(`https://r.jina.ai/${url}`, {
                    signal: controller.signal,
                    headers: {
                        "Accept": "text/plain" // Requesting clean text from Jina
                    }
                });
                clearTimeout(timeoutId);

                if (response.ok) {
                    const text = await response.text();
                    return { url, text, ok: true, fetchedAt: new Date().toISOString() };
                }
                return { url, text: "", ok: false, fetchedAt: new Date().toISOString() };
            } catch {
                return { url, text: "", ok: false, fetchedAt: new Date().toISOString() };
            }
        });

        const results = await Promise.allSettled([
            ...scrapePromises,
            new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 15000))
        ]);

        // Check if the overall timeout rejected
        const hasTimeout = results.some(r => r.status === "rejected" && r.reason?.message === "Timeout");
        if (hasTimeout && results.length === 1) { // Only the timeout rejected means all others failed to resolve in time
            return NextResponse.json({ error: "Could not fetch website content: Timeout" }, { status: 500 });
        }

        const successfulScrapes = results
            .filter((r): r is PromiseFulfilledResult<{ ok: boolean, text: string, url: string, fetchedAt: string }> => r.status === "fulfilled")
            .map(r => r.value)
            .filter(v => v !== undefined && v.ok && v.text && v.text.length > 50);

        if (successfulScrapes.length === 0) {
            return NextResponse.json({ error: "Could not fetch website content: All scrapes failed" }, { status: 500 });
        }

        // 2. Combine text (limit to ~8000 chars to save tokens and prevent huge payloads)
        let combinedText = "";
        const sources = [];

        for (const scrape of successfulScrapes) {
            sources.push({ url: scrape.url, fetchedAt: scrape.fetchedAt });
            combinedText += `\n\n--- Source: ${scrape.url} ---\n${scrape.text}`;
            if (combinedText.length > 8000) {
                combinedText = combinedText.substring(0, 8000) + "...";
                break;
            }
        }

        // 3. Process via Gemini
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: {
                responseMimeType: "application/json",
            }
        });

        const prompt = `
      You are a VC analyst assistant. Given scraped content from a startup website, 
      extract and return ONLY valid JSON (no markdown, no backticks) with these fields:
      {
        "summary": "string (1-2 sentences)",
        "whatTheyDo": ["string (3-6 bullet points)"],
        "keywords": ["string (5-10 tags like 'API-first', 'B2B', 'developer tools')"],
        "signals": [{"label": "string", "type": "positive" | "neutral" | "warning"}] (2-4 signals)
      }
      
      Website Content:
      ${combinedText}
    `;

        try {
            const gResult = await model.generateContent(prompt);
            const responseText = gResult.response.text();

            // Parse the JSON
            // If the model ignores responseMimeType and puts markdown block, strip it
            const cleanJson = responseText.replace(/```json\n?/g, '').replace(/```/g, '').trim();

            const parsedData = JSON.parse(cleanJson);

            // Return combined format
            return NextResponse.json({
                ...parsedData,
                sources
            });

        } catch (llmErr) {
            console.error("Gemini Parsing Error:", llmErr);
            return NextResponse.json({ error: "Extraction failed, try again" }, { status: 500 });
        }

    } catch (err) {
        console.error("Enrich API Error:", err);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
