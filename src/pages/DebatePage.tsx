import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Header } from '../components/layout';
import { Card, Button } from '../components/ui';
import {
    StageIndicator,
    ModelCard,
    ModelCardSkeleton,
    FinalVerdict,
    QueryInput,
    ChatInterface
} from '../components/debate';
import { useDebate, useSettings, useHistory } from '../hooks';
import { DEBATE_STAGES, MODEL_ORDER } from '../styles/theme';
import './DebatePage.css';

interface UserMessage {
    id: string;
    content: string;
    timestamp: Date;
    isUser: true;
}

export function DebatePage() {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session');

    const {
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
    } = useDebate();

    const { settings, hasApiKey } = useSettings();
    const { setActiveSessionId, refreshHistory } = useHistory();

    // Track user messages separately
    const [userMessages, setUserMessages] = useState<UserMessage[]>([]);
    const [debateEnded, setDebateEnded] = useState(false);

    const debateEndRef = useRef<HTMLDivElement>(null);
    const isInitialRef = useRef(true);

    // Load session from URL if provided
    useEffect(() => {
        if (sessionId && isInitialRef.current) {
            loadSession(sessionId);
            setActiveSessionId(sessionId);
            isInitialRef.current = false;
        }
    }, [sessionId, loadSession, setActiveSessionId]);

    // Set debateEnded when loading a session that has a verdict
    useEffect(() => {
        if (session?.isComplete && verdict) {
            setDebateEnded(true);
        }
    }, [session?.isComplete, verdict]);

    // Auto-scroll disabled during debate - let user control scrolling
    // Only scroll once when new messages are first loaded
    const hasScrolledRef = useRef(false);
    useEffect(() => {
        // Only auto-scroll when debate first starts or on initial load
        if (settings.autoScroll && debateEndRef.current && debateMessages.length > 0 && !hasScrolledRef.current) {
            debateEndRef.current.scrollIntoView({ behavior: 'smooth' });
            hasScrolledRef.current = true;
        }
        // Reset scroll flag when debate resets
        if (debateMessages.length === 0) {
            hasScrolledRef.current = false;
        }
    }, [debateMessages.length, settings.autoScroll]);

    // Refresh history when session completes
    useEffect(() => {
        if (session?.isComplete) {
            refreshHistory();
        }
    }, [session?.isComplete, refreshHistory]);

    // Reset user messages when starting new debate


    const handleStartDebate = async (query: string) => {
        reset();
        setUserMessages([]);
        setDebateEnded(false);
        await startDebate(query);
    };

    const handleUserMessage = (message: string) => {
        console.log('User message to debate:', message);

        // Add user message to the list
        const newUserMessage: UserMessage = {
            id: `user-${Date.now()}`,
            content: message,
            timestamp: new Date(),
            isUser: true
        };
        setUserMessages(prev => [...prev, newUserMessage]);

        // Continue the discussion with the user's added context
        continueDiscussion(message);
    };

    const handleEndDebate = () => {
        console.log('User ended the debate');
        setDebateEnded(true);
        // The verdict should already be available or will be generated
    };

    const handleRestartDebate = () => {
        console.log('User restarted the debate');
        setDebateEnded(false);
        // Continue the discussion to restart
        continueDiscussion("Let's continue this discussion from where we left off.");
    };

    const handleNewDebate = () => {
        reset();
        setUserMessages([]);
        setDebateEnded(false);
        setActiveSessionId(undefined);
    };

    const activeModels = settings.activeModels.length > 0 ? settings.activeModels : MODEL_ORDER;
    const showInitialResponses = stage !== DEBATE_STAGES.INITIAL || initialResponses.length > 0;
    const showDebate = debateMessages.length > 0;
    const showVerdict = verdict !== null && debateEnded;

    return (
        <div className="debate-page">
            <Header
                title="Debate Arena"
                subtitle={session ? `"${session.query.slice(0, 50)}${session.query.length > 50 ? '...' : ''}"` : 'Ask the AI Council'}
            />

            <div className="debate-container">
                {/* Stage Indicator */}
                {stage !== DEBATE_STAGES.INITIAL && (
                    <StageIndicator currentStage={stage} className="debate-stages" />
                )}

                {/* Query Input */}
                {stage === DEBATE_STAGES.INITIAL && !isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="debate-input-section"
                    >
                        {!hasApiKey && (
                            <div className="demo-notice">
                                <AlertCircle size={18} />
                                <span>Demo mode active. Add your OpenRouter API key in settings for real AI responses.</span>
                            </div>
                        )}
                        <QueryInput
                            onSubmit={handleStartDebate}
                            isLoading={isLoading}
                            placeholder="What would you like the AI Council to deliberate on?"
                        />
                    </motion.div>
                )}

                {/* Error Display */}
                {error && (
                    <Card variant="outlined" padding="md" className="error-card">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                        <Button variant="ghost" size="sm" onClick={handleNewDebate}>
                            Try Again
                        </Button>
                    </Card>
                )}

                {/* Stage 1: Initial Responses */}
                <AnimatePresence>
                    {showInitialResponses && (
                        <motion.section
                            className="debate-section"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <h2 className="section-title">
                                <span className="section-number">1</span>
                                Opening Arguments
                            </h2>
                            <div className="responses-grid">
                                {activeModels.map((modelId) => {
                                    const response = initialResponses.find(r => r.modelId === modelId);
                                    if (!response) {
                                        return <ModelCardSkeleton key={modelId} modelId={modelId} />;
                                    }
                                    return (
                                        <ModelCard
                                            key={modelId}
                                            response={response}
                                            isWinner={verdict?.winnerId === modelId}
                                        />
                                    );
                                })}
                            </div>
                        </motion.section>
                    )}
                </AnimatePresence>

                {/* Stage 2 & 3: Debate Thread - WhatsApp Style Chat */}
                <AnimatePresence>
                    {showDebate && (
                        <motion.section
                            className="debate-section chat-section"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <h2 className="section-title">
                                <span className="section-number">2</span>
                                Live Discussion
                            </h2>
                            <ChatInterface
                                messages={debateMessages}
                                userMessages={userMessages}
                                isLoading={isLoading && stage === DEBATE_STAGES.DEBATE}
                                currentModelId={activeModels[debateMessages.length % activeModels.length]}
                                onUserMessage={handleUserMessage}
                                onEndDebate={handleEndDebate}
                                onRestartDebate={handleRestartDebate}
                                isUserInputEnabled={debateMessages.length > 0 && !debateEnded}
                                isDebateComplete={debateEnded}
                            />
                        </motion.section>
                    )}
                </AnimatePresence>

                {/* Stage 4: Final Verdict */}
                <AnimatePresence>
                    {showVerdict && (
                        <motion.section
                            className="debate-section verdict-section"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <h2 className="section-title">
                                <span className="section-number">Final</span>
                                Verdict
                            </h2>
                            <FinalVerdict verdict={verdict} />

                            {/* New Debate Button */}
                            <motion.div
                                className="new-debate-section"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <Button
                                    variant="secondary"
                                    onClick={handleNewDebate}
                                    leftIcon={<RefreshCw size={18} />}
                                >
                                    Start New Debate
                                </Button>
                            </motion.div>
                        </motion.section>
                    )}
                </AnimatePresence>

                <div ref={debateEndRef} />
            </div>
        </div>
    );
}
