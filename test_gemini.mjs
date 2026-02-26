import { GoogleGenerativeAI } from "@google/generative-ai";

async function main() {
    const genAI = new GoogleGenerativeAI("AIzaSyBLgKQqaKPcncirQI1P_31iJrVjXuleFj0");

    const models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-pro", "gemini-1.5-pro"];

    for (const modelName of models) {
        try {
            console.log(`Testing ${modelName}...`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Say 'hello world'");
            console.log(`${modelName} success:`, result.response.text());
        } catch (err) {
            console.error(`${modelName} error:`, err.message);
        }
    }
}
main();
