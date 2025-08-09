





import React, { useState, useCallback, useEffect } from 'react';
import { GameState, Player, GameMode, Role, GameData, TobiDecision, ForceImposterMode, SpyDecision, Mission } from './types';
import { CATEGORIES, CATEGORY_MAP } from './constants';
import { generateWords, generateMissions } from './services/geminiService';
import { SetupScreen } from './components/SetupScreen';
import { RevealScreen } from './components/RevealScreen';
import { GameScreen } from './components/GameScreen';
import { ResultScreen } from './components/ResultScreen';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SettingsModal } from './components/SettingsModal';
import { getTranslator, Language } from './translations';
import { HomeScreen } from './components/HomeScreen';
import { SecretSettingsModal } from './components/SecretSettingsModal';
import { VotingScreen } from './components/VotingScreen';

const App: React.FC = () => {
    // --- State Management ---
    
    // Core App State
    const [gameState, setGameState] = useState<GameState>(GameState.Home);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Game Config State
    const [playerNames, setPlayerNames] = useState<string[]>(['Spieler 1', 'Spieler 2', 'Spieler 3']);
    const [numberOfImposters, setNumberOfImposters] = useState<number>(1);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [giveImposterHint, setGiveImposterHint] = useState<boolean>(true);
    const [timerDuration, setTimerDuration] = useState<number>(180);
    const [gameMode, setGameMode] = useState<GameMode>('Classic');
    const [rolesConfig, setRolesConfig] = useState({ jester: false, accomplice: false, blank: false, spy: false });

    // Active Game State
    const [gameData, setGameData] = useState<GameData | null>(null);
    const [revealIndex, setRevealIndex] = useState(0);

    // Settings
    const [wordHistory, setWordHistory] = useState<string[]>([]);
    const [language, setLanguage] = useState<Language>('de');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const t = getTranslator(language);

    // Secret Menu State
    const [titleClickCount, setTitleClickCount] = useState(0);
    const [isSecretMenuOpen, setIsSecretMenuOpen] = useState(false);
    const [isTobiModeEnabled, setIsTobiModeEnabled] = useState(false);
    const [manualSecretWord, setManualSecretWord] = useState('');
    const [manualHintWord, setManualHintWord] = useState('');
    const [forceImposterMode, setForceImposterMode] = useState<ForceImposterMode>('normal');

    // --- Effects ---

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('imposterWordHistory');
            if (storedHistory) setWordHistory(JSON.parse(storedHistory));
        } catch (error) { console.error("Failed to load word history", error); }
    }, []);
    
    // --- Helper Functions ---

    const shuffleArray = <T,>(array: T[]): T[] => {
        return array.map(value => ({ value, sort: Math.random() }))
            .sort((a, b) => a.sort - b.sort)
            .map(({ value }) => value);
    };
    
    const resetGameConfig = () => {
        setError(null);
        setPlayerNames(['Spieler 1', 'Spieler 2', 'Spieler 3']);
        setNumberOfImposters(1);
        setSelectedCategories([]);
        setCustomCategories([]);
        setGiveImposterHint(true);
        setTimerDuration(180);
        setRolesConfig({ jester: false, accomplice: false, blank: false, spy: false });
        setGameMode('Classic');
        setGameData(null);
        setRevealIndex(0);
        // Do not reset secret menu settings
    };
    
    const assignRolesAndWords = (players: Player[], currentSecretWord: string, currentHintWord: string, forceMode: ForceImposterMode, missions: Mission[] | null): Player[] => {
        if (forceMode === 'all') {
            return players.map(p => ({
                ...p,
                role: 'Imposter',
                isImposter: true,
                word: currentSecretWord
            }));
        }
        if (forceMode === 'zero') {
            return players.map(p => ({
                ...p,
                role: 'Innocent',
                isImposter: false,
                word: currentSecretWord
            }));
        }

        const shuffledPlayers = shuffleArray(players);

        let availableRoles: Role[] = Array(shuffledPlayers.length - numberOfImposters).fill('Innocent');
        if (rolesConfig.jester) availableRoles.pop(), availableRoles.push('Jester');
        if (rolesConfig.accomplice && shuffledPlayers.length > 3) availableRoles.pop(), availableRoles.push('Accomplice');
        if (rolesConfig.blank) availableRoles.pop(), availableRoles.push('Blank');
        if (rolesConfig.spy) availableRoles.pop(), availableRoles.push('Spy');

        for (let i = 0; i < numberOfImposters; i++) availableRoles.push('Imposter');
        
        const shuffledRoles = shuffleArray(availableRoles);
        let imposterNames: string[] = [];

        const tempPlayers = shuffledPlayers.map((player, index) => {
            const role = shuffledRoles[index];
            if (role === 'Imposter') imposterNames.push(player.name);
            return { ...player, role, isImposter: role === 'Imposter' };
        });

        const accomplice = tempPlayers.find(p => p.role === 'Accomplice');
        if (accomplice && imposterNames.length > 0) {
            accomplice.accompliceTarget = shuffleArray(imposterNames)[0];
        }

        const shuffledMissions = missions ? shuffleArray(missions) : null;

        const finalPlayers = tempPlayers.map((p, index) => {
            let word = currentSecretWord;
            if (gameMode === 'Classic' && p.isImposter) word = giveImposterHint ? currentHintWord : currentSecretWord;
            if (gameMode === 'ReverseImposter' && !p.isImposter) word = giveImposterHint ? currentHintWord : '';
            if (gameMode === 'SecretMission' && p.isImposter) word = giveImposterHint ? currentHintWord : currentSecretWord;
            if (p.role === 'Blank') word = '';

            const mission = shuffledMissions?.[index];

            return { ...p, word, mission };
        });

        return finalPlayers.sort((a,b) => players.findIndex(p => p.id === a.id) - players.findIndex(p => p.id === b.id));
    };


    // --- Game Handlers ---
    
    const handleStartGame = useCallback(async () => {
        setError(null);
        const playersForGame = playerNames.map((name, i) => ({ id: `${Date.now()}-${i}`, name, isImposter: false, role: 'Innocent' as Role, word: '', hasSeenWord: false }));
        
        if (playersForGame.length < 3) { setError(t('errorMin3Players')); return; }
        if (playersForGame.some(p => p.name.trim() === '')) { setError(t('errorAllPlayersNeedName')); return; }
        if (selectedCategories.length === 0 && !manualSecretWord) { setError(t('errorMinOneCategory')); return; }
        if (numberOfImposters < 1 || numberOfImposters > Math.floor(playersForGame.length / 2)) { setError(t('errorImposterCount', playersForGame.length)); return; }
        
        setIsLoading(true);
        setGameState(GameState.Generating);

        try {
            let gameWords: { secretWordDE: string, secretWordEN: string, hintWordDE: string, hintWordEN: string };
            let finalCategory: string;

            if (manualSecretWord) {
                gameWords = {
                    secretWordDE: manualSecretWord,
                    secretWordEN: manualSecretWord,
                    hintWordDE: manualHintWord,
                    hintWordEN: manualHintWord,
                };
                finalCategory = t('manualCategory');
            } else {
                finalCategory = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
                const gerCategory = CATEGORY_MAP[finalCategory] || finalCategory;
                gameWords = await generateWords(gerCategory, wordHistory);
                
                const newHistory = [...wordHistory, gameWords.secretWordDE].slice(-50);
                setWordHistory(newHistory);
                localStorage.setItem('imposterWordHistory', JSON.stringify(newHistory));
            }

            let assignedPlayers: Player[];
            
            if (gameMode === 'SecretMission') {
                const missions = await generateMissions(finalCategory, gameWords.secretWordDE, playersForGame.length);
                assignedPlayers = assignRolesAndWords(playersForGame, gameWords.secretWordDE, gameWords.hintWordDE, forceImposterMode, missions);
            } else {
                assignedPlayers = assignRolesAndWords(playersForGame, gameWords.secretWordDE, gameWords.hintWordDE, forceImposterMode, null);
            }

            if (isTobiModeEnabled) {
                const tobiIndex = assignedPlayers.findIndex(p => p.name.trim().toLowerCase().includes('tobi'));
                if (tobiIndex > -1) {
                    const tobiPlayer = assignedPlayers.splice(tobiIndex, 1)[0];
                    assignedPlayers.unshift(tobiPlayer);
                }
            }
            
            const startingPlayerName = assignedPlayers.find(p => p.id === shuffleArray(assignedPlayers)[0].id)?.name || assignedPlayers[0].name;

            const newGameData: GameData = {
                category: finalCategory,
                secretWordDE: gameWords.secretWordDE, secretWordEN: gameWords.secretWordEN, 
                hintWordDE: gameWords.hintWordDE, hintWordEN: gameWords.hintWordEN,
                players: assignedPlayers, startingPlayerName, giveImposterHint,
                timerDuration, rolesConfig, gameMode,
            };

            setGameData(newGameData);
            setGameState(GameState.Reveal);
            
        } catch (error: any) {
            console.error(error);
            const detail = error.message.startsWith('apiError:') ? error.message.substring(9) : t('unknownError');
            setError(t('apiErrorDetailed', detail));
            setGameState(GameState.Setup);
        } finally {
            setIsLoading(false);
        }
    }, [playerNames, numberOfImposters, selectedCategories, wordHistory, giveImposterHint, rolesConfig, gameMode, t, manualSecretWord, manualHintWord, forceImposterMode, isTobiModeEnabled]);

    const handleWordRevealed = () => {
        if (!gameData) return;
        if (revealIndex < gameData.players.length - 1) {
            setRevealIndex(revealIndex + 1);
        } else {
            setGameState(GameState.Discussion);
        }
    };
    
    const handleTobiDecision = (decision: TobiDecision) => {
        if (!gameData) return;

        if (decision === 'normal') {
            handleWordRevealed();
            return;
        }

        const newRole: Role = decision === 'all_innocent' ? 'Innocent' : 'Imposter';
        const newPlayers = gameData.players.map(p => ({
            ...p,
            role: newRole,
            isImposter: decision === 'all_imposters',
            word: gameData.secretWordDE
        }));

        setGameData({ ...gameData, players: newPlayers });
        setGameState(GameState.Result);
    };

    const handleSpyDecision = (decision: SpyDecision) => {
        if (!gameData) return;
    
        if (decision === 'use') {
            const spyPlayer = gameData.players.find(p => p.role === 'Spy');
            if (!spyPlayer) return;

            const otherPlayers = gameData.players.filter(p => p.id !== spyPlayer.id);
            if (otherPlayers.length > 0) {
                const targetPlayer = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
                
                const newPlayers = gameData.players.map(p => {
                    if (p.id === spyPlayer.id) {
                        return { ...p, spyTarget: { name: targetPlayer.name, role: targetPlayer.role } };
                    }
                    return p;
                });
                setGameData({ ...gameData, players: newPlayers });
            }
        }
        // No "else" needed. The RevealScreen handles showing a confirmation and the user proceeds from there.
    };

    const handleStartVoting = () => {
        setGameState(GameState.Voting);
    };

    const handleConfirmVote = (votedPlayerId: string | null) => {
        if (!gameData) return;

        let winnerText = '';
        const eliminatedPlayer = votedPlayerId ? gameData.players.find(p => p.id === votedPlayerId) : null;
        
        if (eliminatedPlayer) { // A player was voted out
            if (eliminatedPlayer.role === 'Jester') {
                winnerText = t('jesterWins');
            } else if (eliminatedPlayer.isImposter) {
                winnerText = t('innocentsWin');
            } else { // Innocent, Accomplice, Spy, Blank voted out
                winnerText = t('impostersWin');
            }
        } else { // No one was voted out (e.g., tie or time up)
             winnerText = t('impostersWin');
        }
        
        const newGameData: GameData = { ...gameData, eliminatedPlayerId: votedPlayerId, winner: winnerText };
        setGameData(newGameData);
        setGameState(GameState.Result);
    };
    
    const handlePlayAgain = () => {
        resetGameConfig();
        setGameState(GameState.Setup);
    };

    const handleGoHome = () => {
        resetGameConfig();
        setGameState(GameState.Home);
    };

    const handleTitleClick = () => {
        if (playerNames[0]?.trim().toLowerCase() === 'cosinus') {
            const newClickCount = titleClickCount + 1;
            setTitleClickCount(newClickCount);
            if (newClickCount >= 5) {
                setIsSecretMenuOpen(true);
                setTitleClickCount(0); // Reset after opening
            }
        }
    };

    // --- Render Logic ---

    const renderContent = () => {
        if (isLoading && gameState !== GameState.Generating) {
            return (
                <div className="flex flex-col items-center justify-center h-screen">
                    <LoadingSpinner />
                </div>
            );
        }

        switch (gameState) {
            case GameState.Home:
                return <HomeScreen 
                    onPlayLocally={() => { resetGameConfig(); setGameState(GameState.Setup); }}
                    t={t}
                />;

            case GameState.Setup:
                return <SetupScreen
                    playerNames={playerNames} 
                    setPlayerNames={setPlayerNames}
                    numberOfImposters={numberOfImposters} setNumberOfImposters={setNumberOfImposters}
                    categories={CATEGORIES[language]} 
                    selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories}
                    customCategories={customCategories} setCustomCategories={setCustomCategories}
                    giveImposterHint={giveImposterHint} setGiveImposterHint={setGiveImposterHint}
                    timerDuration={timerDuration} setTimerDuration={setTimerDuration}
                    onStartGame={handleStartGame} error={error}
                    language={language} t={t}
                    gameMode={gameMode} setGameMode={setGameMode}
                    rolesConfig={rolesConfig} setRolesConfig={setRolesConfig}
                />;
            
            case GameState.Reveal:
                if (!gameData) return <LoadingSpinner />;
                const currentPlayer = gameData.players[revealIndex];
                const isTobiTurn = isTobiModeEnabled && revealIndex === 0 && currentPlayer.name.trim().toLowerCase().includes('tobi');
                const isSpyTurn = currentPlayer.role === 'Spy';

                return <RevealScreen
                    player={currentPlayer}
                    onNext={handleWordRevealed}
                    isLastPlayer={revealIndex === gameData.players.length - 1}
                    language={language} t={t}
                    secretWordDE={gameData.secretWordDE} secretWordEN={gameData.secretWordEN}
                    hintWordDE={gameData.hintWordDE} hintWordEN={gameData.hintWordEN}
                    giveImposterHint={gameData.giveImposterHint}
                    isTobiTurn={isTobiTurn}
                    onTobiDecision={handleTobiDecision}
                    isSpyTurn={isSpyTurn}
                    onSpyDecision={handleSpyDecision}
                 />;

            case GameState.Discussion:
                 if (!gameData) return <LoadingSpinner />;
                 return <GameScreen category={gameData.category} timerDuration={gameData.timerDuration} onStartVoting={handleStartVoting} startingPlayerName={gameData.startingPlayerName} t={t} />;
            
            case GameState.Voting:
                if (!gameData) return <LoadingSpinner />;
                return <VotingScreen players={gameData.players} onVote={handleConfirmVote} t={t} />;

            case GameState.Result:
                if (!gameData) return <LoadingSpinner />;
                return <ResultScreen 
                    players={gameData.players} 
                    secretWord={gameData.secretWordDE} 
                    hintWord={gameData.hintWordDE} 
                    giveImposterHint={gameData.giveImposterHint} 
                    onPlayAgain={handlePlayAgain} 
                    t={t} 
                    language={language} 
                    eliminatedPlayerId={gameData.eliminatedPlayerId ?? null}
                    winner={gameData.winner ?? ''}
                />;
            
            case GameState.Generating:
                 return (
                    <div className="flex flex-col items-center justify-center min-h-[400px]">
                        <LoadingSpinner />
                        <p className="mt-4 text-xl text-cyan-300 animate-pulse">{t('generatingWords')}</p>
                    </div>
                );

            default:
                return <p>Error: Unbekannter Spielstatus. State: {gameState}</p>;
        }
    };
    
    const showBackButton = gameState !== GameState.Home && gameState !== GameState.Generating;

    return (
        <div className="container mx-auto p-4 flex flex-col items-center min-h-screen justify-center font-sans">
             <div className="absolute top-4 right-4 z-10">
                <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
            </div>
             {showBackButton && 
                    <button onClick={handleGoHome} className="absolute top-4 left-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors z-10" aria-label="Zurück zum Hauptmenü">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    </button>
                }
             <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} language={language} setLanguage={setLanguage} t={t} />
             <SecretSettingsModal
                isOpen={isSecretMenuOpen}
                onClose={() => setIsSecretMenuOpen(false)}
                t={t}
                isTobiModeEnabled={isTobiModeEnabled}
                setIsTobiModeEnabled={setIsTobiModeEnabled}
                manualSecretWord={manualSecretWord}
                setManualSecretWord={setManualSecretWord}
                manualHintWord={manualHintWord}
                setManualHintWord={setManualHintWord}
                forceImposterMode={forceImposterMode}
                setForceImposterMode={setForceImposterMode}
             />

            <div className="w-full max-w-lg">
                 <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 tracking-wider uppercase cursor-pointer select-none" onClick={handleTitleClick}>
                        {t('imposterSpiel')}
                    </h1>
                </header>
                <main>
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default App;