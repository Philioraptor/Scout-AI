import fetch from "node-fetch";

async function main() {
    try {
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBLgKQqaKPcncirQI1P_31iJrVjXuleFj0");
        const data = await response.json();
        console.log("AVAILABLE MODELS:", JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("error listing models:", err);
    }
}
main();
