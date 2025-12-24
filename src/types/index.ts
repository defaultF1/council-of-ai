// Type Definitions for AI Council

import { type AIModelId, type DebateStage } from '../styles/theme';

// ===== Message Types =====

export interface ModelResponse {
    modelId: AIModelId;
    content: string;
    timestamp: Date;
    isLoading?: boolean;
    error?: string;
}

export interface DebateMessage {
    id: string;
    modelId: AIModelId;
    content: string;
    timestamp: Date;
    mentionedModels?: AIModelId[];
    agreementWith?: AIModelId;
    disagreementWith?: AIModelId;
    round: number;
}

export interface FinalVerdict {
    winnerId: AIModelId;
    winnerResponse: string;
    supportingStatements: {
        modelId: AIModelId;
        statement: string;
        agrees: boolean;
    }[];
    summary: string;
}

// ===== Session Types =====

export interface DebateSession {
    id: string;
    query: string;
    createdAt: Date;
    updatedAt: Date;
    stage: DebateStage;
    initialResponses: ModelResponse[];
    debateMessages: DebateMessage[];
    verdict?: FinalVerdict;
    activeModels: AIModelId[];
    currentRound: number;
    maxRounds: number;
    isComplete: boolean;
}

export interface ChatHistoryItem {
    id: string;
    query: string;
    preview: string;
    createdAt: Date;
    isComplete: boolean;
    winnerId?: AIModelId;
}

// ===== Settings Types =====

// Custom AI model defined by user
export interface CustomAIModel {
    id: string;
    name: string;
    company: string;
    color: string;
    bgColor: string;
    iconDataUrl?: string; // Base64 encoded image
    openRouterModel: string; // API model ID
    description: string;
}

// Individual provider API keys
export interface ProviderApiKeys {
    anthropic: string;  // Claude
    openai: string;     // ChatGPT
    google: string;     // Gemini
    xai: string;        // Grok
    deepseek: string;   // DeepSeek
}

// Model version selections for each provider
export interface ProviderModelVersions {
    anthropic: string;  // e.g., 'claude-opus-4-20251124'
    openai: string;     // e.g., 'gpt-4o'
    google: string;     // e.g., 'gemini-2.0-flash'
    xai: string;        // e.g., 'grok-3'
    deepseek: string;   // e.g., 'deepseek-chat'
}

// Available model options for each provider (December 2025 - verified)
export const MODEL_OPTIONS = {
    anthropic: [
        { id: 'claude-opus-4-5-20251124', name: 'Claude Opus 4.5 (Latest)', description: 'Flagship - best for coding & agents' },
        { id: 'claude-sonnet-4-5-20250929', name: 'Claude Sonnet 4.5', description: 'Fast & highly capable' },
        { id: 'claude-haiku-4-5-20251015', name: 'Claude Haiku 4.5', description: 'Speed optimized' },
        { id: 'claude-opus-4-1-20250805', name: 'Claude Opus 4.1', description: 'Previous flagship' },
        { id: 'claude-sonnet-4-20250522', name: 'Claude Sonnet 4', description: 'Balanced performance' },
        { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', description: 'Legacy - still available' },
    ],
    openai: [
        { id: 'gpt-5.2', name: 'GPT-5.2 (Latest)', description: 'Best for coding & agentic tasks' },
        { id: 'gpt-5.2-pro', name: 'GPT-5.2 Pro', description: 'Smarter & more precise' },
        { id: 'gpt-5-mini', name: 'GPT-5 Mini', description: 'Fast & cost-efficient' },
        { id: 'gpt-4.1', name: 'GPT-4.1', description: 'Previous generation flagship' },
        { id: 'gpt-4o', name: 'GPT-4o', description: 'Multimodal (being deprecated)' },
        { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'Fast & affordable' },
    ],
    google: [
        { id: 'gemini-3-pro', name: 'Gemini 3 Pro (Latest)', description: 'Reasoning-first model' },
        { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Complex reasoning & coding' },
        { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Lightning fast' },
        { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', description: 'Speed & cost optimized' },
        { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'General purpose' },
        { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: 'Legacy - good compatibility' },
    ],
    xai: [
        { id: 'grok-4', name: 'Grok 4 (Latest)', description: 'Advanced reasoning & tool use' },
        { id: 'grok-4-fast-reasoning', name: 'Grok 4 Fast Reasoning', description: '2M context, cost-efficient' },
        { id: 'grok-4-fast-non-reasoning', name: 'Grok 4 Fast', description: '2M context, fast inference' },
        { id: 'grok-3', name: 'Grok 3', description: 'Previous flagship' },
        { id: 'grok-3-mini', name: 'Grok 3 Mini', description: 'Lightweight & fast' },
    ],
    deepseek: [
        { id: 'deepseek-v3.2', name: 'DeepSeek V3.2 (Latest)', description: 'Best general intelligence' },
        { id: 'deepseek-v3.2-speciale', name: 'DeepSeek V3.2 Speciale', description: 'Max reasoning (API only)' },
        { id: 'deepseek-r1-0528', name: 'DeepSeek R1', description: 'Reasoning specialist' },
        { id: 'deepseek-chat', name: 'DeepSeek Chat', description: 'General chat (legacy)' },
        { id: 'deepseek-coder', name: 'DeepSeek Coder', description: 'Code specialized' },
    ]
};

export interface AppSettings {
    // API Mode: 'openrouter' = single unified key, 'direct' = individual provider keys
    apiMode: 'openrouter' | 'direct';
    // OpenRouter unified API key (works for all models)
    apiKey: string;
    // Individual provider API keys (for direct mode)
    providerKeys: ProviderApiKeys;
    // Selected model versions for each provider
    modelVersions: ProviderModelVersions;
    activeModels: AIModelId[];
    customModels: CustomAIModel[];
    debateIntensity: 'quick' | 'standard' | 'deep';
    maxRounds: number;
    streamResponses: boolean;
    showTimestamps: boolean;
    autoScroll: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
    apiMode: 'openrouter',
    apiKey: '',
    providerKeys: {
        anthropic: '',
        openai: '',
        google: '',
        xai: '',
        deepseek: ''
    },
    modelVersions: {
        anthropic: 'claude-sonnet-4-5-20250929',  // Claude Sonnet 4.5 as default (good balance)
        openai: 'gpt-5.2',                         // Latest GPT
        google: 'gemini-2.5-flash',                // Fast & reliable
        xai: 'grok-4',                             // Latest Grok
        deepseek: 'deepseek-v3.2'                  // Latest DeepSeek
    },
    activeModels: ['claude', 'chatgpt', 'gemini', 'grok', 'deepseek'],
    customModels: [],
    debateIntensity: 'standard',
    maxRounds: 3,
    streamResponses: true,
    showTimestamps: true,
    autoScroll: true
};

// ===== API Types =====

export interface OpenRouterRequest {
    model: string;
    messages: {
        role: 'system' | 'user' | 'assistant';
        content: string;
    }[];
    stream?: boolean;
    temperature?: number;
    max_tokens?: number;
}

export interface OpenRouterResponse {
    id: string;
    choices: {
        message: {
            role: string;
            content: string;
        };
        finish_reason: string;
    }[];
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

// ===== UI State Types =====

export interface DebateState {
    session: DebateSession | null;
    isLoading: boolean;
    error: string | null;
    streamingModelId: AIModelId | null;
}

export interface UIState {
    sidebarOpen: boolean;
    settingsOpen: boolean;
    activeTab: 'debate' | 'history' | 'settings';
}
