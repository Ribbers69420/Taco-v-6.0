import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { QuantumCognitiveState, runLocalHighThinking } from '@/lib/quantum-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const promptText: string = body.prompt || 'Explain quantum cognitive entanglement in 5D phi-space';
    const contextText: string =
      body.context ||
      'Hilbert space operator algebra, unitary Phi-layer transformations, and decoherence bounds.';

    // Build deterministic local Hilbert state for baseline metrics & offline fallback
    const localState = new QuantumCognitiveState();
    localState.initializePrompt(promptText);
    localState.addContext(contextText);
    localState.initializeResponse();
    const metrics = localState.getMetrics();
    const fallbackResult = runLocalHighThinking(
      promptText,
      contextText,
      metrics,
      localState.response!.vector
    );

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || body.forceOffline === true) {
      return NextResponse.json(fallbackResult);
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-argon',
        contents: `Prompt: ${promptText}\nContext: ${contextText}\n\nProvide a rigorous Quantum-Cognitive Hilbert Space analysis covering: (1) Dominant Eigenstate Resolution, (2) Sub-System Entanglement Tensor dynamics, and (3) Unitary Phi-Manifold recommendations.`,
        config: {
          systemInstruction:
            'You are the Quantum Taco v6.0 High-Thinking Scientific Engine. Formulate concise, mathematically grounded analyses using Hilbert space operators, Von Neumann entanglement entropy, and Golden Ratio (Phi = 1.618) unitary transformations.',
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.HIGH,
          },
        },
      });

      const candidateParts = response.candidates?.[0]?.content?.parts || [];
      const thoughtSteps: string[] = [];
      for (const part of candidateParts) {
        const anyPart = part as unknown as { thought?: boolean; text?: string };
        if (anyPart.thought && anyPart.text) {
          thoughtSteps.push(anyPart.text.trim());
        }
      }

      const synthesisText = response.text || fallbackResult.synthesis;
      return NextResponse.json({
        mode: 'gemini-4-argon-high',
        thinkingSteps: thoughtSteps.length > 0 ? thoughtSteps : fallbackResult.thinkingSteps,
        synthesis: synthesisText,
        eigenvalueSpectrum: fallbackResult.eigenvalueSpectrum,
        coherenceDelta: fallbackResult.coherenceDelta,
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Seamless local high-thinking fallback when offline or without paid API key
      return NextResponse.json(fallbackResult);
    }
  } catch {
    return NextResponse.json(
      { error: 'Invalid quantum thinking payload' },
      { status: 400 }
    );
  }
}
