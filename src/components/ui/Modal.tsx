import { forwardRef, useEffect } from 'react';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { X } from 'lucide-react';
import clsx from 'clsx';
import './Modal.css';

interface ModalProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
    children?: React.ReactNode;
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
    ({ isOpen, onClose, title, size = 'md', children, className, ...props }, ref) => {
        // Close on escape key
        useEffect(() => {
            const handleEscape = (e: KeyboardEvent) => {
                if (e.key === 'Escape') onClose();
            };

            if (isOpen) {
                document.addEventListener('keydown', handleEscape);
                document.body.style.overflow = 'hidden';
            }

            return () => {
                document.removeEventListener('keydown', handleEscape);
                document.body.style.overflow = '';
            };
        }, [isOpen, onClose]);

        return (
            <AnimatePresence>
                {isOpen && (
                    <div className="modal-wrapper">
                        <motion.div
                            className="modal-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                        />
                        <motion.div
                            ref={ref}
                            className={clsx('modal', `modal-${size}`, className)}
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.2 }}
                            {...props}
                        >
                            {title && (
                                <div className="modal-header">
                                    <h3 className="modal-title">{title}</h3>
                                    <button className="modal-close" onClick={onClose}>
                                        <X size={20} />
                                    </button>
                                </div>
                            )}
                            <div className="modal-content">{children}</div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    }
);

Modal.displayName = 'Modal';
