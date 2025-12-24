import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { Card, Badge } from '../ui';
import { AI_MODELS, type AIModelId } from '../../styles/theme';
import { type ModelResponse } from '../../types';
import './ModelCard.css';

interface ModelCardProps {
    response: ModelResponse;
    isWinner?: boolean;
    className?: string;
}

export function ModelCard({ response, isWinner = false, className }: ModelCardProps) {
    const model = AI_MODELS[response.modelId];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={className}
        >
            <Card
                variant="glass"
                padding="md"
                className={clsx('model-card', { 'model-card-winner': isWinner })}
                glowColor={model.color}
                style={{
                    '--model-color': model.color,
                    '--model-bg': model.bgColor
                } as React.CSSProperties}
            >
                <div className="model-card-header">
                    <div className="model-identity">
                        <span className="model-icon">
                            {model.iconImage ? (
                                <img src={model.iconImage} alt={model.name} className="model-icon-img" />
                            ) : (
                                model.icon
                            )}
                        </span>
                        <div className="model-info">
                            <span className="model-name">{model.name}</span>
                            <span className="model-company">{model.company}</span>
                        </div>
                    </div>
                    <Badge modelId={response.modelId} size="sm">
                        {model.fullName}
                    </Badge>
                </div>

                <div className="model-card-content">
                    {response.isLoading ? (
                        <div className="model-loading">
                            <Loader2 size={24} className="loading-spinner" />
                            <span>Thinking...</span>
                        </div>
                    ) : response.error ? (
                        <div className="model-error">
                            <span>⚠️ {response.error}</span>
                        </div>
                    ) : (
                        <div className="model-response">
                            {response.content}
                        </div>
                    )}
                </div>

                {isWinner && (
                    <div className="winner-badge">
                        <span>🏆 Best Answer</span>
                    </div>
                )}
            </Card>
        </motion.div>
    );
}

// Skeleton for loading state
export function ModelCardSkeleton({ modelId }: { modelId: AIModelId }) {
    const model = AI_MODELS[modelId];

    return (
        <Card variant="glass" padding="md" className="model-card model-card-skeleton">
            <div className="model-card-header">
                <div className="model-identity">
                    <span className="model-icon">
                        {model.iconImage ? (
                            <img src={model.iconImage} alt={model.name} className="model-icon-img" />
                        ) : (
                            model.icon
                        )}
                    </span>
                    <div className="model-info">
                        <span className="model-name">{model.name}</span>
                        <span className="model-company">{model.company}</span>
                    </div>
                </div>
            </div>
            <div className="model-card-content">
                <div className="skeleton-lines">
                    <div className="skeleton-line" style={{ width: '100%' }} />
                    <div className="skeleton-line" style={{ width: '85%' }} />
                    <div className="skeleton-line" style={{ width: '70%' }} />
                </div>
            </div>
        </Card>
    );
}
