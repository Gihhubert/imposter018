import React from 'react';
import { Button } from './Button';
import { Card } from './Card';

interface HomeScreenProps {
    onPlayLocally: () => void;
    t: (key: any, ...args: any[]) => string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onPlayLocally, t }) => {
    
    return (
        <div className="animate-fade-in space-y-6">
            <Card>
                 <div className="space-y-4">
                    <Button onClick={onPlayLocally}>
                        {t('playLocally')}
                    </Button>
                </div>
            </Card>
        </div>
    );
};