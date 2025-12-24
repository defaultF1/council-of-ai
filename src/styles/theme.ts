// AI Model Definitions and Theme Constants

export type AIModelId = 'claude' | 'chatgpt' | 'gemini' | 'grok' | 'deepseek';

export interface AIModel {
  id: AIModelId;
  name: string;
  fullName: string;
  company: string;
  color: string;
  bgColor: string;
  icon: string;
  iconImage?: string; // Path to logo image
  openRouterModel: string;
  description: string;
}

export const AI_MODELS: Record<AIModelId, AIModel> = {
  claude: {
    id: 'claude',
    name: 'Claude',
    fullName: 'Claude 3.5 Sonnet',
    company: 'Anthropic',
    color: '#d97706',
    bgColor: 'rgba(217, 119, 6, 0.15)',
    icon: '🟠',
    iconImage: '/assets/ai-logos/claude.png',
    openRouterModel: 'anthropic/claude-3.5-sonnet',
    description: 'Thoughtful, nuanced, and safety-conscious'
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    fullName: 'GPT-4o',
    company: 'OpenAI',
    color: '#10a37f',
    bgColor: 'rgba(16, 163, 127, 0.15)',
    icon: '🟢',
    iconImage: '/assets/ai-logos/chatgpt.png',
    openRouterModel: 'openai/gpt-4o',
    description: 'Versatile, creative, and widely capable'
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    fullName: 'Gemini Pro',
    company: 'Google',
    color: '#4285f4',
    bgColor: 'rgba(66, 133, 244, 0.15)',
    icon: '🔵',
    iconImage: '/assets/ai-logos/gemini.png',
    openRouterModel: 'google/gemini-pro-1.5',
    description: 'Analytical, fact-focused, and efficient'
  },
  grok: {
    id: 'grok',
    name: 'Grok',
    fullName: 'Grok-2',
    company: 'xAI',
    color: '#e11d48',
    bgColor: 'rgba(225, 29, 72, 0.15)',
    icon: '🔴',
    iconImage: '/assets/ai-logos/grok.png',
    openRouterModel: 'x-ai/grok-2-1212',
    description: 'Witty, direct, and unconventional'
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    fullName: 'DeepSeek Chat',
    company: 'DeepSeek',
    color: '#8b5cf6',
    bgColor: 'rgba(139, 92, 246, 0.15)',
    icon: '🟣',
    iconImage: '/assets/ai-logos/deepseek.png',
    openRouterModel: 'deepseek/deepseek-chat',
    description: 'Technical, thorough, and detail-oriented'
  }
};

export const MODEL_ORDER: AIModelId[] = ['claude', 'chatgpt', 'gemini', 'grok', 'deepseek'];

export const DEBATE_STAGES = {
  INITIAL: 'initial',
  OPENING_ARGUMENTS: 'opening_arguments',
  DEBATE: 'debate',
  CONVERGENCE: 'convergence',
  VERDICT: 'verdict'
} as const;

export type DebateStage = typeof DEBATE_STAGES[keyof typeof DEBATE_STAGES];

export const STAGE_INFO = {
  [DEBATE_STAGES.INITIAL]: {
    label: 'Ready',
    description: 'Waiting for your question',
    step: 0
  },
  [DEBATE_STAGES.OPENING_ARGUMENTS]: {
    label: 'Opening Arguments',
    description: 'Each AI provides their initial response',
    step: 1
  },
  [DEBATE_STAGES.DEBATE]: {
    label: 'Debate & Critique',
    description: 'AIs discuss and evaluate each other\'s responses',
    step: 2
  },
  [DEBATE_STAGES.CONVERGENCE]: {
    label: 'Convergence',
    description: 'AIs find common ground and refine answers',
    step: 3
  },
  [DEBATE_STAGES.VERDICT]: {
    label: 'Final Verdict',
    description: 'The council delivers the best answer',
    step: 4
  }
};
