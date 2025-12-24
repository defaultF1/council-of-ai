// useSettings hook - Manages app settings

import { useState, useCallback } from 'react';
import { type AppSettings, DEFAULT_SETTINGS } from '../types';
import { loadSettings, saveSettings } from '../services/storage';

export interface UseSettingsReturn {
    settings: AppSettings;
    updateSettings: (updates: Partial<AppSettings>) => void;
    resetSettings: () => void;
    hasApiKey: boolean;
}

export function useSettings(): UseSettingsReturn {
    const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

    const updateSettings = useCallback((updates: Partial<AppSettings>) => {
        setSettings(prev => {
            const newSettings = { ...prev, ...updates };
            saveSettings(newSettings);
            return newSettings;
        });
    }, []);

    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS);
        saveSettings(DEFAULT_SETTINGS);
    }, []);

    return {
        settings,
        updateSettings,
        resetSettings,
        hasApiKey: !!settings.apiKey
    };
}
