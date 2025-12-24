// Storage Service - LocalStorage for persistence

import { type DebateSession, type ChatHistoryItem, type AppSettings, DEFAULT_SETTINGS } from '../types';
import { AI_MODELS } from '../styles/theme';

const STORAGE_KEYS = {
    SESSIONS: 'ai_council_sessions',
    SETTINGS: 'ai_council_settings',
    ACTIVE_SESSION: 'ai_council_active_session'
};

// Generate unique ID
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Sessions
export function saveSessions(sessions: DebateSession[]): void {
    try {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    } catch (error) {
        console.error('Failed to save sessions:', error);
    }
}

export function loadSessions(): DebateSession[] {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.SESSIONS);
        if (!data) return [];

        const sessions = JSON.parse(data);
        // Restore dates
        return sessions.map((s: DebateSession) => ({
            ...s,
            createdAt: new Date(s.createdAt),
            updatedAt: new Date(s.updatedAt),
            initialResponses: s.initialResponses.map(r => ({
                ...r,
                timestamp: new Date(r.timestamp)
            })),
            debateMessages: s.debateMessages.map(m => ({
                ...m,
                timestamp: new Date(m.timestamp)
            }))
        }));
    } catch (error) {
        console.error('Failed to load sessions:', error);
        return [];
    }
}

export function saveSession(session: DebateSession): void {
    const sessions = loadSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);

    if (existingIndex >= 0) {
        sessions[existingIndex] = session;
    } else {
        sessions.unshift(session);
    }

    // Keep only last 50 sessions
    saveSessions(sessions.slice(0, 50));
}

export function deleteSession(id: string): void {
    const sessions = loadSessions();
    saveSessions(sessions.filter(s => s.id !== id));
}

export function getSession(id: string): DebateSession | undefined {
    const sessions = loadSessions();
    return sessions.find(s => s.id === id);
}

// Convert sessions to history items for sidebar
export function getHistoryItems(): ChatHistoryItem[] {
    const sessions = loadSessions();

    return sessions.map(session => ({
        id: session.id,
        query: session.query.slice(0, 50) + (session.query.length > 50 ? '...' : ''),
        preview: session.verdict
            ? `Winner: ${AI_MODELS[session.verdict.winnerId].name}`
            : `Stage: ${session.stage}`,
        createdAt: session.createdAt,
        isComplete: session.isComplete,
        winnerId: session.verdict?.winnerId
    }));
}

// Active session
export function setActiveSessionId(id: string | undefined): void {
    if (id) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, id);
    } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    }
}

export function getActiveSessionId(): string | undefined {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION) || undefined;
}

// Settings
export function saveSettings(settings: AppSettings): void {
    try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
        console.error('Failed to save settings:', error);
    }
}

export function loadSettings(): AppSettings {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (!data) return DEFAULT_SETTINGS;
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    } catch (error) {
        console.error('Failed to load settings:', error);
        return DEFAULT_SETTINGS;
    }
}
