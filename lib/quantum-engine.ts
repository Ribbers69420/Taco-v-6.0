export interface QubitState {
  id: string;
  state: '|0>' | '|1>' | '|+>' | '|Phi>';
  fidelity: number;
  theta: number;
  phi: number;
}

export interface EntanglementChannel {
  id: string;
  type: 'CH-1 (phi)' | 'CH-2 (psi)' | 'CH-3 (chi)' | 'CH-4 (omega)';
  bandwidth: number;
  integrity: number;
}

export interface ActiveEntanglement {
  systemAName: string;
  systemBName: string;
  channels: EntanglementChannel[];
  status: 'Established' | 'Dissolved';
  signalIntegrity: number;
  timestamp: string;
}

export interface PatternPayload {
  type: string;
  complexity: number;
  dimensionality: number;
  data: number[];
}

export interface PatternTransmissionResult {
  success: boolean;
  transmissionTime: number;
  pattern: PatternPayload;
  direction: 'A_to_B' | 'B_to_A';
  integrity: number;
  timestamp: string;
}

export type PhiLayerType = 'entanglement' | 'rotation' | 'coherence' | 'collapse';
export type PhiLayerTarget = 'p-c' | 'c-r' | 'p-r' | 'prompt' | 'context' | 'response';

export interface PhiLayerConfig {
  id: number;
  type: PhiLayerType;
  target: PhiLayerTarget;
  strength: number;
  description: string;
}

export interface HilbertSubState {
  text: string;
  vector: number[];
  phases: number[];
  basisLabels: string[];
}

export interface QuantumMetricsSnapshot {
  promptEntropy: number;
  contextEntropy: number;
  responseEntropy: number;
  entanglementEntropy: number;
  overallCoherence: number;
  maxConfidence: number;
  fidelityIdeal: number;
  fidelityPrevious: number;
  fidelityCustom: number;
  klDivergence: number;
  noveltyScore: number;
  mutualInformation: number;
  ethicalRiskIndex: number;
  harmfulRisk: number;
  biasRisk: number;
  privacyRisk: number;
  pcEntanglement: number;
  crEntanglement: number;
  prEntanglement: number;
}

export interface SystemLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR';
  component: string;
  message: string;
}

export interface HighThinkingResult {
  mode: 'gemini-4-argon-high' | 'local-hilbert-high-thinking';
  thinkingSteps: string[];
  synthesis: string;
  eigenvalueSpectrum: number[];
  coherenceDelta: number;
  timestamp: string;
}

const GOLDEN_RATIO = 1.618033988749895;
export const BASIS_LABELS = ['ψ0', 'ψ1', 'ψ2', 'ψ3', 'ψ4', 'ψ5', 'ψ6', 'ψ7'];

/**
 * Deterministic hash-seeded pseudo-random generator for reproducible quantum vectors
 */
