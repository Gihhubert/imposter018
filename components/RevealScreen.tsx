



import React, { useState, useEffect } from 'react';
import { Player, TobiDecision, SpyDecision } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { Language } from '../translations';
import { ROLES } from '../constants';

interface RevealScreenProps {
    player: Player;
    onNext: () => void;
    isLastPlayer: boolean;
    language: Language;
    t: (key: any, ...args: any[]) => string;
    secretWordDE: string;
    secretWordEN: string;
    hintWordDE: string;
    hintWordEN: string;
    giveImposterHint: boolean;
    isTobiTurn?: boolean;
    onTobiDecision?: (decision: TobiDecision) => void;
    isSpyTurn?: boolean;
    onSpyDecision?: (decision: SpyDecision) => void;
}

export const RevealScreen: React.FC<RevealScreenProps> = ({ 
    player, 
    onNext, 
    isLastPlayer, 
    language,
    t,
    secretWordDE,
    secretWordEN,
    hintWordDE,
    hintWordEN,
    giveImposterHint,
    isTobiTurn,
    onTobiDecision,
    isSpyTurn,
    onSpyDecision,
}) => {
    const [isWordVisible, setIsWordVisible] = useState(false);
    const [isTranslationVisible, setIsTranslationVisible] = useState(false);
    const [spyDecision, setSpyDecision] = useState<SpyDecision | null>(null);


    useEffect(() => {
        // Reset local state when player changes
        setIsWordVisible(false);
        setIsTranslationVisible(false);
        setSpyDecision(null);
    }, [player.id]);

    const handleReveal = () => setIsWordVisible(true);

    const handleNext = () => {
        onNext();
    };
    
    const handleSpyChoice = (decision: SpyDecision) => {
        if (onSpyDecision) {
            onSpyDecision(decision);
        }
        setSpyDecision(decision);
    };

    const renderSpecialTurn = (
        title: string,
        description: string,
        choices: { text: string; onClick: () => void; className?: string, variant?: 'primary' | 'secondary' }[]
    ) => {
        if (!isWordVisible) {
            return (
                <div className="flex flex-col items-center justify-center text-center min-h-[400px]">
                    <Card className="w-full max-w-md text-center p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{player.name}{t('yourTurn')}</h2>
                        <p className="text-gray-400 mt-0 mb-8">{t('lookAway')}</p>
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                        <Button onClick={handleReveal}>
                            {t('revealPower')}
                        </Button>
                    </div>
                </div>
            );
        }
        return (
            <div className="flex flex-col items-center justify-center text-center min-h-[400px] animate-fade-in">
                 <Card className="w-full max-w-md text-center p-8 bg-gray-900 border-yellow-500 border-2">
                    <h2 className="text-3xl font-bold text-yellow-400 mb-4 animate-pulse">{title}</h2>
                    <p className="text-gray-300 mb-8">{description}</p>
                    <div className="flex flex-col space-y-4">
                        {choices.map(choice => (
                             <Button key={choice.text} onClick={choice.onClick} className={choice.className} variant={choice.variant || 'primary'}>
                                {choice.text}
                            </Button>
                        ))}
                    </div>
                </Card>
            </div>
        );
    };

    if (isTobiTurn && onTobiDecision) {
        return renderSpecialTurn(
            t('tobiPower'),
            t('tobiChooseWisely'),
            [
                { text: t('tobiChoiceAllInnocent'), onClick: () => onTobiDecision('all_innocent'), className: 'bg-green-600 hover:bg-green-700' },
                { text: t('tobiChoiceAllImposters'), onClick: () => onTobiDecision('all_imposters'), className: 'bg-red-600 hover:bg-red-700' },
                { text: t('tobiChoiceNormalGame'), onClick: () => onTobiDecision('normal'), variant: 'secondary' }
            ]
        );
    }
    
    const renderSpyChoice = () => {
        // If a spy target has been set, show the result
        if (player.spyTarget) {
            const targetRoleName = ROLES[player.spyTarget.role][language].name;
            const targetRoleColor = player.spyTarget.role === 'Imposter' ? 'text-red-400' : 'text-green-400';

            return (
                <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-fade-in">
                    <p className="text-lg text-yellow-300">
                        {t('spyResult', player.spyTarget.name)} <span className={`font-bold ${targetRoleColor}`}>{targetRoleName}!</span>
                    </p>
                </div>
            )
        }
        
        // If the decision was to skip, show that confirmation
        if (spyDecision === 'skip') {
            return (
                <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-fade-in">
                    <p className="text-lg text-yellow-300">{t('spyChoiceConfirmSkip')}</p>
                </div>
            );
        }

        // Otherwise, show the choice buttons
        return (
             <div className="mt-4 pt-4 border-t border-gray-700 animate-fade-in">
                <h3 className="text-yellow-400 font-bold mb-2">{t('spyPower')}</h3>
                 <div className="space-y-3">
                     <Button onClick={() => handleSpyChoice('use')} variant="primary" className="bg-purple-600 hover:bg-purple-700">
                        {t('spyChoiceUse')}
                    </Button>
                    <Button onClick={() => handleSpyChoice('skip')} variant="secondary">
                        {t('spyChoiceSkip')}
                    </Button>
                 </div>
             </div>
        );
    }


    const isEnglish = language === 'en';
    const translationLangLabel = isEnglish ? 'DE' : 'EN';
    let translatedWord = '';

    if (player?.word) {
        if (player.word === hintWordDE || player.word === hintWordEN) {
             translatedWord = isEnglish ? secretWordDE : secretWordEN;
        } else {
             translatedWord = isEnglish ? secretWordDE : secretWordEN;
        }
    }
    
    const roleName = player ? ROLES[player.role][language].name : '';
    const roleColor = player?.isImposter ? 'text-red-500' : (player?.role === 'Jester' ? 'text-purple-400' : (player?.role === 'Spy' ? 'text-yellow-400' : 'text-green-400'));
    const wordSizeClass = player?.word && player.word.length > 22 ? 'text-3xl' : player?.word && player.word.length > 15 ? 'text-4xl' : 'text-5xl';
    
    return (
        <div className="flex flex-col items-center justify-center text-center min-h-[400px]">
            {!isWordVisible ? (
                <>
                    <Card className="w-full max-w-md text-center p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{player?.name}{t('yourTurn')}</h2>
                        <p className="text-gray-400 mt-0 mb-8">{t('lookAway')}</p>
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                        <Button onClick={handleReveal}>{t('revealWord')}</Button>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center animate-fade-in">
                    <Card className="w-full max-w-md text-center bg-gray-900 border-cyan-500 border-2">
                        <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
                           {player.role === 'Spy' ? '🕵️' : (player.isImposter ? '🕵️' : '😇')} {t('youAre')} {roleName}!
                        </p>
                        <p className="text-gray-400 italic mt-2 mb-4">{t('roleDescription', player.role, language)}</p>

                        <div className="my-4 min-h-[6rem]">
                            {player.word ? (
                                <>
                                    <p className="text-lg text-gray-400">{player.isImposter && giveImposterHint ? t('yourHintIs') : t('yourWordIs')}</p>
                                    <h3 className={`font-bold my-2 text-yellow-400 tracking-widest uppercase whitespace-nowrap ${wordSizeClass}`}>{player.word}</h3>
                                </>
                            ) : (
                                 <p className="text-lg text-gray-400 mt-4">{t('noHint')}</p>
                            )}
                        </div>

                        {player.accompliceTarget && (
                            <p className="text-md text-yellow-300 border-t border-gray-700/50 pt-3 mt-3">{t('accompliceInfo', player.accompliceTarget)}</p>
                        )}
                        
                        {player.mission && (
                            <div className="mt-4 pt-4 border-t border-gray-700/50 text-center animate-fade-in">
                                <h4 className="text-lg font-semibold text-teal-300">{t('yourMissionIs')}</h4>
                                <p className="text-md text-white italic mt-1">"{player.mission[language]}"</p>
                            </div>
                        )}

                        {player.secretMessage && (
                            <p className="text-sm text-red-300 italic border-t border-gray-700 pt-3 mt-3 animate-pulse">"{player.secretMessage}"</p>
                        )}
                        
                        {isSpyTurn && onSpyDecision && renderSpyChoice()}


                        {translatedWord && !isSpyTurn && !player.mission && (
                             <div className="mt-4 pt-4 border-t border-gray-700">
                                <button
                                    onClick={() => setIsTranslationVisible(!isTranslationVisible)}
                                    className="px-3 py-1 text-sm bg-gray-700 text-cyan-300 rounded-full hover:bg-gray-600 transition-colors"
                                >
                                    {isTranslationVisible ? t('hideTranslation') : `${t('showTranslation')} (${translationLangLabel})`}
                                    <span className="ml-2 font-sans">→</span>
                                </button>
                                {isTranslationVisible && (
                                    <p className="text-xl font-bold mt-2 text-yellow-300 tracking-wider uppercase animate-fade-in">
                                        {translatedWord}
                                    </p>
                                )}
                            </div>
                        )}
                        
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                         <Button onClick={handleNext} disabled={isSpyTurn && !spyDecision && !player.spyTarget}>
                            {isLastPlayer ? t('startRound') : t('hideAndContinue')}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};