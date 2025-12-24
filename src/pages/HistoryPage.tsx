import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Trophy, Trash2, Search, MessageSquare } from 'lucide-react';
import { Header } from '../components/layout';
import { Card, Button, Badge } from '../components/ui';
import { useHistory } from '../hooks';
import { AI_MODELS } from '../styles/theme';
import './HistoryPage.css';

export function HistoryPage() {
    const navigate = useNavigate();
    const { history, deleteSession, setActiveSessionId } = useHistory();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredHistory = history.filter(item =>
        item.query.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectDebate = (id: string) => {
        setActiveSessionId(id);
        navigate(`/debate?session=${id}`);
    };

    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return 'Today';
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return `${days} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    };

    return (
        <div className="history-page">
            <Header
                title="Debate History"
                subtitle={`${history.length} debates saved`}
            />

            <div className="history-container">
                {/* Search Bar */}
                <div className="history-search">
                    <div className="search-input-wrapper">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search debates..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                {/* History List */}
                {filteredHistory.length === 0 ? (
                    <Card variant="outlined" padding="lg" className="empty-state">
                        <MessageSquare size={48} className="empty-icon" />
                        <h3>No Debates Found</h3>
                        <p>
                            {searchQuery
                                ? 'No debates match your search. Try a different query.'
                                : 'Start a new debate to see it here. Your debate history will be saved automatically.'}
                        </p>
                        <Button onClick={() => navigate('/debate')}>
                            Start a Debate
                        </Button>
                    </Card>
                ) : (
                    <div className="history-list">
                        {filteredHistory.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card
                                    variant="glass"
                                    padding="md"
                                    hoverable
                                    className="history-card"
                                    onClick={() => handleSelectDebate(item.id)}
                                >
                                    <div className="history-card-content">
                                        <div className="history-main">
                                            <h3 className="history-query">{item.query}</h3>
                                            <div className="history-meta">
                                                <span className="history-date">
                                                    <Calendar size={14} />
                                                    {formatDate(item.createdAt)}
                                                </span>
                                                {item.isComplete && item.winnerId && (
                                                    <Badge modelId={item.winnerId} size="sm">
                                                        <Trophy size={12} />
                                                        {AI_MODELS[item.winnerId].name}
                                                    </Badge>
                                                )}
                                                {!item.isComplete && (
                                                    <Badge variant="warning" size="sm">
                                                        In Progress
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        <div className="history-actions">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteSession(item.id);
                                                }}
                                                className="delete-btn"
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
