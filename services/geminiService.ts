
import { Mission } from "../types";

interface GameWords {
    secretWordDE: string;
    secretWordEN: string;
    hintWordDE: string;
    hintWordEN: string;
}

const callApiFunction = async (action: string, payload: any) => {
    try {
        const response = await fetch('/.netlify/functions/gemini', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ action, payload }),
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.error || `Request failed with status ${response.status}`);
        }

        return responseData;
    } catch (error) {
        console.error(`Error calling Netlify function for action '${action}':`, error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown network error';
        // Prefix with apiError: to be handled by the UI
        throw new Error(`apiError:${errorMessage}`);
    }
};

export const generateWords = async (category: string, wordHistory: string[] = []): Promise<GameWords> => {
    return callApiFunction('generateWords', { category, wordHistory });
};

export const generateMissions = async (category: string, secretWord: string, playerCount: number): Promise<Mission[]> => {
    return callApiFunction('generateMissions', { category, secretWord, playerCount });
};
