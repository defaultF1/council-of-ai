import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Key, Users, Gauge, Save, RotateCcw, Check, Eye, EyeOff, Plus, Trash2, Upload, Palette, ExternalLink, Sparkles } from 'lucide-react';
import { Header } from '../components/layout';
import { Card, Button, Input, Badge } from '../components/ui';
import { useSettings } from '../hooks';
import { AI_MODELS, MODEL_ORDER, type AIModelId } from '../styles/theme';
import { type CustomAIModel, MODEL_OPTIONS } from '../types';
import './SettingsPage.css';

// Color presets for custom models
const COLOR_PRESETS = [
    { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' },
    { color: '#f97316', bg: 'rgba(249, 115, 22, 0.15)' },
    { color: '#eab308', bg: 'rgba(234, 179, 8, 0.15)' },
    { color: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)' },
    { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' },
    { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.15)' },
    { color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' },
    { color: '#ec4899', bg: 'rgba(236, 72, 153, 0.15)' },
];

export function SettingsPage() {
    const { settings, updateSettings, resetSettings, hasApiKey } = useSettings();
    const [showApiKey, setShowApiKey] = useState(false);
    const [tempApiKey, setTempApiKey] = useState(settings.apiKey);
    const [saved, setSaved] = useState(false);

    // Custom model form state
    const [showAddForm, setShowAddForm] = useState(false);
    const [customName, setCustomName] = useState('');
    const [customCompany, setCustomCompany] = useState('');
    const [customModelId, setCustomModelId] = useState('');
    const [customDescription, setCustomDescription] = useState('');
    const [customColor, setCustomColor] = useState(COLOR_PRESETS[0].color);
    const [customBgColor, setCustomBgColor] = useState(COLOR_PRESETS[0].bg);
    const [customLogo, setCustomLogo] = useState<string | undefined>(undefined);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Scroll to top when component mounts
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, []);

    const handleSaveApiKey = () => {
        updateSettings({ apiKey: tempApiKey });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleToggleModel = (modelId: AIModelId) => {
        const current = settings.activeModels;
        const updated = current.includes(modelId)
            ? current.filter(id => id !== modelId)
            : [...current, modelId];

        // Ensure at least 2 models are active
        if (updated.length >= 2) {
            updateSettings({ activeModels: updated });
        }
    };

    const handleIntensityChange = (intensity: 'quick' | 'standard' | 'deep') => {
        const rounds = intensity === 'quick' ? 1 : intensity === 'standard' ? 3 : 5;
        updateSettings({ debateIntensity: intensity, maxRounds: rounds });
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCustomLogo(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleColorSelect = (color: string, bg: string) => {
        setCustomColor(color);
        setCustomBgColor(bg);
    };

    const handleAddCustomModel = () => {
        if (!customName || !customModelId) return;

        const newModel: CustomAIModel = {
            id: `custom-${Date.now()}`,
            name: customName,
            company: customCompany || 'Custom',
            color: customColor,
            bgColor: customBgColor,
            iconDataUrl: customLogo,
            openRouterModel: customModelId,
            description: customDescription || `Custom AI model: ${customName}`
        };

        updateSettings({
            customModels: [...(settings.customModels || []), newModel]
        });

        // Reset form
        setCustomName('');
        setCustomCompany('');
        setCustomModelId('');
        setCustomDescription('');
        setCustomLogo(undefined);
        setShowAddForm(false);
    };

    const handleDeleteCustomModel = (id: string) => {
        updateSettings({
            customModels: (settings.customModels || []).filter(m => m.id !== id)
        });
    };

    return (
        <div className="settings-page">
            <Header
                title="Settings"
                subtitle="Configure your AI Council experience"
            />

            <div className="settings-container">
                {/* API Configuration Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Card variant="glass" padding="lg" className="settings-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <Key size={24} />
                            </div>
                            <div className="section-info">
                                <h3>API Configuration</h3>
                                <p>Configure how the AI Council connects to language models</p>
                            </div>
                        </div>

                        {/* API Mode Toggle */}
                        <div className="api-mode-toggle">
                            <button
                                className={`mode-btn ${(settings.apiMode || 'openrouter') === 'openrouter' ? 'active' : ''}`}
                                onClick={() => updateSettings({ apiMode: 'openrouter' })}
                            >
                                <span className="mode-title">🔗 OpenRouter</span>
                                <span className="mode-desc">One key for all models</span>
                            </button>
                            <button
                                className={`mode-btn ${settings.apiMode === 'direct' ? 'active' : ''}`}
                                onClick={() => updateSettings({ apiMode: 'direct' })}
                            >
                                <span className="mode-title">🔑 Direct API Keys</span>
                                <span className="mode-desc">Individual provider keys</span>
                            </button>
                        </div>

                        {/* OpenRouter Mode */}
                        {(settings.apiMode || 'openrouter') === 'openrouter' && (
                            <div className="api-mode-content">
                                <div className="api-mode-info">
                                    <p>
                                        <strong>OpenRouter</strong> is a unified API gateway that provides access to
                                        all AI models (Claude, ChatGPT, Gemini, Grok, DeepSeek) with a single API key.
                                    </p>
                                </div>
                                <div className="api-key-input">
                                    <Input
                                        type={showApiKey ? 'text' : 'password'}
                                        value={tempApiKey}
                                        onChange={(e) => setTempApiKey(e.target.value)}
                                        placeholder="sk-or-v1-..."
                                        label="OpenRouter API Key"
                                        rightIcon={
                                            <button
                                                className="toggle-visibility"
                                                onClick={() => setShowApiKey(!showApiKey)}
                                            >
                                                {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        }
                                    />
                                    <Button
                                        onClick={handleSaveApiKey}
                                        disabled={tempApiKey === settings.apiKey}
                                        leftIcon={saved ? <Check size={18} /> : <Save size={18} />}
                                    >
                                        {saved ? 'Saved!' : 'Save'}
                                    </Button>
                                </div>
                                <div className="api-status">
                                    {hasApiKey ? (
                                        <Badge variant="success">
                                            <Check size={14} /> API Key Configured
                                        </Badge>
                                    ) : (
                                        <Badge variant="warning">
                                            Demo Mode Active
                                        </Badge>
                                    )}
                                    <a
                                        href="https://openrouter.ai/keys"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="get-key-link"
                                    >
                                        Get OpenRouter key →
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* Direct API Keys Mode */}
                        {settings.apiMode === 'direct' && (
                            <div className="api-mode-content">
                                <div className="api-mode-info">
                                    <p>
                                        Enter API keys directly from each provider. You only need keys for the models you want to use.
                                        <strong> Keys save automatically as you type.</strong>
                                    </p>
                                </div>

                                {/* Status indicator for direct keys */}
                                <div className="api-status">
                                    {(settings.providerKeys?.anthropic || settings.providerKeys?.openai ||
                                        settings.providerKeys?.google || settings.providerKeys?.xai ||
                                        settings.providerKeys?.deepseek) ? (
                                        <Badge variant="success">
                                            <Check size={14} /> Keys Configured (Auto-saved)
                                        </Badge>
                                    ) : (
                                        <Badge variant="warning">
                                            No keys set yet
                                        </Badge>
                                    )}
                                </div>

                                <div className="provider-keys-grid">
                                    {/* Claude / Anthropic */}
                                    <div className="provider-key-field" style={{ '--provider-color': '#cc785c' } as React.CSSProperties}>
                                        <div className="provider-header">
                                            <div className="provider-logo">
                                                <img src="/assets/ai-logos/claude.png" alt="Claude" />
                                            </div>
                                            <div className="provider-info">
                                                <span className="provider-name">Claude</span>
                                                <span className="provider-company">Anthropic</span>
                                            </div>
                                            {settings.providerKeys?.anthropic && (
                                                <Badge variant="success" className="key-saved-badge"><Check size={12} /></Badge>
                                            )}
                                        </div>
                                        <Input
                                            type="password"
                                            value={settings.providerKeys?.anthropic || ''}
                                            onChange={(e) => updateSettings({
                                                providerKeys: { ...settings.providerKeys, anthropic: e.target.value }
                                            })}
                                            placeholder="sk-ant-..."
                                        />
                                        <select
                                            className="model-version-select"
                                            value={settings.modelVersions?.anthropic || 'claude-sonnet-4-5-20250929'}
                                            onChange={(e) => updateSettings({
                                                modelVersions: { ...settings.modelVersions, anthropic: e.target.value }
                                            })}
                                        >
                                            {MODEL_OPTIONS.anthropic.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                        <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="provider-link">
                                            Get key →
                                        </a>
                                    </div>

                                    {/* ChatGPT / OpenAI */}
                                    <div className="provider-key-field" style={{ '--provider-color': '#10a37f' } as React.CSSProperties}>
                                        <div className="provider-header">
                                            <div className="provider-logo">
                                                <img src="/assets/ai-logos/chatgpt.png" alt="ChatGPT" />
                                            </div>
                                            <div className="provider-info">
                                                <span className="provider-name">ChatGPT</span>
                                                <span className="provider-company">OpenAI</span>
                                            </div>
                                            {settings.providerKeys?.openai && (
                                                <Badge variant="success" className="key-saved-badge"><Check size={12} /></Badge>
                                            )}
                                        </div>
                                        <Input
                                            type="password"
                                            value={settings.providerKeys?.openai || ''}
                                            onChange={(e) => updateSettings({
                                                providerKeys: { ...settings.providerKeys, openai: e.target.value }
                                            })}
                                            placeholder="sk-..."
                                        />
                                        <select
                                            className="model-version-select"
                                            value={settings.modelVersions?.openai || 'gpt-5.2'}
                                            onChange={(e) => updateSettings({
                                                modelVersions: { ...settings.modelVersions, openai: e.target.value }
                                            })}
                                        >
                                            {MODEL_OPTIONS.openai.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="provider-link">
                                            Get key →
                                        </a>
                                    </div>

                                    {/* Gemini / Google */}
                                    <div className="provider-key-field" style={{ '--provider-color': '#4285f4' } as React.CSSProperties}>
                                        <div className="provider-header">
                                            <div className="provider-logo">
                                                <img src="/assets/ai-logos/gemini.png" alt="Gemini" />
                                            </div>
                                            <div className="provider-info">
                                                <span className="provider-name">Gemini</span>
                                                <span className="provider-company">Google</span>
                                            </div>
                                            {settings.providerKeys?.google && (
                                                <Badge variant="success" className="key-saved-badge"><Check size={12} /></Badge>
                                            )}
                                        </div>
                                        <Input
                                            type="password"
                                            value={settings.providerKeys?.google || ''}
                                            onChange={(e) => updateSettings({
                                                providerKeys: { ...settings.providerKeys, google: e.target.value }
                                            })}
                                            placeholder="AIza-..."
                                        />
                                        <select
                                            className="model-version-select"
                                            value={settings.modelVersions?.google || 'gemini-2.5-flash'}
                                            onChange={(e) => updateSettings({
                                                modelVersions: { ...settings.modelVersions, google: e.target.value }
                                            })}
                                        >
                                            {MODEL_OPTIONS.google.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="provider-link">
                                            Get key →
                                        </a>
                                    </div>

                                    {/* Grok / xAI */}
                                    <div className="provider-key-field" style={{ '--provider-color': '#1DA1F2' } as React.CSSProperties}>
                                        <div className="provider-header">
                                            <div className="provider-logo">
                                                <img src="/assets/ai-logos/grok.png" alt="Grok" />
                                            </div>
                                            <div className="provider-info">
                                                <span className="provider-name">Grok</span>
                                                <span className="provider-company">xAI</span>
                                            </div>
                                            {settings.providerKeys?.xai && (
                                                <Badge variant="success" className="key-saved-badge"><Check size={12} /></Badge>
                                            )}
                                        </div>
                                        <Input
                                            type="password"
                                            value={settings.providerKeys?.xai || ''}
                                            onChange={(e) => updateSettings({
                                                providerKeys: { ...settings.providerKeys, xai: e.target.value }
                                            })}
                                            placeholder="xai-..."
                                        />
                                        <select
                                            className="model-version-select"
                                            value={settings.modelVersions?.xai || 'grok-4'}
                                            onChange={(e) => updateSettings({
                                                modelVersions: { ...settings.modelVersions, xai: e.target.value }
                                            })}
                                        >
                                            {MODEL_OPTIONS.xai.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                        <a href="https://console.x.ai/" target="_blank" rel="noopener noreferrer" className="provider-link">
                                            Get key →
                                        </a>
                                    </div>

                                    {/* DeepSeek */}
                                    <div className="provider-key-field" style={{ '--provider-color': '#4D6BFE' } as React.CSSProperties}>
                                        <div className="provider-header">
                                            <div className="provider-logo">
                                                <img src="/assets/ai-logos/deepseek.png" alt="DeepSeek" />
                                            </div>
                                            <div className="provider-info">
                                                <span className="provider-name">DeepSeek</span>
                                                <span className="provider-company">DeepSeek</span>
                                            </div>
                                            {settings.providerKeys?.deepseek && (
                                                <Badge variant="success" className="key-saved-badge"><Check size={12} /></Badge>
                                            )}
                                        </div>
                                        <Input
                                            type="password"
                                            value={settings.providerKeys?.deepseek || ''}
                                            onChange={(e) => updateSettings({
                                                providerKeys: { ...settings.providerKeys, deepseek: e.target.value }
                                            })}
                                            placeholder="sk-..."
                                        />
                                        <select
                                            className="model-version-select"
                                            value={settings.modelVersions?.deepseek || 'deepseek-v3.2'}
                                            onChange={(e) => updateSettings({
                                                modelVersions: { ...settings.modelVersions, deepseek: e.target.value }
                                            })}
                                        >
                                            {MODEL_OPTIONS.deepseek.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                        <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer" className="provider-link">
                                            Get key →
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Card>
                </motion.div>

                {/* Free API Keys Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                >
                    <Card variant="glass" padding="lg" className="settings-section free-api-section">
                        <div className="section-header">
                            <div className="section-icon sparkle-icon">
                                <Sparkles size={24} />
                            </div>
                            <div className="section-info">
                                <h3>Get Free API Keys</h3>
                                <p>These providers offer free tiers to get you started with AI debates</p>
                            </div>
                        </div>

                        <div className="free-api-grid">
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="free-api-card"
                            >
                                <div className="free-api-header">
                                    <img src="/assets/ai-logos/gemini.png" alt="Google" className="free-api-logo" />
                                    <div className="free-api-info">
                                        <span className="free-api-name">Google AI Studio</span>
                                        <span className="free-api-model">Gemini 2.5 Flash</span>
                                    </div>
                                    <ExternalLink size={16} className="free-api-arrow" />
                                </div>
                                <p className="free-api-desc">Generous free tier with 1M+ tokens/minute</p>
                                <Badge variant="success" size="sm">Recommended</Badge>
                            </a>

                            <a
                                href="https://console.groq.com/keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="free-api-card"
                            >
                                <div className="free-api-header">
                                    <div className="free-api-logo-placeholder groq">G</div>
                                    <div className="free-api-info">
                                        <span className="free-api-name">Groq Cloud</span>
                                        <span className="free-api-model">Llama 3.3, DeepSeek</span>
                                    </div>
                                    <ExternalLink size={16} className="free-api-arrow" />
                                </div>
                                <p className="free-api-desc">Lightning-fast inference, 14K+ requests/day</p>
                                <Badge variant="success" size="sm">Free Tier</Badge>
                            </a>

                            <a
                                href="https://openrouter.ai/keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="free-api-card"
                            >
                                <div className="free-api-header">
                                    <div className="free-api-logo-placeholder openrouter">OR</div>
                                    <div className="free-api-info">
                                        <span className="free-api-name">OpenRouter</span>
                                        <span className="free-api-model">Multiple Free Models</span>
                                    </div>
                                    <ExternalLink size={16} className="free-api-arrow" />
                                </div>
                                <p className="free-api-desc">Access free models like DeepSeek, Toppy, Zephyr</p>
                                <Badge variant="warning" size="sm">Some Free</Badge>
                            </a>

                            <a
                                href="https://api.together.ai/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="free-api-card"
                            >
                                <div className="free-api-header">
                                    <div className="free-api-logo-placeholder together">T</div>
                                    <div className="free-api-info">
                                        <span className="free-api-name">Together AI</span>
                                        <span className="free-api-model">Llama, DeepSeek</span>
                                    </div>
                                    <ExternalLink size={16} className="free-api-arrow" />
                                </div>
                                <p className="free-api-desc">$25 in free credits on signup</p>
                                <Badge variant="success" size="sm">$25 Free</Badge>
                            </a>
                        </div>
                    </Card>
                </motion.div>

                {/* Active Models Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card variant="glass" padding="lg" className="settings-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <Users size={24} />
                            </div>
                            <div className="section-info">
                                <h3>Active Council Members</h3>
                                <p>Select which AI models participate in debates (minimum 2)</p>
                            </div>
                        </div>

                        {/* Notice about paid models when using OpenRouter */}
                        {(settings.apiMode === 'openrouter' || !settings.apiMode) && (
                            <div className="paid-models-notice">
                                <Badge variant="warning">💰 Paid Models</Badge>
                                <p>
                                    These built-in models require <strong>OpenRouter credits</strong> to use.
                                    Add your own <strong>free models</strong> in the "Custom Models" section below.
                                </p>
                            </div>
                        )}

                        <div className="models-grid">
                            {/* Built-in Models - Show with "paid" indicator in OpenRouter mode */}
                            {MODEL_ORDER.map((modelId) => {
                                const model = AI_MODELS[modelId];
                                const isActive = settings.activeModels.includes(modelId);
                                const isOpenRouterMode = settings.apiMode === 'openrouter' || !settings.apiMode;

                                return (
                                    <button
                                        key={modelId}
                                        className={`model-toggle ${isActive ? 'active' : ''} ${isOpenRouterMode ? 'paid-model' : ''}`}
                                        onClick={() => handleToggleModel(modelId)}
                                        style={{
                                            '--model-color': model.color,
                                            '--model-bg': model.bgColor
                                        } as React.CSSProperties}
                                    >
                                        <div className="model-avatar">
                                            {model.iconImage ? (
                                                <img src={model.iconImage} alt={model.name} className="model-avatar-img" />
                                            ) : (
                                                model.icon
                                            )}
                                        </div>
                                        <div className="model-details">
                                            <span className="model-name">
                                                {model.name}
                                                {isOpenRouterMode && <span className="paid-tag">$</span>}
                                            </span>
                                            <span className="model-company">{model.company}</span>
                                        </div>
                                        <div className="model-check">
                                            {isActive && <Check size={18} />}
                                        </div>
                                    </button>
                                );
                            })}
                            {/* Custom Models */}
                            {(settings.customModels || []).map((model) => {
                                const isActive = settings.activeModels.includes(model.id as AIModelId);

                                return (
                                    <button
                                        key={model.id}
                                        className={`model-toggle ${isActive ? 'active' : ''}`}
                                        onClick={() => handleToggleModel(model.id as AIModelId)}
                                        style={{
                                            '--model-color': model.color,
                                            '--model-bg': model.bgColor
                                        } as React.CSSProperties}
                                    >
                                        <div className="model-avatar">
                                            {model.iconDataUrl ? (
                                                <img src={model.iconDataUrl} alt={model.name} className="model-avatar-img" />
                                            ) : (
                                                <Palette size={20} style={{ color: model.color }} />
                                            )}
                                        </div>
                                        <div className="model-details">
                                            <span className="model-name">{model.name}</span>
                                            <span className="model-company">{model.company}</span>
                                        </div>
                                        <div className="model-check">
                                            {isActive && <Check size={18} />}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </motion.div>

                {/* Custom Models Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                >
                    <Card variant="glass" padding="lg" className="settings-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <Plus size={24} />
                            </div>
                            <div className="section-info">
                                <h3>Add Custom AI Models</h3>
                                <p>Add your own AI models with custom logos and API configurations</p>
                            </div>
                        </div>

                        {/* Existing Custom Models */}
                        {(settings.customModels || []).length > 0 && (
                            <div className="custom-models-list">
                                {settings.customModels.map((model) => (
                                    <div
                                        key={model.id}
                                        className="custom-model-item"
                                        style={{
                                            '--model-color': model.color,
                                            '--model-bg': model.bgColor
                                        } as React.CSSProperties}
                                    >
                                        <div className="model-avatar">
                                            {model.iconDataUrl ? (
                                                <img src={model.iconDataUrl} alt={model.name} className="model-avatar-img" />
                                            ) : (
                                                <Palette size={20} />
                                            )}
                                        </div>
                                        <div className="model-details">
                                            <span className="model-name">{model.name}</span>
                                            <span className="model-company">{model.company}</span>
                                        </div>
                                        <span className="custom-model-id">{model.openRouterModel}</span>
                                        <button
                                            className="delete-custom-model"
                                            onClick={() => handleDeleteCustomModel(model.id)}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add Form Toggle */}
                        {!showAddForm ? (
                            <Button
                                variant="secondary"
                                onClick={() => setShowAddForm(true)}
                                leftIcon={<Plus size={18} />}
                                className="add-model-btn"
                            >
                                Add New AI Model
                            </Button>
                        ) : (
                            <div className="add-custom-model-form">
                                <div className="form-row">
                                    <Input
                                        label="Model Name"
                                        value={customName}
                                        onChange={(e) => setCustomName(e.target.value)}
                                        placeholder="e.g. Llama 3"
                                    />
                                    <Input
                                        label="Company"
                                        value={customCompany}
                                        onChange={(e) => setCustomCompany(e.target.value)}
                                        placeholder="e.g. Meta"
                                    />
                                </div>

                                <Input
                                    label="OpenRouter Model ID"
                                    value={customModelId}
                                    onChange={(e) => setCustomModelId(e.target.value)}
                                    placeholder="e.g. meta-llama/llama-3.1-70b-instruct"
                                    helperText="Find model IDs at openrouter.ai/models"
                                />

                                <Input
                                    label="Description (optional)"
                                    value={customDescription}
                                    onChange={(e) => setCustomDescription(e.target.value)}
                                    placeholder="Brief description of the model"
                                />

                                {/* Logo Upload */}
                                <div className="form-field">
                                    <label className="form-label">Model Logo (PNG)</label>
                                    <div className="logo-upload-area">
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            ref={fileInputRef}
                                            onChange={handleLogoUpload}
                                            className="hidden-input"
                                        />
                                        {customLogo ? (
                                            <div className="logo-preview">
                                                <img src={customLogo} alt="Logo preview" />
                                                <button onClick={() => setCustomLogo(undefined)}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="upload-btn"
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <Upload size={20} />
                                                <span>Upload Logo</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Color Selection */}
                                <div className="form-field">
                                    <label className="form-label">Accent Color</label>
                                    <div className="color-presets">
                                        {COLOR_PRESETS.map((preset, i) => (
                                            <button
                                                key={i}
                                                className={`color-preset ${customColor === preset.color ? 'selected' : ''}`}
                                                style={{ backgroundColor: preset.color }}
                                                onClick={() => handleColorSelect(preset.color, preset.bg)}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <Button
                                        variant="ghost"
                                        onClick={() => setShowAddForm(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleAddCustomModel}
                                        disabled={!customName || !customModelId}
                                        leftIcon={<Plus size={18} />}
                                    >
                                        Add Model
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </motion.div>

                {/* Debate Intensity Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card variant="glass" padding="lg" className="settings-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <Gauge size={24} />
                            </div>
                            <div className="section-info">
                                <h3>Debate Intensity</h3>
                                <p>Control how many rounds of discussion occur</p>
                            </div>
                        </div>

                        <div className="intensity-options">
                            {(['quick', 'standard', 'deep'] as const).map((intensity) => {
                                const isActive = settings.debateIntensity === intensity;
                                const rounds = intensity === 'quick' ? 1 : intensity === 'standard' ? 3 : 5;
                                const descriptions = {
                                    quick: 'Fast results, less discussion',
                                    standard: 'Balanced deliberation',
                                    deep: 'Thorough analysis, longer debates'
                                };

                                return (
                                    <button
                                        key={intensity}
                                        className={`intensity-option ${isActive ? 'active' : ''}`}
                                        onClick={() => handleIntensityChange(intensity)}
                                    >
                                        <div className="intensity-header">
                                            <span className="intensity-name">{intensity}</span>
                                            <span className="intensity-rounds">{rounds} round{rounds > 1 ? 's' : ''}</span>
                                        </div>
                                        <span className="intensity-desc">{descriptions[intensity]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </motion.div>

                {/* Reset Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="reset-section"
                >
                    <Button
                        variant="ghost"
                        onClick={resetSettings}
                        leftIcon={<RotateCcw size={18} />}
                    >
                        Reset to Defaults
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
