// API Service - Supports OpenRouter and Direct Provider APIs
import { AI_MODELS, type AIModelId } from '../styles/theme';
import { type OpenRouterRequest, type OpenRouterResponse, type AppSettings } from '../types';

// ===== API Endpoints =====
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Direct API URLs (used for fallback, but mainly we use Vercel serverless functions)
const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

// Vercel API Routes (used when deployed - bypasses CORS)
const getApiBaseUrl = () => {
    // In production (Vercel), use relative URLs to our API routes
    // In development, we'll use the direct APIs (which may fail due to CORS)
    if (typeof window !== 'undefined') {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        return isLocalhost ? null : ''; // null = use direct APIs, '' = use relative /api routes
    }
    return null;
};

// Message format used across providers
export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

// ===== Provider-specific API calls =====
// These functions use Vercel API routes when deployed (production) to bypass CORS
// On localhost, they attempt direct calls (which may fail due to CORS)

// Anthropic Claude API
async function callAnthropic(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
    const apiBase = getApiBaseUrl();

    // Use Vercel API route in production
    if (apiBase !== null) {
        const response = await fetch(`${apiBase}/api/anthropic`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, model, messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Anthropic API error: ${response.status}`);
        return data.content || '';
    }

    // Direct API call (localhost - may fail due to CORS)
    const systemMessage = messages.find(m => m.role === 'system')?.content || '';
    const userMessages = messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
    }));

    const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
            model: model,
            max_tokens: 2048,
            system: systemMessage,
            messages: userMessages
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text || '';
}

// OpenAI ChatGPT API
async function callOpenAI(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
    const apiBase = getApiBaseUrl();

    // Use Vercel API route in production
    if (apiBase !== null) {
        const response = await fetch(`${apiBase}/api/openai`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, model, messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `OpenAI API error: ${response.status}`);
        return data.content || '';
    }

    // Direct API call (localhost)
    const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: model,
            messages,
            max_tokens: 2048,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}

// Google Gemini API
async function callGoogle(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
    const apiBase = getApiBaseUrl();

    // Use Vercel API route in production
    if (apiBase !== null) {
        const response = await fetch(`${apiBase}/api/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, model, messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Google API error: ${response.status}`);
        return data.content || '';
    }

    // Direct API call (localhost)
    const contents = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
    }));

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents,
            generationConfig: {
                maxOutputTokens: 2048,
                temperature: 0.7
            }
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `Google API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// xAI Grok API
async function callXAI(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
    const apiBase = getApiBaseUrl();

    // Use Vercel API route in production
    if (apiBase !== null) {
        const response = await fetch(`${apiBase}/api/xai`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, model, messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `xAI API error: ${response.status}`);
        return data.content || '';
    }

    // Direct API call (localhost)
    const response = await fetch(XAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: model,
            messages,
            max_tokens: 2048,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `xAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}

// DeepSeek API
async function callDeepSeek(apiKey: string, model: string, messages: ChatMessage[]): Promise<string> {
    const apiBase = getApiBaseUrl();

    // Use Vercel API route in production
    if (apiBase !== null) {
        const response = await fetch(`${apiBase}/api/deepseek`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, model, messages })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `DeepSeek API error: ${response.status}`);
        return data.content || '';
    }

    // Direct API call (localhost)
    const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: model,
            messages,
            max_tokens: 2048,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
}

// ===== OpenRouter API (original) =====
export async function callOpenRouter(
    apiKey: string,
    modelId: AIModelId,
    messages: ChatMessage[],
    options?: {
        stream?: boolean;
        temperature?: number;
        maxTokens?: number;
    }
): Promise<string> {
    const model = AI_MODELS[modelId];

    const request: OpenRouterRequest = {
        model: model.openRouterModel,
        messages,
        stream: options?.stream ?? false,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048
    };

    const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer': window.location.origin,
            'X-Title': 'AI Council'
        },
        body: JSON.stringify(request)
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `API error: ${response.status}`);
    }

    const data: OpenRouterResponse = await response.json();
    return data.choices[0]?.message?.content || '';
}

// ===== Unified Model Caller =====
// This is the main entry point - routes to the correct API based on settings
export async function callModel(
    settings: AppSettings,
    modelId: AIModelId,
    messages: ChatMessage[]
): Promise<string> {
    // If using OpenRouter mode
    if (settings.apiMode === 'openrouter' || !settings.apiMode) {
        if (!settings.apiKey) {
            throw new Error('OpenRouter API key not configured');
        }
        return callOpenRouter(settings.apiKey, modelId, messages);
    }

    // Direct API mode - route to the correct provider
    const providerKeys = settings.providerKeys || {};
    const modelVersions = settings.modelVersions || {
        anthropic: 'claude-sonnet-4-5-20250929',
        openai: 'gpt-5.2',
        google: 'gemini-2.5-flash',
        xai: 'grok-4',
        deepseek: 'deepseek-v3.2'
    };

    switch (modelId) {
        case 'claude': {
            const key = providerKeys.anthropic;
            if (!key) throw new Error('Anthropic API key not configured for Claude');
            return callAnthropic(key, modelVersions.anthropic, messages);
        }
        case 'chatgpt': {
            const key = providerKeys.openai;
            if (!key) throw new Error('OpenAI API key not configured for ChatGPT');
            return callOpenAI(key, modelVersions.openai, messages);
        }
        case 'gemini': {
            const key = providerKeys.google;
            if (!key) throw new Error('Google API key not configured for Gemini');
            return callGoogle(key, modelVersions.google, messages);
        }
        case 'grok': {
            const key = providerKeys.xai;
            if (!key) throw new Error('xAI API key not configured for Grok');
            return callXAI(key, modelVersions.xai, messages);
        }
        case 'deepseek': {
            const key = providerKeys.deepseek;
            if (!key) throw new Error('DeepSeek API key not configured');
            return callDeepSeek(key, modelVersions.deepseek, messages);
        }
        default:
            // For custom models, try OpenRouter if key is available
            if (settings.apiKey) {
                return callOpenRouter(settings.apiKey, modelId, messages);
            }
            throw new Error(`No API key configured for model: ${modelId}`);
    }
}

// Parallel call to all models using unified caller
export async function callAllModels(
    settings: AppSettings,
    modelIds: AIModelId[],
    messages: ChatMessage[],
    onResponse?: (modelId: AIModelId, response: string) => void,
    onError?: (modelId: AIModelId, error: string) => void
): Promise<Map<AIModelId, string>> {
    const results = new Map<AIModelId, string>();

    const promises = modelIds.map(async (modelId) => {
        try {
            const response = await callModel(settings, modelId, messages);
            results.set(modelId, response);
            onResponse?.(modelId, response);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            onError?.(modelId, message);
        }
    });

    await Promise.allSettled(promises);
    return results;
}

// Generate system prompts for different stages
export const SYSTEM_PROMPTS = {
    opening: (query: string) => `You are an AI participating in a council deliberation. A user has asked: "${query}"

Provide your initial, independent analysis and answer to this question. Be thorough but concise. Focus on accuracy and helpfulness.`,

    debate: (query: string, allResponses: string, modelName: string) => `You are ${modelName} participating in an AI council debate. The original question was: "${query}"

Here are all the AI responses so far:
${allResponses}

Now critique, discuss, and build upon the other responses:
- Point out any inaccuracies or weaknesses you notice
- Acknowledge strong points from other AIs
- Defend or revise your own position
- Use @ModelName when referencing other AIs (e.g., @Claude, @ChatGPT, @Gemini, @Grok, @DeepSeek)

Be constructive and aim to help find the best answer.`,

    convergence: (query: string, debateHistory: string, modelName: string) => `You are ${modelName} in the final stage of an AI council debate. The question was: "${query}"

Here is the full debate:
${debateHistory}

The council is now converging on the best answer. Based on the discussion:
- State which response or combination you believe is most accurate
- Explain briefly why
- Add any final refinements

Format: "I agree with @ModelName's approach because... [your reasoning]"`,

    verdict: (query: string, debateHistory: string, winnerName: string) => `You are providing the final verdict for this AI council debate. The question was: "${query}"

The debate history:
${debateHistory}

The council has determined that ${winnerName}'s response was most accurate. 
Provide a comprehensive, synthesized final answer that incorporates the best insights from the entire discussion.
Make this the definitive answer to the user's question.`
};

// Demo mode responses for testing without API key
export const DEMO_RESPONSES = {
    claude: {
        opening: "As Claude, I'll provide a thoughtful analysis. Let me break this down systematically, considering multiple perspectives and potential nuances...",
        debate: "Looking at the responses, I notice @ChatGPT makes excellent points about the fundamentals. However, I'd like to add some important considerations that weren't fully addressed...",
        agreement: "✓ I agree with the synthesized approach. It captures the essential elements while remaining practical."
    },
    chatgpt: {
        opening: "Great question! I'll explore this comprehensively. Here are the key aspects to consider when approaching this topic...",
        debate: "@Claude raises valid points about nuance. Building on @DeepSeek's technical analysis, I believe we should also consider the practical implications...",
        agreement: "✓ This covers the topic well. The collaborative approach has produced a more complete answer than any single perspective."
    },
    gemini: {
        opening: "Let me analyze this systematically. Based on current knowledge and research, the most effective approach would involve...",
        debate: "I appreciate @Grok's unconventional take, though I'd temper it with @Claude's more measured approach. The data suggests...",
        agreement: "✓ The final answer integrates multiple valid viewpoints effectively."
    },
    grok: {
        opening: "Alright, let's cut through the usual advice here. While everyone will tell you the conventional wisdom, here's what actually works...",
        debate: "Look, @ChatGPT and @Claude are playing it safe. @DeepSeek gets it though - sometimes you need to challenge the standard approach...",
        agreement: "✓ Yeah, that's a solid synthesis. I'd just add: don't be afraid to experiment!"
    },
    deepseek: {
        opening: "I'll provide a thorough technical analysis. The most efficient approach, based on empirical evidence, involves several key factors...",
        debate: "@Gemini's analytical framework is sound. Combining this with @Claude's emphasis on nuance and @Grok's practical edge gives us a complete picture...",
        agreement: "✓ The comprehensive answer addresses all major considerations. Well synthesized."
    }
};

