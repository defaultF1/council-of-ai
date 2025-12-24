import { motion } from 'framer-motion';
import clsx from 'clsx';
import { AI_MODELS, type AIModelId } from '../../styles/theme';
import { type DebateMessage as DebateMessageType } from '../../types';
import { Badge, StatusBadge } from '../ui';
import './DebateMessage.css';

interface DebateMessageProps {
    message: DebateMessageType;
    className?: string;
}

export function DebateMessage({ message, className }: DebateMessageProps) {
    const model = AI_MODELS[message.modelId];

    // Parse @mentions in content
    const renderContent = (content: string) => {
        const mentionRegex = /@(Claude|ChatGPT|Gemini|Grok|DeepSeek)/gi;
        const parts = content.split(mentionRegex);

        return parts.map((part, index) => {
            const modelId = Object.keys(AI_MODELS).find(
                id => AI_MODELS[id as AIModelId].name.toLowerCase() === part.toLowerCase()
            ) as AIModelId | undefined;

            if (modelId) {
                return (
                    <span
                        key={index}
                        className="mention"
                        style={{ color: AI_MODELS[modelId].color }}
                    >
                        @{AI_MODELS[modelId].name}
                    </span>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={clsx('debate-message', className)}
            style={{
                '--model-color': model.color,
                '--model-bg': model.bgColor
            } as React.CSSProperties}
        >
            <div className="message-avatar">
                <span className="avatar-icon">{model.icon}</span>
            </div>

            <div className="message-content">
                <div className="message-header">
                    <span className="message-author" style={{ color: model.color }}>
                        {model.name}
                    </span>
                    <span className="message-round">Round {message.round}</span>
                    {message.agreementWith && (
                        <div className="message-stance">
                            <StatusBadge status="agree" />
                            <span>Agrees with {AI_MODELS[message.agreementWith].name}</span>
                        </div>
                    )}
                    {message.disagreementWith && (
                        <div className="message-stance">
                            <StatusBadge status="disagree" />
                            <span>Challenges {AI_MODELS[message.disagreementWith].name}</span>
                        </div>
                    )}
                </div>

                <div className="message-body">
                    {renderContent(message.content)}
                </div>

                {message.mentionedModels && message.mentionedModels.length > 0 && (
                    <div className="message-mentions">
                        {message.mentionedModels.map(id => (
                            <Badge key={id} modelId={id} size="sm">
                                {AI_MODELS[id].name}
                            </Badge>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

// Typing indicator for when AI is responding
export function TypingIndicator({ modelId }: { modelId: AIModelId }) {
    const model = AI_MODELS[modelId];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="debate-message typing-indicator"
            style={{
                '--model-color': model.color,
                '--model-bg': model.bgColor
            } as React.CSSProperties}
        >
            <div className="message-avatar">
                <span className="avatar-icon">{model.icon}</span>
            </div>
            <div className="message-content">
                <div className="typing-dots">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                </div>
            </div>
        </motion.div>
    );
}
