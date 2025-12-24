import { type HTMLAttributes, forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';
import './Card.css';

interface CardProps extends HTMLMotionProps<'div'> {
    variant?: 'default' | 'elevated' | 'outlined' | 'glass';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hoverable?: boolean;
    glowColor?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    (
        {
            children,
            variant = 'default',
            padding = 'md',
            hoverable = false,
            glowColor,
            className,
            style,
            ...props
        },
        ref
    ) => {
        return (
            <motion.div
                ref={ref}
                className={clsx(
                    'card',
                    `card-${variant}`,
                    `card-padding-${padding}`,
                    { 'card-hoverable': hoverable },
                    className
                )}
                style={{
                    ...style,
                    ...(glowColor && { '--glow-color': glowColor } as React.CSSProperties)
                }}
                whileHover={hoverable ? { y: -4, transition: { duration: 0.2 } } : {}}
                {...props}
            >
                {children}
            </motion.div>
        );
    }
);

Card.displayName = 'Card';

// Card Header
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> { }

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
    ({ children, className, ...props }, ref) => (
        <div ref={ref} className={clsx('card-header', className)} {...props}>
            {children}
        </div>
    )
);

CardHeader.displayName = 'CardHeader';

// Card Content
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface CardContentProps extends HTMLAttributes<HTMLDivElement> { }

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
    ({ children, className, ...props }, ref) => (
        <div ref={ref} className={clsx('card-content', className)} {...props}>
            {children}
        </div>
    )
);

CardContent.displayName = 'CardContent';

// Card Footer
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface CardFooterProps extends HTMLAttributes<HTMLDivElement> { }

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
    ({ children, className, ...props }, ref) => (
        <div ref={ref} className={clsx('card-footer', className)} {...props}>
            {children}
        </div>
    )
);

CardFooter.displayName = 'CardFooter';
