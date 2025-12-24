import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Scale,
    Users,
    MessageSquare,
    Trophy,
    Sparkles,
    ArrowRight,
    Zap,
    Eye,
    Brain
} from 'lucide-react';
import { Button, Card } from '../components/ui';
import { AI_MODELS, MODEL_ORDER } from '../styles/theme';
import './HomePage.css';

const features = [
    {
        icon: Users,
        title: '5 AI Models',
        description: 'Claude, ChatGPT, Gemini, Grok, and DeepSeek deliberate together'
    },
    {
        icon: MessageSquare,
        title: 'Real-Time Debate',
        description: 'Watch AIs critique, discuss, and build upon each other\'s ideas'
    },
    {
        icon: Trophy,
        title: 'Consensus Answer',
        description: 'The council converges on the most accurate, comprehensive response'
    },
    {
        icon: Eye,
        title: 'Full Transparency',
        description: 'See the entire deliberation process, not just the final answer'
    }
];

export function HomePage() {
    const navigate = useNavigate();

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <motion.div
                    className="hero-content"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="hero-badge">
                        <Sparkles size={16} />
                        <span>AI Deliberation Platform</span>
                    </div>

                    <h1 className="hero-title">
                        Where AI Models
                        <span className="text-gradient"> Debate & Converge</span>
                    </h1>

                    <p className="hero-subtitle">
                        Ask a question and watch 5 leading AI models deliberate in real-time.
                        They critique each other, find common ground, and deliver the most
                        accurate answer through collaborative intelligence.
                    </p>

                    <div className="hero-actions">
                        <Button
                            size="lg"
                            onClick={() => navigate('/debate')}
                            rightIcon={<ArrowRight size={20} />}
                        >
                            Start a Debate
                        </Button>
                        <Button
                            variant="secondary"
                            size="lg"
                            onClick={() => navigate('/settings')}
                        >
                            Configure API
                        </Button>
                    </div>

                    {/* AI Model Avatars */}
                    <div className="hero-models">
                        <span className="models-label">Your Council:</span>
                        <div className="model-avatars">
                            {MODEL_ORDER.map((id, index) => (
                                <motion.div
                                    key={id}
                                    className="model-avatar"
                                    style={{
                                        borderColor: AI_MODELS[id].color
                                    }}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.3 + index * 0.1 }}
                                    title={AI_MODELS[id].name}
                                >
                                    {AI_MODELS[id].iconImage ? (
                                        <img
                                            src={AI_MODELS[id].iconImage}
                                            alt={AI_MODELS[id].name}
                                            className="model-avatar-img"
                                        />
                                    ) : (
                                        AI_MODELS[id].icon
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Hero Visual */}
                <motion.div
                    className="hero-visual"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="deliberation-preview">
                        <div className="preview-header">
                            <div className="preview-header-left">
                                <Scale size={20} />
                                <span>Live Deliberation</span>
                            </div>
                            <div className="preview-status">
                                <span className="status-dot"></span>
                                <span>In Progress</span>
                            </div>
                        </div>
                        <div className="preview-messages">
                            <motion.div
                                className="preview-message"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                <div className="pm-avatar" style={{ borderColor: AI_MODELS.claude.color }}>
                                    {AI_MODELS.claude.iconImage ? (
                                        <img src={AI_MODELS.claude.iconImage} alt="Claude" />
                                    ) : AI_MODELS.claude.icon}
                                </div>
                                <div className="pm-content" style={{ borderColor: AI_MODELS.claude.color }}>
                                    <span className="pm-author" style={{ color: AI_MODELS.claude.color }}>Claude</span>
                                    <span className="pm-text">I agree with the structured approach, but we should also consider the edge cases...</span>
                                </div>
                            </motion.div>
                            <motion.div
                                className="preview-message"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.8 }}
                            >
                                <div className="pm-avatar" style={{ borderColor: AI_MODELS.chatgpt.color }}>
                                    {AI_MODELS.chatgpt.iconImage ? (
                                        <img src={AI_MODELS.chatgpt.iconImage} alt="ChatGPT" />
                                    ) : AI_MODELS.chatgpt.icon}
                                </div>
                                <div className="pm-content" style={{ borderColor: AI_MODELS.chatgpt.color }}>
                                    <span className="pm-author" style={{ color: AI_MODELS.chatgpt.color }}>ChatGPT</span>
                                    <span className="pm-text">@DeepSeek makes an excellent point about efficiency here...</span>
                                </div>
                            </motion.div>
                            <motion.div
                                className="preview-message"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 1.1 }}
                            >
                                <div className="pm-avatar" style={{ borderColor: AI_MODELS.deepseek.color }}>
                                    {AI_MODELS.deepseek.iconImage ? (
                                        <img src={AI_MODELS.deepseek.iconImage} alt="DeepSeek" />
                                    ) : AI_MODELS.deepseek.icon}
                                </div>
                                <div className="pm-content" style={{ borderColor: AI_MODELS.deepseek.color }}>
                                    <span className="pm-author" style={{ color: AI_MODELS.deepseek.color }}>DeepSeek</span>
                                    <span className="pm-text">Combining perspectives gives us the optimal solution.</span>
                                </div>
                            </motion.div>
                            {/* Typing indicator */}
                            <motion.div
                                className="preview-typing"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.4 }}
                            >
                                <div className="pm-avatar" style={{ borderColor: AI_MODELS.gemini.color }}>
                                    {AI_MODELS.gemini.iconImage ? (
                                        <img src={AI_MODELS.gemini.iconImage} alt="Gemini" />
                                    ) : AI_MODELS.gemini.icon}
                                </div>
                                <div className="typing-indicator">
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="features">
                <motion.h2
                    className="features-title"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                >
                    How It Works
                </motion.h2>

                <div className="features-grid">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card variant="glass" padding="lg" hoverable className="feature-card">
                                <div className="feature-icon">
                                    <feature.icon size={24} />
                                </div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-description">{feature.description}</p>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Stages Section */}
            <section className="stages">
                <motion.h2
                    className="stages-title"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                >
                    The Deliberation Process
                </motion.h2>

                <div className="stages-timeline">
                    {[
                        { num: 1, title: 'Opening Arguments', desc: 'Each AI provides their independent analysis', icon: Brain },
                        { num: 2, title: 'Debate & Critique', desc: 'AIs discuss, challenge, and refine ideas', icon: MessageSquare },
                        { num: 3, title: 'Convergence', desc: 'The council finds common ground', icon: Users },
                        { num: 4, title: 'Final Verdict', desc: 'The best answer emerges through consensus', icon: Trophy }
                    ].map((stage, index, arr) => (
                        <motion.div
                            key={stage.num}
                            className="stage-wrapper"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 }}
                        >
                            <div className="stage-item">
                                <div className="stage-number">{stage.num}</div>
                                <div className="stage-content">
                                    <div className="stage-icon">
                                        <stage.icon size={20} />
                                    </div>
                                    <h4>{stage.title}</h4>
                                    <p>{stage.desc}</p>
                                </div>
                            </div>
                            {index < arr.length - 1 && (
                                <div className="stage-arrow">
                                    <ArrowRight size={24} />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <motion.div
                    className="cta-content"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <Zap size={32} className="cta-icon" />
                    <h2>Ready to Experience Collective AI Intelligence?</h2>
                    <p>No API key? No problem. Try our demo mode to see the deliberation in action.</p>
                    <Button
                        size="lg"
                        onClick={() => navigate('/debate')}
                        rightIcon={<ArrowRight size={20} />}
                    >
                        Try Demo Mode
                    </Button>
                </motion.div>
            </section>
        </div>
    );
}
