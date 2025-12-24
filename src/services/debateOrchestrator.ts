// Debate Orchestrator Service
// Manages the multi-stage debate flow

import { type AIModelId, AI_MODELS, DEBATE_STAGES, type DebateStage } from '../styles/theme';
import { type DebateSession, type ModelResponse, type DebateMessage, type FinalVerdict, type AppSettings } from '../types';
import { callModel, SYSTEM_PROMPTS, DEMO_RESPONSES, type ChatMessage } from './api';
import { generateId } from './storage';

export interface DebateOptions {
    settings: AppSettings;  // Full settings object instead of just apiKey
    models: AIModelId[];
    maxRounds: number;
    demoMode?: boolean;
}

export interface DebateCallbacks {
    onStageChange: (stage: DebateStage) => void;
    onInitialResponse: (modelId: AIModelId, response: string) => void;
    onDebateMessage: (message: DebateMessage) => void;
    onError: (modelId: AIModelId, error: string) => void;
    onComplete: (verdict: FinalVerdict) => void;
}

// Run the complete debate flow
export async function runDebate(
    query: string,
    options: DebateOptions,
    callbacks: DebateCallbacks
): Promise<DebateSession> {
    const { settings, models, maxRounds, demoMode } = options;
    const sessionId = generateId();

    const session: DebateSession = {
        id: sessionId,
        query,
        createdAt: new Date(),
        updatedAt: new Date(),
        stage: DEBATE_STAGES.OPENING_ARGUMENTS,
        initialResponses: [],
        debateMessages: [],
        activeModels: models,
        currentRound: 0,
        maxRounds,
        isComplete: false
    };

    try {
        // Stage 1: Opening Arguments
        callbacks.onStageChange(DEBATE_STAGES.OPENING_ARGUMENTS);
        session.initialResponses = await getInitialResponses(query, settings, models, demoMode, callbacks);

        // Stage 2: Debate
        callbacks.onStageChange(DEBATE_STAGES.DEBATE);
        session.debateMessages = await runDebateRounds(
            query,
            session.initialResponses,
            settings,
            models,
            maxRounds,
            demoMode,
            callbacks
        );

        // Stage 3: Convergence
        callbacks.onStageChange(DEBATE_STAGES.CONVERGENCE);
        const convergenceMessages = await runConvergence(
            query,
            session.initialResponses,
            session.debateMessages,
            settings,
            models,
            demoMode,
            callbacks
        );
        session.debateMessages.push(...convergenceMessages);

        // Stage 4: Verdict
        callbacks.onStageChange(DEBATE_STAGES.VERDICT);
        session.verdict = await generateVerdict(
            query,
            session.initialResponses,
            session.debateMessages,
            settings,
            models,
            demoMode
        );
        callbacks.onComplete(session.verdict);

        session.stage = DEBATE_STAGES.VERDICT;
        session.isComplete = true;
        session.updatedAt = new Date();

    } catch (error) {
        console.error('Debate error:', error);
        throw error;
    }

    return session;
}

