import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';
import './Input.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, helperText, leftIcon, rightIcon, className, ...props }, ref) => {
        return (
            <div className={clsx('input-wrapper', { 'has-error': error }, className)}>
                {label && <label className="input-label">{label}</label>}
                <div className="input-container">
                    {leftIcon && <span className="input-icon input-icon-left">{leftIcon}</span>}
                    <input
                        ref={ref}
                        className={clsx('input', {
                            'has-left-icon': leftIcon,
                            'has-right-icon': rightIcon
                        })}
                        {...props}
                    />
                    {rightIcon && <span className="input-icon input-icon-right">{rightIcon}</span>}
                </div>
                {helperText && !error && <span className="input-helper">{helperText}</span>}
                {error && <span className="input-error">{error}</span>}
            </div>
        );
    }
);

Input.displayName = 'Input';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ label, error, className, ...props }, ref) => {
        return (
            <div className={clsx('input-wrapper', { 'has-error': error }, className)}>
                {label && <label className="input-label">{label}</label>}
                <textarea ref={ref} className="textarea" {...props} />
                {error && <span className="input-error">{error}</span>}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';
