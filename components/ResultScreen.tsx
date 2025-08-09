import React from 'react';
import { Player } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { ROLES } from '../constants';
import { Language } from '../translations';

interface ResultScreenProps {
    players: Player[];
    secretWord: string;
    hintWord: string;
    giveImposterHint: boolean;
    onPlayAgain: () => void;
    t: (key: any, ...args: any[]) => string;
    language: Language;
    winner: string;
    eliminatedPlayerId: string | null;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ players, secretWord, hintWord, giveImposterHint, onPlayAgain, t, language, winner, eliminatedPlayerId }) => {
    
    const eliminatedPlayer = eliminatedPlayerId ? players.find(p => p.id === eliminatedPlayerId) : null;
    
    const getRoleStyling = (role: Player['role']) => {
        switch(role) {
            case 'Imposter': return 'text-red-400 border-red-500/50';
            case 'Jester': return 'text-purple-400 border-purple-500/50';
            case 'Spy': return 'text-yellow-400 border-yellow-500/50';
            case 'Accomplice': return 'text-orange-400 border-orange-500/50';
            default: return 'text-green-400 border-green-500/50';
        }
    }

    return (
        <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
            <h2 className="text-4xl font-bold text-cyan-400">
                {t('resolution')}
            </h2>

            <Card className="w-full max-w-md bg-gray-900 border-2 border-yellow-500">
                 <div className="p-2 text-center">
                     {eliminatedPlayer ? (
                         <p className="text-xl text-white mb-2">{t('playerVotedOut', eliminatedPlayer.name)}</p>
                     ) : (
                        <p className="text-xl text-white mb-2">{t('tieVote')}</p>
                     )}
                     <p className="text-2xl font-bold text-yellow-400 animate-pulse">{winner}</p>
                 </div>
            </Card>
            
            <Card className="w-full max-w-md bg-gray-900 border-gray-600">
                <div className="space-y-3 text-center p-2">
                     <p className="text-lg text-gray-300">
                        {t('theWordWas')}{' '}
                        <span className="font-bold text-cyan-300 text-2xl block">{secretWord}</span>
                    </p>
                    {giveImposterHint && hintWord && (
                         <p className="text-gray-400">{t('imposterHint')}: <span className="font-bold text-yellow-400 block">{hintWord}</span></p>
                    )}
                </div>
            </Card>

            <div className="w-full max-w-lg space-y-3">
                <h3 className="text-xl font-semibold text-white">{t('playersAndRoles')}</h3>
                {players.map(player => {
                    const isEliminated = player.id === eliminatedPlayerId;
                    return (
                        <div key={player.id} className={`bg-gray-800 p-4 rounded-lg border-l-4 ${getRoleStyling(player.role)} ${isEliminated ? 'opacity-60 ring-2 ring-red-500' : ''} transition-all`}>
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-xl text-white">{player.name}</span>
                                <span className={`font-semibold text-lg ${getRoleStyling(player.role)}`}>{ROLES[player.role][language].name}</span>
                            </div>
                            <div className="text-left mt-2 pl-1">
                               <p className="text-gray-300 text-sm">
                                   {player.word ? `${t('wordLabel')}: "${player.word}"` : t('noWordReceived')}
                               </p>
                               {player.mission && (
                                    <p className="text-teal-300 text-xs italic mt-1">
                                        {t('missionLabel')}: "{player.mission[language]}"
                                    </p>
                               )}
                               {player.role === 'Spy' && player.spyTarget && (
                                    <p className="text-yellow-300 text-xs italic mt-1">
                                        {t('spyInfo', player.spyTarget.name)}
                                    </p>
                               )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="w-full max-w-xs pt-4">
                <Button onClick={onPlayAgain}>{t('playAgain')}</Button>
            </div>
        </div>
    );
};