import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home,
    Scale,
    History,
    Settings,
    ChevronLeft,
    ChevronRight,
    Plus,
    Trash2,
    Palette
} from 'lucide-react';
import clsx from 'clsx';
import { AI_MODELS, MODEL_ORDER, type AIModelId } from '../../styles/theme';
import { type ChatHistoryItem, type AppSettings } from '../../types';
import { Button } from '../ui';
import './Sidebar.css';

interface SidebarProps {
    isCollapsed: boolean;
    onToggle: () => void;
    history: ChatHistoryItem[];
    onNewDebate: () => void;
    onSelectDebate: (id: string) => void;
    onDeleteDebate: (id: string) => void;
    activeDebateId?: string;
    settings?: AppSettings;
}

const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/debate', icon: Scale, label: 'Debate Arena' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/settings', icon: Settings, label: 'Settings' }
];

export function Sidebar({
    isCollapsed,
    onToggle,
    mobileOpen = false,
    onMobileToggle,
    history,
    onNewDebate,
    onSelectDebate,
    onDeleteDebate,
    activeDebateId,
    settings
}: SidebarProps & { mobileOpen?: boolean; onMobileToggle?: () => void }) {
    // Get active built-in models
    const activeBuiltInModels = settings?.activeModels.filter(id => MODEL_ORDER.includes(id as AIModelId)) || MODEL_ORDER;
    // Get active custom models
    const activeCustomModels = settings?.customModels?.filter(m =>
        settings.activeModels.includes(m.id as AIModelId)
    ) || [];

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={clsx('sidebar-overlay', { 'overlay-visible': mobileOpen })}
                onClick={onMobileToggle}
            />

            <motion.aside
                className={clsx('sidebar', {
                    'sidebar-collapsed': isCollapsed,
                    'sidebar-open': mobileOpen
                })}
                initial={false}
                animate={{ width: isCollapsed ? 72 : 280 }}
                transition={{ duration: 0.3 }}
            >
                {/* Header */}
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <img src="/assets/logo.png" alt="LLM Council" className="logo-icon-img" />
                        <AnimatePresence>
                            {!isCollapsed && (
                                <motion.span
                                    className="logo-text"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    LLM Council
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>
                    <button className="sidebar-toggle" onClick={onToggle}>
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                    {/* Mobile Close Button */}
                    <button className="mobile-close" onClick={onMobileToggle}>
                        <ChevronLeft size={18} />
                    </button>
                </div>

                {/* New Debate Button */}
                <div className="sidebar-new">
                    <Button
                        onClick={() => {
                            onNewDebate();
                            if (mobileOpen && onMobileToggle) onMobileToggle();
                        }}
                        variant="primary"
                        className={clsx('new-debate-btn', { 'btn-icon-only': isCollapsed })}
                        leftIcon={<Plus size={18} />}
                    >
                        {!isCollapsed && 'New Debate'}
                    </Button>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => {
                                if (mobileOpen && onMobileToggle) onMobileToggle();
                            }}
                            className={({ isActive }) =>
                                clsx('nav-item', { 'nav-active': isActive })
                            }
                        >
                            <Icon size={20} />
                            <AnimatePresence>
                                {!isCollapsed && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        {label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </NavLink>
                    ))}
                </nav>

                {/* Divider */}
                <div className="sidebar-divider" />

                {/* Recent Debates */}
                {!isCollapsed && (
                    <div className="sidebar-history">
                        <h4 className="history-title">Recent Debates</h4>
                        <div className="history-list">
                            {history.length === 0 ? (
                                <p className="history-empty">No debates yet</p>
                            ) : (
                                history.slice(0, 5).map((item) => (
                                    <motion.div
                                        key={item.id}
                                        className={clsx('history-item', {
                                            'history-active': item.id === activeDebateId
                                        })}
                                        onClick={() => {
                                            onSelectDebate(item.id);
                                            if (mobileOpen && onMobileToggle) onMobileToggle();
                                        }}
                                        whileHover={{ x: 4 }}
                                    >
                                        <div className="history-content">
                                            <span className="history-query">{item.query}</span>
                                            <span className="history-preview">{item.preview}</span>
                                        </div>
                                        <button
                                            className="history-delete"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeleteDebate(item.id);
                                            }}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Active Models */}
                <div className="sidebar-footer">
                    {!isCollapsed && <h4 className="footer-title">Active Council</h4>}
                    <div className="active-models">
                        {/* Built-in active models */}
                        {activeBuiltInModels.map((id) => {
                            const model = AI_MODELS[id as AIModelId];
                            if (!model) return null;
                            return (
                                <div
                                    key={id}
                                    className="model-indicator"
                                    title={model.name}
                                >
                                    {model.iconImage ? (
                                        <img
                                            src={model.iconImage}
                                            alt={model.name}
                                            className="model-indicator-img"
                                        />
                                    ) : (
                                        <span style={{ backgroundColor: model.color }}>
                                            {model.icon}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                        {/* Custom active models */}
                        {activeCustomModels.map((model) => (
                            <div
                                key={model.id}
                                className="model-indicator"
                                title={model.name}
                            >
                                {model.iconDataUrl ? (
                                    <img
                                        src={model.iconDataUrl}
                                        alt={model.name}
                                        className="model-indicator-img"
                                    />
                                ) : (
                                    <span style={{ backgroundColor: model.color }}>
                                        <Palette size={12} />
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </motion.aside>
        </>
    );
}
