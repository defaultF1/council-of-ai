// useHistory hook - Manages chat history

import { useState, useEffect, useCallback } from 'react';
import { type ChatHistoryItem } from '../types';
import {
    getHistoryItems,
    deleteSession as deleteStoredSession,
    getActiveSessionId as getStoredActiveSessionId,
    setActiveSessionId as setStoredActiveSessionId
} from '../services/storage';

export interface UseHistoryReturn {
    history: ChatHistoryItem[];
    activeSessionId: string | undefined;
    setActiveSessionId: (id: string | undefined) => void;
    refreshHistory: () => void;
    deleteSession: (id: string) => void;
}

export function useHistory(): UseHistoryReturn {
    const [history, setHistory] = useState<ChatHistoryItem[]>(() => getHistoryItems());
    const [activeSessionId, setActiveSessionIdState] = useState<string | undefined>(() => getStoredActiveSessionId());

    const refreshHistory = useCallback(() => {
        const items = getHistoryItems();
        setHistory(items);
    }, []);

    const setActiveSessionId = useCallback((id: string | undefined) => {
        setActiveSessionIdState(id);
        setStoredActiveSessionId(id);
    }, []);

    const deleteSession = useCallback((id: string) => {
        deleteStoredSession(id);
        if (activeSessionId === id) {
            setActiveSessionId(undefined);
        }
        refreshHistory();
    }, [activeSessionId, setActiveSessionId, refreshHistory]);

    // Load initial data


    // Refresh history periodically
    useEffect(() => {
        const interval = setInterval(refreshHistory, 5000);
        return () => clearInterval(interval);
    }, [refreshHistory]);

    return {
        history,
        activeSessionId,
        setActiveSessionId,
        refreshHistory,
        deleteSession
    };
}
