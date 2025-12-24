import { type HTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';
import { AI_MODELS, type AIModelId } from '../../styles/theme';
import './Badge.css';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
    size?: 'sm' | 'md';
    modelId?: AIModelId;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ children, variant = 'default', size = 'md', modelId, className, style, ...props }, ref) => {
        const modelStyle = modelId
            ? {
                backgroundColor: AI_MODELS[modelId].bgColor,
                color: AI_MODELS[modelId].color,
                borderColor: AI_MODELS[modelId].color
            }
            : {};

        return (
            <span
                ref={ref}
                className={clsx('badge', `badge-${variant}`, `badge-${size}`, { 'badge-model': modelId }, className)}
                style={{ ...style, ...modelStyle }}
                {...props}
            >
                {modelId && <span className="badge-icon">{AI_MODELS[modelId].icon}</span>}
                {children}
            </span>
        );
    }
);

Badge.displayName = 'Badge';

// Status Badge for agreement/disagreement
interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
    status: 'agree' | 'disagree' | 'neutral';
}

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
    ({ status, className, ...props }, ref) => (
        <span
            ref={ref}
            className={clsx('status-badge', `status-${status}`, className)}
            {...props}
        >
            {status === 'agree' && '✓'}
            {status === 'disagree' && '✗'}
            {status === 'neutral' && '−'}
        </span>
    )
);

StatusBadge.displayName = 'StatusBadge';
