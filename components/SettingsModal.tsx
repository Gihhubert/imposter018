
import React from 'react';
import { Card } from './Card';
import { Language } from '../translations';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: any, ...args: any[]) => string;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, language, setLanguage, t }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="w-full max-w-md"
                onClick={e => e.stopPropagation()}
            >
                <Card className="bg-gray-800 border-cyan-500">
                    <h2 className="text-2xl font-bold text-center text-white mb-6">{t('settings')}</h2>
                    
                    <div className="space-y-4">
                        <label className="block text-lg font-medium text-gray-300">{t('language')}</label>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setLanguage('de')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'de' ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('german')}
                            </button>
                            <button
                                onClick={() => setLanguage('en')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'en' ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('english')}
                            </button>
                        </div>
                    </div>
                     <button onClick={onClose} className="w-full mt-8 text-cyan-400 hover:text-cyan-300 text-lg">
                        {t('close')}
                    </button>
                </Card>
            </div>
        </div>
    );
};
