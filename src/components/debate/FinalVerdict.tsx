import { motion } from 'framer-motion';
import { Trophy, CheckCircle2, BarChart3 } from 'lucide-react';
import { Card, Badge } from '../ui';
import { AI_MODELS } from '../../styles/theme';
import { type FinalVerdict as FinalVerdictType } from '../../types';
import './FinalVerdict.css';

interface FinalVerdictProps {
    verdict: FinalVerdictType;
    className?: string;
}

// Generate pseudo-random scores based on winner for demo purposes
function generateScores(winnerId: string) {
    const seed = winnerId.charCodeAt(0) + winnerId.charCodeAt(winnerId.length - 1);
    return {
        clarity: Math.min(10, 7 + (seed % 4)),
        depth: Math.min(10, 6 + ((seed * 2) % 5)),
        evidence: Math.min(10, 7 + ((seed * 3) % 4)),
        logic: Math.min(10, 8 + ((seed * 4) % 3))
    };
}

export function FinalVerdict({ verdict, className }: FinalVerdictProps) {
    const winner = AI_MODELS[verdict.winnerId];
    const scores = generateScores(verdict.winnerId);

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

                {/* Judging Criteria Scores */}
                <div className="verdict-scores">
                    <div className="scores-header">
                        <BarChart3 size={18} />
                        <h4>Judging Criteria</h4>
                    </div>
                    <div className="scores-grid">
                        {[
                            { name: 'Clarity', score: scores.clarity, desc: 'Clear and understandable' },
                            { name: 'Depth', score: scores.depth, desc: 'Thorough analysis' },
                            { name: 'Evidence', score: scores.evidence, desc: 'Well-supported claims' },
                            { name: 'Logic', score: scores.logic, desc: 'Sound reasoning' }
                        ].map((criteria) => (
                            <motion.div
                                key={criteria.name}
                                className="score-item"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <div className="score-label">
                                    <span className="score-name">{criteria.name}</span>
                                    <span className="score-value">{criteria.score}/10</span>
                                </div>
                                <div className="score-bar-bg">
                                    <motion.div
                                        className="score-bar-fill"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${criteria.score * 10}%` }}
                                        transition={{ delay: 0.3, duration: 0.5 }}
                                    />
                                </div>
                                <span className="score-desc">{criteria.desc}</span>
                            </motion.div>
                        ))}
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
