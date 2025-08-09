


export enum GameState {
    Home,
    Lobby,
    Setup,
    Generating,
    Reveal,
    Discussion,
    Voting,
    Result,
}

export interface Lobby {
    id: string;
    hostId: string;
    players: Player[];
    gameState: GameState;
    createdAt: any; // Can be Firestore's Timestamp or ServerTimestamp
    gameData?: GameData;
}

export type Role = 'Innocent' | 'Imposter' | 'Jester' | 'Accomplice' | 'Blank' | 'Spy';
export type GameMode = 'Classic' | 'ReverseImposter' | 'SecretMission';

export interface Mission {
    de: string;
    en: string;
}

export interface Player {
    id: string; 
    name: string;
    isImposter: boolean;
    role: Role;
    word: string;
    secondaryWord?: string;
    hasSeenWord: boolean;
    accompliceTarget?: string;
    secretMessage?: string;
    isHost?: boolean;
    isEliminated?: boolean;
    spyTarget?: { name: string; role: Role };
    mission?: Mission;
}

export type TobiDecision = 'all_innocent' | 'all_imposters' | 'normal';
export type SpyDecision = 'use' | 'skip';
export type ForceImposterMode = 'normal' | 'all' | 'zero';

export interface GameData {
    category: string;
    secretWordDE: string;
    secretWordEN: string;
    hintWordDE: string;
    hintWordEN: string;
    startingPlayerName: string;
    players: Player[];
    giveImposterHint: boolean;
    timerDuration: number;
    rolesConfig: { jester: boolean; accomplice: boolean; blank: boolean; spy: boolean; };
    gameMode: GameMode;
    eliminatedPlayerId?: string | null;
    winner?: string;
}