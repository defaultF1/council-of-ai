import { useState, useRef, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Sparkles, Paperclip, X, FileText } from 'lucide-react';
import { Button } from '../ui';
import { generateId } from '../../services/storage';
import './QueryInput.css';

// Attachment type for files
export interface FileAttachment {
    id: string;
    file: File;
    name: string;
    type: 'image' | 'pdf' | 'document';
    previewUrl?: string;
    dataUrl?: string; // Base64 for sending to API
}

interface QueryInputProps {
    onSubmit: (query: string, attachments?: FileAttachment[]) => void;
    isLoading?: boolean;
    placeholder?: string;
    disabled?: boolean;
}

export function QueryInput({
    onSubmit,
    isLoading = false,
    placeholder = "Ask the AI Council anything...",
    disabled = false
}: QueryInputProps) {
    const [query, setQuery] = useState('');
    const [attachments, setAttachments] = useState<FileAttachment[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = () => {
        if ((query.trim() || attachments.length > 0) && !isLoading && !disabled) {
            onSubmit(query.trim(), attachments.length > 0 ? attachments : undefined);
            setQuery('');
            setAttachments([]);
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleInput = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newAttachments: FileAttachment[] = [];

        for (const file of Array.from(files)) {
            const isImage = file.type.startsWith('image/');
            const isPdf = file.type === 'application/pdf';


            // Read file as base64
            const dataUrl = await readFileAsDataUrl(file);

            const attachment: FileAttachment = {
                id: generateId(),
                file,
                name: file.name,
                type: isImage ? 'image' : isPdf ? 'pdf' : 'document',
                previewUrl: isImage ? URL.createObjectURL(file) : undefined,
                dataUrl
            };

            newAttachments.push(attachment);
        }

        setAttachments(prev => [...prev, ...newAttachments]);
        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const readFileAsDataUrl = (file: File): Promise<string> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
        });
    };

    const removeAttachment = (id: string) => {
        setAttachments(prev => {
            const updated = prev.filter(a => a.id !== id);
            // Revoke object URLs to prevent memory leaks
            const removed = prev.find(a => a.id === id);
            if (removed?.previewUrl) {
                URL.revokeObjectURL(removed.previewUrl);
            }
            return updated;
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="query-input-container"
        >
            {/* Attachment Previews */}
            <AnimatePresence>
                {attachments.length > 0 && (
                    <motion.div
                        className="attachments-preview"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        {attachments.map((attachment) => (
                            <div key={attachment.id} className="attachment-item">
                                {attachment.type === 'image' && attachment.previewUrl ? (
                                    <img src={attachment.previewUrl} alt={attachment.name} className="attachment-image" />
                                ) : attachment.type === 'pdf' ? (
                                    <div className="attachment-file pdf">
                                        <FileText size={20} />
                                    </div>
                                ) : (
                                    <div className="attachment-file doc">
                                        <FileText size={20} />
                                    </div>
                                )}
                                <span className="attachment-name">{attachment.name}</span>
                                <button
                                    className="attachment-remove"
                                    onClick={() => removeAttachment(attachment.id)}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="query-input-wrapper">
                <div className="query-icon">
                    <Sparkles size={20} />
                </div>

                {/* Hidden file input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*,.pdf,.doc,.docx,.txt,.md"
                    multiple
                    className="hidden-file-input"
                />

                {/* Attachment button */}
                <button
                    className="attachment-btn"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || disabled}
                    title="Attach files"
                >
                    <Paperclip size={20} />
                </button>

                <textarea
                    ref={textareaRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onInput={handleInput}
                    placeholder={placeholder}
                    disabled={isLoading || disabled}
                    rows={1}
                    className="query-textarea"
                />

                <Button
                    onClick={handleSubmit}
                    disabled={(!query.trim() && attachments.length === 0) || isLoading || disabled}
                    size="md"
                    className="query-submit"
                >
                    {isLoading ? (
                        <Loader2 size={20} className="submit-spinner" />
                    ) : (
                        <Send size={20} />
                    )}
                </Button>
            </div>

            <div className="query-hints">
                <span><Paperclip size={12} /> Attach files</span>
                <span>Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line</span>
            </div>
        </motion.div>
    );
}

// Continue debate input for extending the conversation
interface ContinueInputProps {
    onContinue: (prompt?: string, attachments?: FileAttachment[]) => void;
    isLoading?: boolean;
}

export function ContinueDebateInput({ onContinue, isLoading = false }: ContinueInputProps) {
    const [showCustom, setShowCustom] = useState(false);
    const [customPrompt, setCustomPrompt] = useState('');
    const [attachments, setAttachments] = useState<FileAttachment[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleContinue = () => {
        console.log('ContinueDebateInput: handleContinue called, isLoading:', isLoading);
        if (!isLoading) {
            console.log('ContinueDebateInput: calling onContinue()');
            onContinue();
        }
    };

    const handleSubmitCustom = () => {
        console.log('ContinueDebateInput: handleSubmitCustom called');
        if (!isLoading && (customPrompt.trim() || attachments.length > 0)) {
            console.log('ContinueDebateInput: calling onContinue with:', customPrompt.trim());
            onContinue(customPrompt.trim(), attachments.length > 0 ? attachments : undefined);
            setCustomPrompt('');
            setAttachments([]);
            setShowCustom(false);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newAttachments: FileAttachment[] = [];

        for (const file of Array.from(files)) {
            const isImage = file.type.startsWith('image/');
            const isPdf = file.type === 'application/pdf';

            const reader = new FileReader();
            const dataUrl = await new Promise<string>((resolve) => {
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });

            const attachment: FileAttachment = {
                id: generateId(),
                file,
                name: file.name,
                type: isImage ? 'image' : isPdf ? 'pdf' : 'document',
                previewUrl: isImage ? URL.createObjectURL(file) : undefined,
                dataUrl
            };

            newAttachments.push(attachment);
        }

        setAttachments(prev => [...prev, ...newAttachments]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeAttachment = (id: string) => {
        setAttachments(prev => prev.filter(a => a.id !== id));
    };

    return (
        <div className="continue-input">
            <p className="continue-label">Continue the discussion?</p>
            <div className="continue-actions">
                <button
                    className="btn btn-primary btn-md"
                    onClick={handleContinue}
                    disabled={isLoading}
                    type="button"
                >
                    {isLoading ? <span className="btn-spinner" /> : 'Continue Debate'}
                </button>
                <button
                    className="btn btn-secondary btn-md"
                    onClick={() => {
                        console.log('Add Context clicked');
                        setShowCustom(!showCustom);
                    }}
                    disabled={isLoading}
                    type="button"
                >
                    {showCustom ? 'Cancel' : 'Add Context'}
                </button>
            </div>

            {showCustom && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="continue-custom"
                >
                    {/* Attachment previews */}
                    {attachments.length > 0 && (
                        <div className="continue-attachments">
                            {attachments.map((attachment) => (
                                <div key={attachment.id} className="attachment-item small">
                                    {attachment.type === 'image' && attachment.previewUrl ? (
                                        <img src={attachment.previewUrl} alt={attachment.name} className="attachment-image" />
                                    ) : (
                                        <div className="attachment-file pdf">
                                            <FileText size={16} />
                                        </div>
                                    )}
                                    <span className="attachment-name">{attachment.name}</span>
                                    <button
                                        className="attachment-remove"
                                        onClick={() => removeAttachment(attachment.id)}
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="continue-input-row">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            accept="image/*,.pdf,.doc,.docx,.txt"
                            multiple
                            className="hidden-file-input"
                        />
                        <button
                            className="attachment-btn small"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            title="Attach files"
                        >
                            <Paperclip size={18} />
                        </button>
                        <textarea
                            value={customPrompt}
                            onChange={(e) => setCustomPrompt(e.target.value)}
                            placeholder="Add additional context or redirect the discussion..."
                            rows={3}
                            className="continue-textarea"
                            disabled={isLoading}
                        />
                    </div>
                    <button
                        className="btn btn-primary btn-md"
                        onClick={handleSubmitCustom}
                        disabled={(!customPrompt.trim() && attachments.length === 0) || isLoading}
                        type="button"
                    >
                        {isLoading ? <span className="btn-spinner" /> : 'Submit'}
                    </button>
                </motion.div>
            )}
        </div>
    );
}

