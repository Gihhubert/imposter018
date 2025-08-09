
import { GoogleGenAI, Type } from "@google/genai";
import type { Handler, HandlerEvent } from "@netlify/functions";
import type { Mission } from "../../types";

interface GameWords {
    secretWordDE: string;
    secretWordEN: string;
    hintWordDE: string;
    hintWordEN: string;
}

const GEMINI_MODEL = "gemini-2.5-flash";
let ai: GoogleGenAI;

const getAiInstance = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API key is not configured on the server.");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};


const callGeminiApi = async (prompt: string, schema: any) => {
    try {
        const genAI = getAiInstance();
        const response = await genAI.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
                temperature: 1.0,
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text;
        if (!jsonText) {
             throw new Error("Empty response from API.");
        }
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        if (errorMessage.toLowerCase().includes('api key not valid')) {
             throw new Error(`Invalid API Key configured on the server.`);
        }
        throw new Error(errorMessage);
    }
};

const generateWords = async (category: string, wordHistory: string[] = []): Promise<GameWords> => {
    let historyConstraint = '';
    if (wordHistory && wordHistory.length > 0) {
        historyConstraint = `- REGEL: Das ausgewählte Wort darf auf keinen Fall aus dieser Liste stammen (das sind kürzlich verwendete Wörter): ${wordHistory.join(', ')}. Wenn dein zufällig ausgewähltes Wort in dieser Liste ist, musst du ein anderes Wort aus deiner 120-Wort-Liste nehmen.`;
    }

    const prompt = `Dein Auftrag ist es, Wörter für ein Spiel absolut zufällig zu generieren, um Wiederholungen zu vermeiden. Folge exakt diesem Prozess, ohne einen Schritt auszulassen:
**SCHRITT 1:** Denke dir intern eine sehr lange Liste von **mindestens 120 verschiedenen und kreativen Wörtern** für die gegebene Kategorie "${category}" aus. Mische dabei einfache, schwere, lustige und unerwartete Begriffe. Diese Liste ist nur für dein internes Vorgehen. Gib sie NICHT aus.
**SCHRITT 2:** Denke dir jetzt intern eine zufällige ganze Zahl zwischen 1 und 120 aus. Gib diese Zahl NICHT aus.
**SCHRITT 3:** Wähle exakt das Wort aus deiner internen Liste, das an der Position deiner zufälligen Zahl steht. Dieses Wort ist dein "secretWord".
**SCHRITT 4:** Regeln prüfen: ${historyConstraint}
**SCHRITT 5:** Erstelle für das finale "secretWord" ein passendes, SUBTILES "hintWord". Es soll eine Assoziation sein, aber kein Synonym. Gutes Beispiel: "Eiffelturm" -> "Gitterwerk".
Gib das Ergebnis als deutsches und englisches Wortpaar zurück und halte dich strikt an das JSON-Schema.`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            secretWordDE: { type: Type.STRING },
            secretWordEN: { type: Type.STRING },
            hintWordDE: { type: Type.STRING },
            hintWordEN: { type: Type.STRING },
        },
        required: ["secretWordDE", "secretWordEN", "hintWordDE", "hintWordEN"]
    };

    const data = await callGeminiApi(prompt, schema);
    
    if (
        !data.secretWordDE || !data.secretWordEN ||
        !data.hintWordDE || !data.hintWordEN
    ) {
        throw new Error("Invalid data structure from Gemini API.");
    }

    return data as GameWords;
};

const generateMissions = async (category: string, secretWord: string, playerCount: number): Promise<Mission[]> => {
    const prompt = `
        Du bist Spielleiter für das Social-Deduction-Spiel 'Imposter Spiel'.
        Das geheime Wort ist "${secretWord}" (Kategorie: "${category}").
        Generiere ${playerCount} einzigartige, subtile und kreative geheime Missionen für die Spieler.
        Jede Mission muss etwas sein, das ein Spieler erreichen kann, während er seinen Ein-Wort-Hinweis gibt.
        Die Missionen sollen für leichte Verwirrung oder falsche Fährten sorgen und MÜSSEN kurz sein (max. 10 Wörter).
        GUTE BEISPIELE: Gib einen Hinweis, der ein Tier ist. Benutze einen Hinweis, der mit 'S' beginnt.
        Gib das Ergebnis als JSON-Array von Objekten zurück. Jedes Objekt muss eine "de" und "en" Übersetzung haben.
    `;

    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                de: { type: Type.STRING },
                en: { type: Type.STRING },
            },
            required: ["de", "en"]
        }
    };

    const data = await callGeminiApi(prompt, schema);

    if (!Array.isArray(data) || data.some(item => typeof item.de !== 'string' || typeof item.en !== 'string')) {
        throw new Error("Invalid mission data structure from Gemini API.");
    }

    return data as Mission[];
};


const handler: Handler = async (event: HandlerEvent) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const body = JSON.parse(event.body || '{}');
        const { action, payload } = body;

        let data;

        if (action === 'generateWords') {
            const { category, wordHistory } = payload;
            data = await generateWords(category, wordHistory);
        } else if (action === 'generateMissions') {
            const { category, secretWord, playerCount } = payload;
            data = await generateMissions(category, secretWord, playerCount);
        } else {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Invalid action specified." }),
            };
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        };

    } catch (error) {
        console.error("Error in Netlify function:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred on the server.";
        return {
            statusCode: 500,
            body: JSON.stringify({ error: errorMessage }),
        };
    }
};

export { handler };