// Stage 1: Get initial responses from all models
async function getInitialResponses(
    query: string,
    settings: AppSettings,
    models: AIModelId[],
    demoMode: boolean | undefined,
    callbacks: DebateCallbacks
): Promise<ModelResponse[]> {
    const responses: ModelResponse[] = [];

    if (demoMode) {
        // Demo mode: use canned responses with delays
        for (const modelId of models) {
            await delay(500 + Math.random() * 1000);
            const content = DEMO_RESPONSES[modelId].opening +
                `\n\nRegarding "${query}", I believe the key considerations are:\n\n1. Understanding the context\n2. Applying best practices\n3. Considering edge cases\n\nThis forms a solid foundation for addressing the question.`;

            responses.push({
                modelId,
                content,
                timestamp: new Date()
            });
            callbacks.onInitialResponse(modelId, content);
        }
    } else {
        // Real API calls
        const messages: ChatMessage[] = [{ role: 'user' as const, content: SYSTEM_PROMPTS.opening(query) }];

        const promises = models.map(async (modelId) => {
            try {
                const content = await callModel(settings, modelId, messages);
                const response: ModelResponse = { modelId, content, timestamp: new Date() };
                responses.push(response);
                callbacks.onInitialResponse(modelId, content);
            } catch (error) {
                callbacks.onError(modelId, error instanceof Error ? error.message : 'Unknown error');
                responses.push({
                    modelId,
                    content: '',
                    timestamp: new Date(),
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        });

        await Promise.allSettled(promises);
    }

    return responses;
}

// Stage 2: Run debate rounds
async function runDebateRounds(
    query: string,
    initialResponses: ModelResponse[],
    settings: AppSettings,
    models: AIModelId[],
    maxRounds: number,
    demoMode: boolean | undefined,
    callbacks: DebateCallbacks
): Promise<DebateMessage[]> {
    const messages: DebateMessage[] = [];

    for (let round = 1; round <= maxRounds; round++) {
        const allResponsesText = formatResponses(initialResponses, messages);

        for (const modelId of models) {
            await delay(demoMode ? 800 : 0);

            let content: string;

            if (demoMode) {
                content = DEMO_RESPONSES[modelId].debate;
            } else {
                const model = AI_MODELS[modelId];
                const prompt = SYSTEM_PROMPTS.debate(query, allResponsesText, model.name);
                content = await callModel(settings, modelId, [
                    { role: 'user', content: prompt }
                ]);
            }

            // Parse mentions from content
            const mentionedModels = parseMentions(content);
            const { agreementWith, disagreementWith } = parseStance(content);

            const message: DebateMessage = {
                id: generateId(),
                modelId,
                content,
                timestamp: new Date(),
                mentionedModels,
                agreementWith,
                disagreementWith,
                round
            };

            messages.push(message);
            callbacks.onDebateMessage(message);
        }
    }

    return messages;
}

// Stage 3: Convergence
async function runConvergence(
    query: string,
    initialResponses: ModelResponse[],
    debateMessages: DebateMessage[],
    settings: AppSettings,
    models: AIModelId[],
    demoMode: boolean | undefined,
    callbacks: DebateCallbacks
): Promise<DebateMessage[]> {
    const messages: DebateMessage[] = [];
    const allHistory = formatResponses(initialResponses, debateMessages);
    const round = debateMessages.length > 0 ? debateMessages[debateMessages.length - 1].round + 1 : 1;

    for (const modelId of models) {
        await delay(demoMode ? 600 : 0);

        let content: string;

        if (demoMode) {
            const otherModel = models.find(id => id !== modelId) || 'deepseek';
            content = `I agree with @${AI_MODELS[otherModel].name}'s analysis. After considering all perspectives, this approach provides the most comprehensive answer.`;
        } else {
            const model = AI_MODELS[modelId];
            const prompt = SYSTEM_PROMPTS.convergence(query, allHistory, model.name);
            content = await callModel(settings, modelId, [
                { role: 'user', content: prompt }
            ]);
        }

        const mentionedModels = parseMentions(content);
        const { agreementWith } = parseStance(content);

        const message: DebateMessage = {
            id: generateId(),
            modelId,
            content,
            timestamp: new Date(),
            mentionedModels,
            agreementWith,
            round
        };

        messages.push(message);
        callbacks.onDebateMessage(message);
    }

    return messages;
}

// Stage 4: Generate final verdict
async function generateVerdict(
    query: string,
    initialResponses: ModelResponse[],
    debateMessages: DebateMessage[],
    settings: AppSettings,
    models: AIModelId[],
    demoMode: boolean | undefined
): Promise<FinalVerdict> {
    // Determine winner based on agreement count
    const agreementCounts = new Map<AIModelId, number>();
    models.forEach(id => agreementCounts.set(id, 0));

    debateMessages.forEach(msg => {
        if (msg.agreementWith) {
            agreementCounts.set(msg.agreementWith, (agreementCounts.get(msg.agreementWith) || 0) + 1);
        }
    });

    let winnerId: AIModelId = models[0];
    let maxAgreements = 0;
    agreementCounts.forEach((count, id) => {
        if (count > maxAgreements) {
            maxAgreements = count;
            winnerId = id;
        }
    });

    // If no clear winner, pick randomly weighted toward center
    if (maxAgreements === 0) {
        winnerId = models[Math.floor(models.length / 2)];
    }

    const winner = AI_MODELS[winnerId];
    let winnerResponse: string;

    if (demoMode) {
        winnerResponse = `Based on our council deliberation about "${query}", here is the comprehensive answer:\n\n` +
            `**Key Takeaways:**\n` +
            `1. Start with a solid foundation of fundamentals\n` +
            `2. Apply consistent practice with feedback\n` +
            `3. Balance theory with practical application\n` +
            `4. Stay motivated through achievable milestones\n\n` +
            `This approach combines the analytical rigor emphasized by some council members with the practical, motivation-focused insights from others.`;
    } else {
        const allHistory = formatResponses(initialResponses, debateMessages);
        const prompt = SYSTEM_PROMPTS.verdict(query, allHistory, winner.name);
        winnerResponse = await callModel(settings, winnerId, [
            { role: 'user', content: prompt }
        ]);
    }

    // Generate supporting statements
    const supportingStatements = models
        .filter(id => id !== winnerId)
        .map(modelId => ({
            modelId,
            statement: demoMode
                ? DEMO_RESPONSES[modelId].agreement
                : `I concur with ${winner.name}'s comprehensive answer.`,
            agrees: true
        }));

    return {
        winnerId,
        winnerResponse,
        supportingStatements,
        summary: `After thorough deliberation, the AI Council agrees that ${winner.name}'s analysis provides the most comprehensive and accurate response.`
    };
}

// Utility functions
function formatResponses(initial: ModelResponse[], debate: DebateMessage[]): string {
    let text = '=== Initial Responses ===\n';
    initial.forEach(r => {
        text += `\n[${AI_MODELS[r.modelId].name}]: ${r.content}\n`;
    });

    if (debate.length > 0) {
        text += '\n=== Debate ===\n';
        debate.forEach(m => {
            text += `\n[${AI_MODELS[m.modelId].name}, Round ${m.round}]: ${m.content}\n`;
        });
    }

    return text;
}

function parseMentions(content: string): AIModelId[] {
    const mentions: AIModelId[] = [];
    const regex = /@(Claude|ChatGPT|Gemini|Grok|DeepSeek)/gi;
    let match;

    while ((match = regex.exec(content)) !== null) {
        const name = match[1].toLowerCase();
        const modelId = Object.keys(AI_MODELS).find(
            id => AI_MODELS[id as AIModelId].name.toLowerCase() === name
        ) as AIModelId | undefined;

        if (modelId && !mentions.includes(modelId)) {
            mentions.push(modelId);
        }
    }

    return mentions;
}

function parseStance(content: string): { agreementWith?: AIModelId; disagreementWith?: AIModelId } {
    let agreementWith: AIModelId | undefined;
    let disagreementWith: AIModelId | undefined;

    // Check for agreement patterns
    const agreePatterns = [
        /i agree with @?(\w+)/i,
        /@?(\w+) (?:is|makes|has) (?:right|correct|valid|excellent)/i,
        /(?:concur|align) with @?(\w+)/i
    ];

    for (const pattern of agreePatterns) {
        const match = content.match(pattern);
        if (match) {
            const name = match[1].toLowerCase();
            const modelId = Object.keys(AI_MODELS).find(
                id => AI_MODELS[id as AIModelId].name.toLowerCase() === name
            ) as AIModelId | undefined;
            if (modelId) {
                agreementWith = modelId;
                break;
            }
        }
    }

    // Check for disagreement patterns
    const disagreePatterns = [
        /i disagree with @?(\w+)/i,
        /@?(\w+) (?:is|are) (?:wrong|incorrect|mistaken)/i
    ];

    for (const pattern of disagreePatterns) {
        const match = content.match(pattern);
        if (match) {
            const name = match[1].toLowerCase();
            const modelId = Object.keys(AI_MODELS).find(
                id => AI_MODELS[id as AIModelId].name.toLowerCase() === name
            ) as AIModelId | undefined;
            if (modelId) {
                disagreementWith = modelId;
                break;
            }
        }
    }

    return { agreementWith, disagreementWith };
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Continue an existing debate with additional context
export async function continueDebate(
    session: DebateSession,
    additionalContext: string | undefined,
    options: DebateOptions,
    callbacks: DebateCallbacks
): Promise<DebateSession> {
    const { settings, models, demoMode } = options;

    console.log('continueDebate called with:', {
        sessionId: session.id,
        additionalContext,
        models,
        demoMode
    });

    // Signal that we're in debate mode
    callbacks.onStageChange(DEBATE_STAGES.DEBATE);

    // Add a new debate round with optional context
    const query = additionalContext
        ? `${session.query}\n\nAdditional context: ${additionalContext}`
        : session.query;

    console.log('Running additional debate round with query:', query);

    const newMessages = await runDebateRounds(
        query,
        session.initialResponses,
        settings,
        models,
        1, // Single additional round
        demoMode,
        callbacks
    );

    console.log('New messages generated:', newMessages.length);

    // Create a new session object with updated data
    const updatedSession: DebateSession = {
        ...session,
        debateMessages: [...session.debateMessages, ...newMessages],
        currentRound: session.currentRound + 1,
        updatedAt: new Date()
    };

    return updatedSession;
}

