import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Card } from './Card';

interface GameScreenProps {
    category: string;
    timerDuration: number;
    onStartVoting: () => void;
    startingPlayerName: string;
    t: (key: any, ...args: any[]) => string;
}

const formatTime = (seconds: number): string => {
    if (seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const GameScreen: React.FC<GameScreenProps> = (props) => {
    const { category, timerDuration, onStartVoting, startingPlayerName, t } = props;
    const [timeLeft, setTimeLeft] = useState(timerDuration);
    const [isPaused, setIsPaused] = useState(false);
    
    useEffect(() => {
        setTimeLeft(timerDuration);
        setIsPaused(false);
    }, [timerDuration, startingPlayerName]);
    
    useEffect(() => {
        if (isPaused || timeLeft <= 0) {
             if(timeLeft <= 0) {
                onStartVoting();
             }
             return;
        }
        const intervalId = setInterval(() => {
            setTimeLeft(t => t - 1);
        }, 1000);
        return () => clearInterval(intervalId);
    }, [isPaused, timeLeft, onStartVoting]);


    return (
        <div className="text-center animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-4">{t('discussionRound')}</h2>

            {category && (
                <Card className="my-4 bg-gray-900">
                    <p className="text-gray-400">{t('category')}</p>
                    <p className="text-2xl font-bold text-cyan-400">{category}</p>
                </Card>
            )}

            <div className="my-6">
                <p className="text-lg text-gray-300">
                    <span className="font-bold text-white">{startingPlayerName}</span> {t('startsTheRound')}
                </p>
            </div>

            <div className="my-8">
                <p className="text-gray-400 mb-2">{t('timer')}</p>
                <p className={`text-6xl font-mono font-bold ${timeLeft <= 20 && timeLeft > 0 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                    {formatTime(timeLeft)}
                </p>
                {timeLeft === 0 && <p className="text-yellow-400 mt-2 font-semibold">{t('timeIsUp')}</p>}
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 my-8">
                <Button onClick={() => setIsPaused(!isPaused)} disabled={timeLeft === 0} variant="secondary" className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700">
                    {isPaused ? t('resumeTimer') : t('stopTimer')}
                </Button>
                <Button onClick={onStartVoting} className="w-full sm:w-auto">
                    {t('resolveImposter')}
                </Button>
            </div>
        </div>
    );
};