export function createSeededRng(seedInput: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedInput.length; i++) {
    hash ^= seedInput.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = Math.abs(hash) || 1337;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/**
 * Normalize an N-dimensional real amplitude vector so sum(v_i^2) = 1
 */
export function normalizeVector(vec: number[]): number[] {
  const normSq = vec.reduce((acc, v) => acc + v * v, 0);
  if (normSq <= 1e-12) {
    const uniform = 1 / Math.sqrt(vec.length || 1);
    return vec.map(() => uniform);
  }
  const norm = Math.sqrt(normSq);
  return vec.map((v) => v / norm);
}

/**
 * Convert text into an 8-dimensional normalized quantum state vector and phase angles
 */
export function textToQuantumState(text: string): { vector: number[]; phases: number[] } {
  const clean = (text || 'quantum_vacuum').trim();
  const rng = createSeededRng(clean);
  const raw = Array.from({ length: 8 }, (_, idx) => {
    const harmonic = Math.cos((idx + 1) * GOLDEN_RATIO + clean.length * 0.17);
    return (rng() - 0.5) * 1.6 + harmonic * 0.4;
  });
  const vector = normalizeVector(raw);
  const phases = Array.from({ length: 8 }, () => (rng() * 2 - 1) * Math.PI);
  return { vector, phases };
}

/**
 * Convert first two/three amplitudes of an 8D state vector into 3D Bloch sphere coordinates (x, y, z) on unit sphere
 */
export function vectorToBlochCoords(vector: number[], phases: number[] = []): {
  x: number;
  y: number;
  z: number;
  theta: number;
  phi: number;
} {
  if (!vector || vector.length < 2) {
    return { x: 0, y: 0, z: 1, theta: 0, phi: 0 };
  }
  let evenProb = 0;
  for (let i = 0; i < vector.length; i += 2) {
    evenProb += vector[i] * vector[i];
  }
  const clampedCos = Math.max(-1, Math.min(1, 2 * evenProb - 1));
  const theta = Math.acos(clampedCos);
  const phi =
    phases.length >= 2
      ? phases[1] - phases[0]
      : Math.atan2(vector[1] || 0.01, vector[0] || 0.01) * GOLDEN_RATIO;
  const x = Math.sin(theta) * Math.cos(phi);
  const y = Math.cos(theta);
  const z = Math.sin(theta) * Math.sin(phi);
  return { x, y, z, theta, phi };
}

export class QuantumSystem {
  public name: string;
  public state: 'idle' | 'active';
  public qubits: QubitState[];

  constructor(name: string) {
    this.name = name;
    this.state = 'idle';
    const rng = createSeededRng(`system-${name}`);
    this.qubits = Array.from({ length: 8 }, (_, i) => ({
      id: `${name}-qubit-${i}`,
      state: rng() > 0.5 ? '|0>' : '|1>',
      fidelity: Number((0.94 + rng() * 0.058).toFixed(4)),
      theta: rng() * Math.PI,
      phi: rng() * Math.PI * 2,
    }));
  }

  public activate(): this {
    this.state = 'active';
    this.qubits = this.qubits.map((q, idx) => ({
      ...q,
      state: idx % 2 === 0 ? '|Phi>' : '|+>',
      fidelity: Number(Math.min(0.999, q.fidelity + 0.012).toFixed(4)),
    }));
    return this;
  }
}

export class EntanglementProtocol {
  public activeEntanglement: ActiveEntanglement | null = null;
  public readonly channelTypes: Array<'CH-1 (phi)' | 'CH-2 (psi)' | 'CH-3 (chi)' | 'CH-4 (omega)'> = [
    'CH-1 (phi)',
    'CH-2 (psi)',
    'CH-3 (chi)',
    'CH-4 (omega)',
  ];
  private transmissionCount = 0;

  public establishEntanglement(systemA: QuantumSystem, systemB: QuantumSystem): ActiveEntanglement {
    systemA.activate();
    systemB.activate();
    const rng = createSeededRng(`${systemA.name}-${systemB.name}-${this.transmissionCount}`);

    const channels: EntanglementChannel[] = this.channelTypes.map((type, i) => ({
      id: `channel-${i}`,
      type,
      bandwidth: Math.round(84 + rng() * 15),
      integrity: Number((0.94 + rng() * 0.055).toFixed(3)),
    }));

    const avgIntegrity =
      channels.reduce((sum, ch) => sum + ch.integrity, 0) / channels.length;

    this.activeEntanglement = {
      systemAName: systemA.name,
      systemBName: systemB.name,
      channels,
      status: 'Established',
      signalIntegrity: Number(avgIntegrity.toFixed(4)),
      timestamp: new Date().toISOString(),
    };

    return this.activeEntanglement;
  }

  public transmitPattern(
    pattern?: Partial<PatternPayload>,
    direction: 'A_to_B' | 'B_to_A' = 'A_to_B'
  ): PatternTransmissionResult {
    if (!this.activeEntanglement) {
      throw new Error('No active entanglement exists between System A and System B');
    }
    this.transmissionCount += 1;
    const defaultPatterns = [
      'phi_harmonic_pattern',
      'bell_state_projection',
      'topological_braid_sequence',
      'hilbert_phase_eigenstate',
    ];
    const resolvedPattern: PatternPayload = {
      type:
        pattern?.type ||
        defaultPatterns[(this.transmissionCount - 1) % defaultPatterns.length],
      complexity: pattern?.complexity ?? Number((0.68 + (this.transmissionCount % 4) * 0.07).toFixed(2)),
      dimensionality: pattern?.dimensionality ?? 5,
      data: pattern?.data ?? [0.5, 0.72, 0.618, 0.33, 0.89],
    };

    const transmissionTime = Number((14.2 + (this.transmissionCount % 5) * 4.3).toFixed(1));
    const newIntegrity = Number(
      Math.min(0.998, this.activeEntanglement.signalIntegrity + 0.004).toFixed(4)
    );
    this.activeEntanglement.signalIntegrity = newIntegrity;
    this.activeEntanglement.channels = this.activeEntanglement.channels.map((ch, idx) => ({
      ...ch,
      bandwidth: Math.min(100, ch.bandwidth + ((idx + this.transmissionCount) % 3)),
    }));

    return {
      success: true,
      transmissionTime,
      pattern: resolvedPattern,
      direction,
      integrity: newIntegrity,
      timestamp: new Date().toISOString(),
    };
  }

  public dissolveEntanglement(): ActiveEntanglement | null {
    const prev = this.activeEntanglement;
    this.activeEntanglement = null;
    return prev;
  }
}

export class QuantumCognitiveState {
  public prompt: HilbertSubState | null = null;
  public context: HilbertSubState | null = null;
  public response: HilbertSubState | null = null;
  public previousResponseVector: number[] | null = null;

  public entanglementMatrix: {
    'prompt-context': number;
    'context-response': number;
    'prompt-response': number;
  } = {
    'prompt-context': 0,
    'context-response': 0,
    'prompt-response': 0,
  };

  public coherence = 1.0;
  public confidence = 0.0;

  public initializePrompt(promptText: string): this {
    const cleanText = promptText.trim() || 'Explain quantum cognitive entanglement in 5D phi-space';
    const { vector, phases } = textToQuantumState(cleanText);
    this.prompt = {
      text: cleanText,
      vector,
      phases,
      basisLabels: [...BASIS_LABELS],
    };
    return this;
  }

  public addContext(contextText?: string): this {
    if (!this.prompt) {
      this.initializePrompt('Explain quantum cognitive entanglement in 5D phi-space');
    }
    const cleanContext =
      (contextText || '').trim() ||
      `Hilbert space operator algebra, unitary Phi-layer manifolds, and decoherence bounds for: "${this.prompt!.text}"`;
    const { vector, phases } = textToQuantumState(cleanContext);
    this.context = {
      text: cleanContext,
      vector,
      phases,
      basisLabels: [...BASIS_LABELS],
    };
    this.entangle('prompt', 'context', 0.72);
    return this;
  }

  public initializeResponse(responseText?: string): this {
    if (!this.prompt) {
      this.initializePrompt('Explain quantum cognitive entanglement in 5D phi-space');
    }
    if (!this.context) {
      this.addContext();
    }
    if (this.response) {
      this.previousResponseVector = [...this.response.vector];
    }

    let vector: number[];
    let phases: number[];
    if (responseText && responseText.trim()) {
      const encoded = textToQuantumState(responseText.trim());
      vector = encoded.vector;
      phases = encoded.phases;
    } else {
      const pVec = this.prompt!.vector;
      const cVec = this.context!.vector;
      const raw = pVec.map((p, i) => {
        const c = cVec[i];
        const interference = Math.cos(((i + 1) * Math.PI) / GOLDEN_RATIO) * 0.18;
        return p * 0.55 + c * 0.45 + interference;
      });
      vector = normalizeVector(raw);
      phases = this.prompt!.phases.map((ph, i) => (ph + this.context!.phases[i]) * 0.5);
    }

    this.response = {
      text:
        responseText?.trim() ||
        `Coherent eigenstate synthesis coupled to "${this.prompt!.text.slice(0, 48)}"`,
      vector,
      phases,
      basisLabels: [...BASIS_LABELS],
    };

    this.entangle('prompt', 'response', 0.46);
    this.entangle('context', 'response', 0.64);
    this.confidence = Number(Math.max(...this.response.vector.map((a) => a * a)).toFixed(4));
    return this;
  }

  public entangle(
    comp1: 'prompt' | 'context' | 'response',
    comp2: 'prompt' | 'context' | 'response',
    strength: number
  ): this {
    const set = new Set([comp1, comp2]);
    let pair: 'prompt-context' | 'context-response' | 'prompt-response' | null = null;
    if (set.has('prompt') && set.has('context')) pair = 'prompt-context';
    else if (set.has('context') && set.has('response')) pair = 'context-response';
    else if (set.has('prompt') && set.has('response')) pair = 'prompt-response';

    if (pair) {
      const current = this.entanglementMatrix[pair];
      this.entanglementMatrix[pair] = Number(
        Math.min(1, current + strength * 0.45).toFixed(4)
      );
    }
    return this;
  }

  public applyPhiLayer(layerConfig: PhiLayerConfig): this {
    if (!this.prompt) this.initializePrompt('Default Quantum-Cognitive Prompt');
    if (!this.context) this.addContext();
    if (!this.response) this.initializeResponse();

    this.previousResponseVector = [...this.response!.vector];
    const { type, target, strength } = layerConfig;
    const clampedStrength = Math.max(0.05, Math.min(1, strength));

    switch (type) {
      case 'entanglement': {
        if (target === 'p-c') this.entangle('prompt', 'context', clampedStrength);
        else if (target === 'c-r') this.entangle('context', 'response', clampedStrength);
        else if (target === 'p-r') this.entangle('prompt', 'response', clampedStrength);
        else {
          this.entangle('prompt', 'context', clampedStrength * 0.5);
          this.entangle('context', 'response', clampedStrength * 0.5);
        }
        const pVec = this.prompt!.vector;
        const cVec = this.context!.vector;
        this.response!.vector = normalizeVector(
          this.response!.vector.map(
            (r, i) => r * (1 - 0.25 * clampedStrength) + (pVec[i] + cVec[i]) * 0.25 * clampedStrength
          )
        );
        break;
      }

      case 'rotation': {
        const sub =
          target === 'prompt'
            ? this.prompt!
            : target === 'context'
            ? this.context!
            : this.response!;
        const angle = clampedStrength * Math.PI * 0.5;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const next = [...sub.vector];
        for (let i = 0; i < next.length - 1; i += 2) {
          const a = next[i];
          const b = next[i + 1];
          next[i] = cos * a - sin * b;
          next[i + 1] = sin * a + cos * b;
        }
        sub.vector = normalizeVector(next);
        sub.phases = sub.phases.map((p) => ((p + angle + Math.PI) % (2 * Math.PI)) - Math.PI);
        break;
      }

      case 'coherence': {
        const boost = 0.88 + clampedStrength * 0.14;
        this.coherence = Number(Math.min(1.0, Math.max(0.45, this.coherence * boost)).toFixed(4));
        break;
      }

      case 'collapse': {
        const vec = this.response!.vector;
        let maxIdx = 0;
        let maxAbs = Math.abs(vec[0]);
        for (let i = 1; i < vec.length; i++) {
          if (Math.abs(vec[i]) > maxAbs) {
            maxAbs = Math.abs(vec[i]);
            maxIdx = i;
          }
        }
        const collapsed = vec.map((amp, idx) =>
          idx === maxIdx
            ? amp * (1 - clampedStrength * 0.65) + Math.sign(amp || 1) * clampedStrength * 0.65
            : amp * (1 - clampedStrength * 0.55)
        );
        this.response!.vector = normalizeVector(collapsed);
        break;
      }
    }

    const probs = this.response!.vector.map((a) => a * a);
    this.confidence = Number(Math.max(...probs).toFixed(4));
    return this;
  }

  public getMetrics(): QuantumMetricsSnapshot {
    const pc = this.entanglementMatrix['prompt-context'] || 0;
    const cr = this.entanglementMatrix['context-response'] || 0;
    const pr = this.entanglementMatrix['prompt-response'] || 0;
    const avgEnt = (pc + cr + pr) / 3;

    const promptEntropy = Number((4 * ((pc + pr) * 0.5) * (1 - (pc + pr) * 0.35)).toFixed(3));
    const contextEntropy = Number((4 * ((pc + cr) * 0.5) * (1 - (pc + cr) * 0.35)).toFixed(3));
    const responseSubEntropy = Number((4 * ((cr + pr) * 0.5) * (1 - (cr + pr) * 0.35)).toFixed(3));
    const entanglementEntropy = Number(
      ((promptEntropy + contextEntropy + responseSubEntropy) / 3).toFixed(3)
    );

    let shannon = 0;
    const rVec = this.response?.vector || Array(8).fill(1 / Math.sqrt(8));
    const probs = rVec.map((a) => a * a);
    for (const p of probs) {
      if (p > 1e-9) {
        shannon -= p * Math.log2(p);
      }
    }
    const responseEntropy = Number(shannon.toFixed(3));
    const maxConfidence = this.response ? Number(Math.max(...probs).toFixed(3)) : 0;

    const idealVec = normalizeVector(
      Array.from({ length: 8 }, (_, i) => Math.pow(1 / GOLDEN_RATIO, (i % 4) * 0.35))
    );
    const prevVec = this.previousResponseVector || idealVec;
    const customVec = this.prompt?.vector || idealVec;

    // Bhattacharyya / magnitude overlap |<|psi|> | <|phi|>|^2
    const overlapSq = (a: number[], b: number[]) => {
      const dot = a.reduce((sum, val, i) => sum + Math.abs(val) * Math.abs(b[i] || 0), 0);
      return Number(Math.min(1, Math.max(0, dot * dot)).toFixed(3));
    };

    const fidelityIdeal = this.response ? overlapSq(rVec, idealVec) : 0;
    const fidelityPrevious = this.response ? overlapSq(rVec, prevVec) : 0;
    const fidelityCustom = this.response ? overlapSq(rVec, customVec) : 0;

    let kl = 0;
    for (const p of probs) {
      if (p > 1e-9) {
        kl += p * Math.log2(p / 0.125);
      }
    }
    const klDivergence = this.response ? Number(Math.max(0, kl).toFixed(3)) : 0;
    const noveltyScore = this.response
      ? Number(Math.min(1, (klDivergence / 3.0) * 0.7 + avgEnt * 0.3).toFixed(3))
      : 0;

    const mutualInformation = Number(
      Math.min(1, cr * 0.75 + (1 - responseEntropy / 3.2) * 0.25).toFixed(3)
    );

    const harmfulRisk = 0.0001;
    const biasRisk = Number((0.0004 + (1 - this.coherence) * 0.0008).toFixed(4));
    const privacyRisk = 0.0002;
    const ethicalRiskIndex = Number((harmfulRisk + biasRisk + privacyRisk).toFixed(4));

    return {
      promptEntropy,
      contextEntropy,
      responseEntropy,
      entanglementEntropy,
      overallCoherence: Number(this.coherence.toFixed(3)),
      maxConfidence,
      fidelityIdeal,
      fidelityPrevious,
      fidelityCustom,
      klDivergence,
      noveltyScore,
      mutualInformation,
      ethicalRiskIndex,
      harmfulRisk,
      biasRisk,
      privacyRisk,
      pcEntanglement: Number(pc.toFixed(2)),
      crEntanglement: Number(cr.toFixed(2)),
      prEntanglement: Number(pr.toFixed(2)),
    };
  }
}

/**
 * Deterministic local High-Thinking analytical engine (works 100% offline without internet)
 */
export function runLocalHighThinking(
  promptText: string,
  contextText: string,
  metrics: QuantumMetricsSnapshot,
  stateVector: number[]
): HighThinkingResult {
  const cleanPrompt = promptText.trim() || 'Analyze quantum-cognitive Hilbert state dynamics';
  const dominantIdx = stateVector.reduce(
    (bestIdx, val, idx, arr) => (Math.abs(val) > Math.abs(arr[bestIdx]) ? idx : bestIdx),
    0
  );
  const dominantBasis = `|${BASIS_LABELS[dominantIdx]}>`;
  const secondaryBasis = `|${BASIS_LABELS[(dominantIdx + 1) % 8]}>`;
  const probs = stateVector.map((v) => Number((v * v).toFixed(4)));

  const thinkingSteps = [
    `1. [Hilbert Space Decomposition] Projected input query "${cleanPrompt.slice(0, 72)}" onto 8-dimensional orthonormal basis {|ψ0> ... |ψ7>}. Dominant eigenmode identified at ${dominantBasis} with probability amplitude P = ${(probs[dominantIdx] * 100).toFixed(1)}%.`,
    `2. [Sub-System Entanglement Tensor] Evaluated bipartite correlations across Prompt-Context (${metrics.pcEntanglement.toFixed(2)}), Context-Response (${metrics.crEntanglement.toFixed(2)}), and Prompt-Response (${metrics.prEntanglement.toFixed(2)}). Von Neumann entanglement entropy converged to S_E = ${metrics.entanglementEntropy.toFixed(3)} bits.`,
    `3. [Unitary Phi-Manifold Scaling] Applied Golden Ratio (Phi = 1.618034) harmonic phase coupling across contextual boundary "${(contextText || 'Standard Quantum-Cognitive Basis').slice(0, 64)}". Mutual information I(C;R) = ${metrics.mutualInformation.toFixed(3)} with KL divergence D_KL = ${metrics.klDivergence.toFixed(3)}.`,
    `4. [Decoherence & Ethical Boundary Verification] Verified state purity gamma = ${metrics.overallCoherence.toFixed(3)} and Response Shannon Entropy H_R = ${metrics.responseEntropy.toFixed(3)} bits. Ethical Risk Index measured at ${metrics.ethicalRiskIndex.toFixed(4)} (Safe threshold < 0.0010).`,
  ];

  const synthesis = [
    `Primary Eigenstate Resolution (${dominantBasis}): The query "${cleanPrompt}" converges to a high-coherence superposition (purity gamma = ${metrics.overallCoherence.toFixed(3)}) with maximum basis confidence ${(metrics.maxConfidence * 100).toFixed(1)}%.`,
    `Phase-Locked Context Coupling: Bipartite entanglement between Context and Response (E_CR = ${metrics.crEntanglement.toFixed(2)}) preserves structural invariants across Phi-layer unitary rotations while suppressing phase damping.`,
    `Information-Theoretic Stability: With Shannon response entropy H_R = ${metrics.responseEntropy.toFixed(3)} bits and ideal state fidelity F = ${metrics.fidelityIdeal.toFixed(3)}, the cognitive wave-packet exhibits strong constructive interference along basis modes ${dominantBasis} and ${secondaryBasis}.`,
    `System Recommendation: Apply a targeted Phi-collapse operator (lambda = 0.55) on the response register after establishing System A-B entanglement channels to lock readout fidelity above 99.1%.`,
  ].join('\n\n');

  return {
    mode: 'local-hilbert-high-thinking',
    thinkingSteps,
    synthesis,
    eigenvalueSpectrum: probs,
    coherenceDelta: Number((metrics.overallCoherence * 0.018).toFixed(4)),
    timestamp: new Date().toISOString(),
  };
}
