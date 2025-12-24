import { motion } from 'framer-motion';
import { Trophy, CheckCircle2 } from 'lucide-react';
import { Card, Badge } from '../ui';
import { AI_MODELS } from '../../styles/theme';
import { type FinalVerdict as FinalVerdictType } from '../../types';
import './FinalVerdict.css';

interface FinalVerdictProps {
    verdict: FinalVerdictType;
    className?: string;
}

export function FinalVerdict({ verdict, className }: FinalVerdictProps) {
    const winner = AI_MODELS[verdict.winnerId];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={className}
        >
            <Card variant="elevated" padding="lg" className="final-verdict">
                <div className="verdict-header">
                    <div className="verdict-trophy">
                        <Trophy size={32} />
                    </div>
                    <div className="verdict-title">
                        <h3>Final Verdict</h3>
                        <p>The Council has reached a consensus</p>
                    </div>
                </div>

                <div className="verdict-winner">
                    <div
                        className="winner-card"
                        style={{
                            '--model-color': winner.color,
                            '--model-bg': winner.bgColor
                        } as React.CSSProperties}
                    >
                        <div className="winner-header">
                            <span className="winner-icon">{winner.icon}</span>
                            <div className="winner-info">
                                <span className="winner-name">{winner.name}</span>
                                <Badge modelId={verdict.winnerId} size="sm">Best Answer</Badge>
                            </div>
                        </div>
                        <div className="winner-response">
                            {verdict.winnerResponse}
                        </div>
                    </div>
                </div>

                {verdict.summary && (
                    <div className="verdict-summary">
                        <h4>Summary</h4>
                        <p>{verdict.summary}</p>
                    </div>
                )}

                <div className="verdict-support">
                    <h4>Council Agreement</h4>
                    <div className="support-list">
                        {verdict.supportingStatements.map(({ modelId, statement, agrees }) => {
                            const model = AI_MODELS[modelId];
                            return (
                                <motion.div
                                    key={modelId}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="support-item"
                                    style={{ '--model-color': model.color } as React.CSSProperties}
                                >
                                    <div className="support-header">
                                        <span className="support-icon">{model.icon}</span>
                                        <span className="support-name">{model.name}</span>
                                        {agrees && (
                                            <span className="support-agrees">
                                                <CheckCircle2 size={14} />
                                                Agrees
                                            </span>
                                        )}
                                    </div>
                                    <p className="support-statement">{statement}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}
