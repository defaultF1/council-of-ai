// useDebate hook - Manages debate state

import { useState, useCallback, useRef } from 'react';
import { type DebateSession, type ModelResponse, type DebateMessage, type FinalVerdict } from '../types';
import { DEBATE_STAGES, type DebateStage, MODEL_ORDER } from '../styles/theme';
import { runDebate, continueDebate, type DebateCallbacks } from '../services/debateOrchestrator';
import { saveSession, getSession } from '../services/storage';
import { useSettings } from './useSettings';

export interface UseDebateReturn {
    session: DebateSession | null;
    stage: DebateStage;
    isLoading: boolean;
    error: string | null;
    initialResponses: ModelResponse[];
    debateMessages: DebateMessage[];
    verdict: FinalVerdict | null;

    startDebate: (query: string) => Promise<void>;
    continueDiscussion: (additionalContext?: string) => Promise<void>;
    loadSession: (sessionId: string) => void;
    reset: () => void;
}

export function useDebate(): UseDebateReturn {
    const { settings } = useSettings();
    const [session, setSession] = useState<DebateSession | null>(null);
    const [stage, setStage] = useState<DebateStage>(DEBATE_STAGES.INITIAL);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [initialResponses, setInitialResponses] = useState<ModelResponse[]>([]);
    const [debateMessages, setDebateMessages] = useState<DebateMessage[]>([]);
    const [verdict, setVerdict] = useState<FinalVerdict | null>(null);

    const sessionRef = useRef<DebateSession | null>(null);

    // Keep session ref in sync
    sessionRef.current = session;

    const reset = useCallback(() => {
        setSession(null);
        setStage(DEBATE_STAGES.INITIAL);
        setIsLoading(false);
        setError(null);
        setInitialResponses([]);
        setDebateMessages([]);
        setVerdict(null);
        sessionRef.current = null;
    }, []);

    // Create callbacks that always use latest state
    const getCallbacks = useCallback((): DebateCallbacks => ({
        onStageChange: (newStage) => {
            setStage(newStage);
        },
        onInitialResponse: (modelId, content) => {
            setInitialResponses(prev => {
                const existing = prev.find(r => r.modelId === modelId);
                if (existing) {
                    return prev.map(r => r.modelId === modelId
                        ? { ...r, content, isLoading: false }
                        : r
                    );
                }
                return [...prev, { modelId, content, timestamp: new Date() }];
            });
        },
        onDebateMessage: (message) => {
            setDebateMessages(prev => [...prev, message]);
        },
        onError: (modelId, errorMsg) => {
            setInitialResponses(prev => prev.map(r =>
                r.modelId === modelId
                    ? { ...r, error: errorMsg, isLoading: false }
                    : r
            ));
        },
        onComplete: (finalVerdict) => {
            setVerdict(finalVerdict);
            setSession(prev => {
                if (prev) {
                    const updated = { ...prev, verdict: finalVerdict, isComplete: true };
                    saveSession(updated);
                    return updated;
                }
                return prev;
            });
        }
    }), []);

    const startDebate = useCallback(async (query: string) => {
        reset();
        setIsLoading(true);
        setError(null);

        // Initialize loading states for all models
        const activeModels = settings.activeModels.length > 0
            ? settings.activeModels
            : MODEL_ORDER;

        setInitialResponses(
            activeModels.map(modelId => ({
                modelId,
                content: '',
                timestamp: new Date(),
                isLoading: true
            }))
        );

        // Demo mode if no API key is configured (either OpenRouter or direct)
        const hasDirectKeys = settings.providerKeys && (
            settings.providerKeys.anthropic ||
            settings.providerKeys.openai ||
            settings.providerKeys.google ||
            settings.providerKeys.xai ||
            settings.providerKeys.deepseek
        );
        const demoMode = !settings.apiKey && !hasDirectKeys;

        try {
            const newSession = await runDebate(
                query,
                {
                    settings,  // Pass full settings instead of just apiKey
                    models: activeModels,
                    maxRounds: settings.maxRounds,
                    demoMode
                },
                getCallbacks()
            );

            sessionRef.current = newSession;
            setSession(newSession);
            saveSession(newSession);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    }, [settings, reset, getCallbacks]);

    const continueDiscussion = useCallback(async (additionalContext?: string) => {
        const currentSession = sessionRef.current;
        if (!currentSession) {
            console.log('No session to continue');
            return;
        }

        console.log('Continuing debate with session:', currentSession.id);
        setIsLoading(true);
        setError(null);
        setStage(DEBATE_STAGES.DEBATE);

        // Demo mode if no API key is configured (either OpenRouter or direct)
        const hasDirectKeys = settings.providerKeys && (
            settings.providerKeys.anthropic ||
            settings.providerKeys.openai ||
            settings.providerKeys.google ||
            settings.providerKeys.xai ||
            settings.providerKeys.deepseek
        );
        const demoMode = !settings.apiKey && !hasDirectKeys;

        try {
            const updatedSession = await continueDebate(
                currentSession,
                additionalContext,
                {
                    settings,  // Pass full settings instead of just apiKey
                    models: currentSession.activeModels,
                    maxRounds: 1,
                    demoMode
                },
                getCallbacks()
            );

            sessionRef.current = updatedSession;
            setSession({ ...updatedSession });
            saveSession(updatedSession);
        } catch (err) {
            console.error('Continue debate error:', err);
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    }, [settings, getCallbacks]);

    const loadSession = useCallback((sessionId: string) => {
        const loaded = getSession(sessionId);
        if (loaded) {
            setSession(loaded);
            sessionRef.current = loaded;
            setStage(loaded.stage);
            setInitialResponses(loaded.initialResponses);
            setDebateMessages(loaded.debateMessages);
            setVerdict(loaded.verdict || null);
            setError(null);
        }
    }, []);

    return {
        session,
        stage,
        isLoading,
        error,
        initialResponses,
        debateMessages,
        verdict,
        startDebate,
        continueDiscussion,
        loadSession,
        reset
    };
}
