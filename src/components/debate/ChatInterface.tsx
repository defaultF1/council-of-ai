import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Send, MessageCircle, StopCircle, RefreshCw, User, ArrowDown } from 'lucide-react';
import type { DebateMessage as DebateMessageType } from '../../types';
import { AI_MODELS, type AIModelId } from '../../styles/theme';
import './ChatInterface.css';

interface UserMessage {
    id: string;
    content: string;
    timestamp: Date;
    isUser: true;
}

type ChatMessage = DebateMessageType | UserMessage;

interface ChatInterfaceProps {
    messages: DebateMessageType[];
    userMessages?: UserMessage[];
    isLoading?: boolean;
    currentModelId?: AIModelId;
    onUserMessage?: (message: string) => void;
    onEndDebate?: () => void;
    onRestartDebate?: () => void;
    isUserInputEnabled?: boolean;
    isDebateComplete?: boolean;
}

export function ChatInterface({
    messages,
    userMessages = [],
    isLoading = false,
    currentModelId,
    onUserMessage,
    onEndDebate,
    onRestartDebate,
    isUserInputEnabled = false,
    isDebateComplete = false
}: ChatInterfaceProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [userInput, setUserInput] = useState('');
    const [showEndConfirm, setShowEndConfirm] = useState(false);
    const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Combine AI and user messages, sort by timestamp
    const allMessages: ChatMessage[] = [...messages, ...userMessages].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Handle scroll events to detect when user scrolls up
    const handleScroll = useCallback(() => {
        if (!messagesContainerRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
        const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;

        setIsUserScrolledUp(!isAtBottom);
        setShowScrollButton(!isAtBottom && allMessages.length > 3);
    }, [allMessages.length]);

    // Scroll to bottom function
    const scrollToBottom = useCallback(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
            setIsUserScrolledUp(false);
            setShowScrollButton(false);
        }
    }, []);

    // Only auto-scroll when user is at bottom OR when new messages arrive while loading
    useEffect(() => {
        if (isExpanded && messagesEndRef.current && !isUserScrolledUp) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [allMessages.length, isExpanded, isUserScrolledUp]);

    const handleSendMessage = () => {
        if (userInput.trim() && onUserMessage) {
            console.log('ChatInterface: sending user message:', userInput.trim());
            onUserMessage(userInput.trim());
            setUserInput('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleEndDebate = () => {
        setShowEndConfirm(false);
        if (onEndDebate) {
            onEndDebate();
        }
    };

    const formatTime = (date: Date) => {
        return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const previewMessages = messages.slice(-2);

    return (
        <div className={`chat-interface ${isExpanded ? 'chat-expanded-view' : ''}`}>
            {/* Header - Always visible */}
            <div className="chat-header">
                <button
                    className="chat-header-toggle"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="chat-header-left">
                        <MessageCircle size={18} />
                        <span className="chat-title">Live Discussion</span>
                        <span className="chat-count">{allMessages.length} messages</span>
                    </div>
                    <div className="chat-header-right">
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                </button>

                {/* Action buttons in header */}
                {isExpanded && !isDebateComplete && (
                    <div className="chat-header-actions">
                        <button
                            className="end-debate-btn"
                            onClick={() => setShowEndConfirm(true)}
                            title="End this debate"
                        >
                            <StopCircle size={16} />
                            <span>End Debate</span>
                        </button>
                    </div>
                )}

                {isExpanded && isDebateComplete && onRestartDebate && (
                    <div className="chat-header-actions">
                        <button
                            className="restart-debate-btn"
                            onClick={onRestartDebate}
                            title="Restart this debate"
                        >
                            <RefreshCw size={16} />
                            <span>Restart Debate</span>
                        </button>
                    </div>
                )}
            </div>

            {/* End Debate Confirmation Modal */}
            <AnimatePresence>
                {showEndConfirm && (
                    <motion.div
                        className="end-confirm-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="end-confirm-modal"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <h3>End This Debate?</h3>
                            <p>The AI Council will announce the final verdict based on the discussion so far.</p>
                            <div className="end-confirm-actions">
                                <button className="confirm-yes" onClick={handleEndDebate}>
                                    Yes, Announce Verdict
                                </button>
                                <button className="confirm-no" onClick={() => setShowEndConfirm(false)}>
                                    No, Continue
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Preview Mode - Collapsed */}
            {!isExpanded && messages.length > 0 && (
                <div className="chat-preview">
                    {previewMessages.map((msg) => (
                        <div key={msg.id} className="preview-message">
                            <span
                                className="preview-avatar"
                                style={{ backgroundColor: AI_MODELS[msg.modelId].bgColor }}
                            >
                                {AI_MODELS[msg.modelId].iconImage ? (
                                    <img src={AI_MODELS[msg.modelId].iconImage} alt={AI_MODELS[msg.modelId].name} className="avatar-img" />
                                ) : (
                                    AI_MODELS[msg.modelId].icon
                                )}
                            </span>
                            <span className="preview-name" style={{ color: AI_MODELS[msg.modelId].color }}>
                                {AI_MODELS[msg.modelId].name}:
                            </span>
                            <span className="preview-text">
                                {msg.content.slice(0, 80)}...
                            </span>
                        </div>
                    ))}
                    <div className="preview-more">
                        Click to expand the full conversation...
                    </div>
                </div>
            )}

            {/* Expanded Mode - Full Chat with WhatsApp-style bubbles */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="chat-body"
                    >
                        <div
                            className="chat-messages"
                            ref={messagesContainerRef}
                            onScroll={handleScroll}
                        >
                            {allMessages.map((msg) => {
                                const isUser = 'isUser' in msg && msg.isUser;

                                if (isUser) {
                                    // User message - right side
                                    return (
                                        <div key={msg.id} className="message-wrapper message-user">
                                            <div className="message-bubble user-bubble">
                                                <div className="message-header">
                                                    <span className="message-sender user-sender">You</span>
                                                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                                                </div>
                                                <div className="message-content">{msg.content}</div>
                                            </div>
                                            <div className="message-avatar user-avatar">
                                                <User size={16} />
                                            </div>
                                        </div>
                                    );
                                } else {
                                    // AI message - left side
                                    const aiMsg = msg as DebateMessageType;
                                    const model = AI_MODELS[aiMsg.modelId];
                                    return (
                                        <div key={aiMsg.id} className="message-wrapper message-ai">
                                            <div
                                                className="message-avatar ai-avatar"
                                                style={{ backgroundColor: model.iconImage ? 'transparent' : model.bgColor }}
                                            >
                                                {model.iconImage ? (
                                                    <img src={model.iconImage} alt={model.name} className="avatar-img" />
                                                ) : (
                                                    model.icon
                                                )}
                                            </div>
                                            <div
                                                className="message-bubble ai-bubble"
                                                style={{ borderColor: model.color }}
                                            >
                                                <div className="message-header">
                                                    <span
                                                        className="message-sender"
                                                        style={{ color: model.color }}
                                                    >
                                                        {model.name}
                                                    </span>
                                                    {aiMsg.round && (
                                                        <span className="message-round">Round {aiMsg.round}</span>
                                                    )}
                                                    <span className="message-time">{formatTime(aiMsg.timestamp)}</span>
                                                </div>
                                                <div className="message-content">{aiMsg.content}</div>
                                                {aiMsg.mentionedModels && aiMsg.mentionedModels.length > 0 && (
                                                    <div className="message-mentions">
                                                        {aiMsg.mentionedModels.map(id => (
                                                            <span
                                                                key={id}
                                                                className="mention-tag"
                                                                style={{
                                                                    backgroundColor: AI_MODELS[id].bgColor,
                                                                    color: AI_MODELS[id].color
                                                                }}
                                                            >
                                                                @{AI_MODELS[id].name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                }
                            })}

                            {/* Typing indicator */}
                            {isLoading && currentModelId && (
                                <div className="message-wrapper message-ai">
                                    <div
                                        className="message-avatar ai-avatar"
                                        style={{ backgroundColor: AI_MODELS[currentModelId].iconImage ? 'transparent' : AI_MODELS[currentModelId].bgColor }}
                                    >
                                        {AI_MODELS[currentModelId].iconImage ? (
                                            <img src={AI_MODELS[currentModelId].iconImage} alt={AI_MODELS[currentModelId].name} className="avatar-img" />
                                        ) : (
                                            AI_MODELS[currentModelId].icon
                                        )}
                                    </div>
                                    <div className="message-bubble ai-bubble typing-bubble">
                                        <span className="typing-dot"></span>
                                        <span className="typing-dot"></span>
                                        <span className="typing-dot"></span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Scroll to Bottom Button */}
                        <AnimatePresence>
                            {showScrollButton && (
                                <motion.button
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="scroll-to-bottom-btn"
                                    onClick={scrollToBottom}
                                    title="Scroll to latest messages"
                                >
                                    <ArrowDown size={18} />
                                </motion.button>
                            )}
                        </AnimatePresence>

                        {isUserInputEnabled && !isDebateComplete && (
                            <div className="chat-input-area">
                                <textarea
                                    ref={inputRef}
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Add your thoughts to the discussion..."
                                    className="chat-textarea"
                                    rows={1}
                                    disabled={isLoading}
                                />
                                <button
                                    className="chat-send-btn"
                                    onClick={handleSendMessage}
                                    disabled={!userInput.trim() || isLoading}
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
