import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Check, Circle, Loader2 } from 'lucide-react';
import { type DebateStage, DEBATE_STAGES, STAGE_INFO } from '../../styles/theme';
import './StageIndicator.css';

interface StageIndicatorProps {
    currentStage: DebateStage;
    className?: string;
}

const stages = [
    DEBATE_STAGES.OPENING_ARGUMENTS,
    DEBATE_STAGES.DEBATE,
    DEBATE_STAGES.CONVERGENCE,
    DEBATE_STAGES.VERDICT
] as const;

export function StageIndicator({ currentStage, className }: StageIndicatorProps) {
    const currentStepIndex = stages.findIndex(s => s === currentStage);

    return (
        <div className={clsx('stage-indicator', className)}>
            {stages.map((stage, index) => {
                const info = STAGE_INFO[stage];
                const isActive = stage === currentStage;
                const isCompleted = currentStepIndex > index;
                const isPending = currentStepIndex < index;

                return (
                    <div key={stage} className="stage-item-wrapper">
                        <motion.div
                            className={clsx('stage-item', {
                                'stage-active': isActive,
                                'stage-completed': isCompleted,
                                'stage-pending': isPending
                            })}
                            initial={false}
                            animate={{
                                scale: isActive ? 1.05 : 1,
                            }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="stage-icon">
                                {isCompleted ? (
                                    <Check size={16} />
                                ) : isActive ? (
                                    <Loader2 size={16} className="stage-spinner" />
                                ) : (
                                    <Circle size={16} />
                                )}
                            </div>
                            <div className="stage-content">
                                <span className="stage-number">Stage {index + 1}</span>
                                <span className="stage-label">{info.label}</span>
                            </div>
                        </motion.div>

                        {index < stages.length - 1 && (
                            <div className={clsx('stage-connector', {
                                'connector-completed': isCompleted
                            })} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
