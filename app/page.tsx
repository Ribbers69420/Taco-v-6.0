'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Terminal,
  Cpu,
  Layers,
  Activity,
  Sparkles,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  QuantumSystem,
  EntanglementProtocol,
  QuantumCognitiveState,
  ActiveEntanglement,
  PatternTransmissionResult,
  PhiLayerConfig,
  PhiLayerType,
  PhiLayerTarget,
  QuantumMetricsSnapshot,
  SystemLogEntry,
  HighThinkingResult,
  runLocalHighThinking,
} from '@/lib/quantum-engine';
import { QuantumViewport3D, ViewportCameraMode } from '@/components/QuantumViewport3D';
import {
  AmplitudeBarChart,
  PhiLayerCircuitDiagram,
  EntanglementTriangleDiagram,
  TimeSeriesMetricChart,
} from '@/components/QuantumCharts';
import {
  DeveloperConsoleDrawer,
  ConsoleLogItem,
  NetworkActivityItem,
} from '@/components/DeveloperConsoleDrawer';
import { OfflineDesktopModal } from '@/components/OfflineDesktopModal';
import { usePWAInstall } from '@/hooks/usePWAInstall';

type FrameworkTab = 'framework' | 'cognitive' | 'metrics' | 'log';

const STORAGE_KEY = 'quantum_taco_v6_workspace_v1';

export default function QuantumTacoDesktopApp() {
  // Core mutable instances in refs
  const systemARef = useRef<QuantumSystem>(new QuantumSystem('A'));
  const systemBRef = useRef<QuantumSystem>(new QuantumSystem('B'));
  const protocolRef = useRef<EntanglementProtocol>(new EntanglementProtocol());
  const qcsRef = useRef<QuantumCognitiveState>(new QuantumCognitiveState());

  // PWA & Offline Status
  const { isInstallable, isInstalled, isOnline, swRegistered, install } = usePWAInstall();
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);

  // Navigation & Dock State
  const [activeTab, setActiveTab] = useState<FrameworkTab>('framework');
  const [dockState, setDockState] = useState<'expanded' | 'compact' | 'hidden'>('expanded');

  // 3D Viewport Controls
  const [cameraMode, setCameraMode] = useState<ViewportCameraMode>('combined');
  const [explodedFactor, setExplodedFactor] = useState<number>(0);
  const [finishMode, setFinishMode] = useState<'titanium' | 'gold' | 'obsidian'>('titanium');

  // Quantum Framework State (Tab 1)
  const [entanglement, setEntanglement] = useState<ActiveEntanglement | null>(null);
  const [lastTransfer, setLastTransfer] = useState<PatternTransmissionResult | null>(null);
  const [transmissionPulse, setTransmissionPulse] = useState<number>(0);
  const [entanglementPairsCount, setEntanglementPairsCount] = useState<number>(1428);
  const [isProcessingConsciousness, setIsProcessingConsciousness] = useState<boolean>(false);
  const [consciousnessPulse, setConsciousnessPulse] = useState<number>(0);
  const [consciousnessHarmonic, setConsciousnessHarmonic] = useState<number>(0.964);

  // Cognitive Framework State (Tab 2)
  const [promptInput, setPromptInput] = useState<string>(
    'Explain quantum cognitive entanglement across 5D phi-manifolds'
  );
  const [contextInput, setContextInput] = useState<string>(
    'Hilbert space operator algebra, unitary Phi-layer transformations, and decoherence bounds.'
  );
  const [promptVector, setPromptVector] = useState<number[] | null>(null);
  const [contextVector, setContextVector] = useState<number[] | null>(null);
  const [responseVector, setResponseVector] = useState<number[] | null>(null);
  const [promptStatusText, setPromptStatusText] = useState<string>('Uninitialized');
  const [contextStatusText, setContextStatusText] = useState<string>('Uninitialized');
  const [responseStatusText, setResponseStatusText] = useState<string>('Uninitialized');

  // Phi Layers State
  const [phiLayers, setPhiLayers] = useState<PhiLayerConfig[]>([
    {
      id: 1,
      type: 'entanglement',
      target: 'p-c',
      strength: 0.72,
      description: 'Increase entanglement between p-c',
    },
    {
      id: 2,
      type: 'rotation',
      target: 'response',
      strength: 0.48,
      description: 'Rotate response state vector',
    },
  ]);
  const [newLayerType, setNewLayerType] = useState<PhiLayerType>('entanglement');
  const [newLayerTarget, setNewLayerTarget] = useState<PhiLayerTarget>('c-r');
  const [newLayerStrength, setNewLayerStrength] = useState<number>(0.65);
  const [activeLayerIndex, setActiveLayerIndex] = useState<number | null>(null);
  const [isExecutingLayers, setIsExecutingLayers] = useState<boolean>(false);
  const [animationSpeed, setAnimationSpeed] = useState<number>(1.5);

  // QuantumMetaPrompt & High-Thinking State
  const [metaStepStatuses, setMetaStepStatuses] = useState<
    Array<'Waiting' | 'Processing' | 'Complete'>
  >(['Waiting', 'Waiting', 'Waiting', 'Waiting', 'Waiting']);
  const [isRunningMetaPrompt, setIsRunningMetaPrompt] = useState<boolean>(false);
  const [highThinkingResult, setHighThinkingResult] = useState<HighThinkingResult | null>(null);

  // Metrics & History State (Tab 3)
  const [metrics, setMetrics] = useState<QuantumMetricsSnapshot>(() =>
    new QuantumCognitiveState().getMetrics()
  );
  const [targetFidelityMode, setTargetFidelityMode] = useState<'ideal' | 'previous' | 'custom'>(
    'ideal'
  );
  const [metricsHistory, setMetricsHistory] = useState<{
    entanglement: number[];
    coherence: number[];
    responseEntropy: number[];
    fidelity: number[];
    novelty: number[];
    correlation: number[];
  }>({
    entanglement: [0.32, 0.48, 0.64, 0.78],
    coherence: [1.0, 0.99, 0.98, 0.982],
    responseEntropy: [2.85, 2.62, 2.41, 2.18],
    fidelity: [0.54, 0.68, 0.79, 0.88],
    novelty: [0.24, 0.39, 0.52, 0.61],
    correlation: [0.35, 0.51, 0.68, 0.76],
  });

  // System Log & Developer Console State (Tab 4)
  const [logs, setLogs] = useState<SystemLogEntry[]>([
    {
      id: 'log-1',
      timestamp: '2026-10-17 06:44:01',
      level: 'INFO',
      component: 'Physics',
      message: 'Quantum entanglement subsystem online',
    },
    {
      id: 'log-2',
      timestamp: '2026-10-17 06:44:00',
      level: 'INFO',
      component: 'Cognition',
      message: 'Φ-Layer architecture ready for operation',
    },
    {
      id: 'log-3',
      timestamp: '2026-10-17 06:43:59',
      level: 'INFO',
      component: 'System',
      message: 'Unified Quantum-Cognitive Framework loaded (Offline Desktop Ready)',
    },
    {
      id: 'log-4',
      timestamp: '2026-10-17 06:43:58',
      level: 'INFO',
      component: 'System',
      message: 'Quantum Taco Framework v6.0 initialized',
    },
  ]);
  const [logFilter, setLogFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'ERROR'>('ALL');
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogItem[]>([]);
  const [networkActivity, setNetworkActivity] = useState<NetworkActivityItem[]>([]);

  const addLog = useCallback(
    (component: string, level: 'INFO' | 'WARNING' | 'ERROR', message: string) => {
      const now = new Date();
      const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
      setLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp,
          level,
          component,
          message,
        },
        ...prev.slice(0, 99),
      ]);
    },
    []
  );

  const syncQuantumStateToReact = useCallback(() => {
    const qcs = qcsRef.current;
    setPromptVector(qcs.prompt ? [...qcs.prompt.vector] : null);
    setContextVector(qcs.context ? [...qcs.context.vector] : null);
    setResponseVector(qcs.response ? [...qcs.response.vector] : null);
    setPromptStatusText(qcs.prompt ? 'Initialized (8D)' : 'Uninitialized');
    setContextStatusText(qcs.context ? 'Initialized (8D)' : 'Uninitialized');
    setResponseStatusText(qcs.response ? 'Superposition Ready' : 'Uninitialized');

    const m = qcs.getMetrics();
    setMetrics(m);
    setMetricsHistory((prev) => ({
      entanglement: [...prev.entanglement.slice(-15), m.entanglementEntropy],
      coherence: [...prev.coherence.slice(-15), m.overallCoherence],
      responseEntropy: [...prev.responseEntropy.slice(-15), m.responseEntropy],
      fidelity: [...prev.fidelity.slice(-15), m.fidelityIdeal],
      novelty: [...prev.novelty.slice(-15), m.noveltyScore],
      correlation: [...prev.correlation.slice(-15), m.mutualInformation],
    }));
  }, []);

  // Load saved workspace from localStorage on mount & support ?autostart=1
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.promptInput) setPromptInput(saved.promptInput);
          if (saved.contextInput) setContextInput(saved.contextInput);
          if (Array.isArray(saved.phiLayers) && saved.phiLayers.length > 0) {
            setPhiLayers(saved.phiLayers);
          }
          if (saved.promptInitialized) {
            qcsRef.current.initializePrompt(saved.promptInput || promptInput);
            if (saved.contextInitialized) {
              qcsRef.current.addContext(saved.contextInput || contextInput);
            }
            if (saved.responseInitialized) {
              qcsRef.current.initializeResponse();
            }
            syncQuantumStateToReact();
          }
        } else {
          // Initialize default baseline Hilbert state so 3D vectors and charts are live immediately
          qcsRef.current.initializePrompt(promptInput);
          qcsRef.current.addContext(contextInput);
          qcsRef.current.initializeResponse();
          syncQuantumStateToReact();
          const m = qcsRef.current.getMetrics();
          setHighThinkingResult(
            runLocalHighThinking(promptInput, contextInput, m, qcsRef.current.response!.vector)
          );
        }
      } catch {
        // Ignore storage read errors
      }
    });

    // Keyboard shortcut 'H' to collapse/expand bottom dock when not typing in an input
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'h') {
        setDockState((prev) => (prev === 'expanded' ? 'compact' : 'expanded'));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist workspace to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          promptInput,
          contextInput,
          phiLayers,
          promptInitialized: !!qcsRef.current.prompt,
          contextInitialized: !!qcsRef.current.context,
          responseInitialized: !!qcsRef.current.response,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [promptInput, contextInput, phiLayers, promptVector, contextVector, responseVector]);

  // ============================================================================
  // Handlers: Entanglement Module (Tab 1)
  // ============================================================================
  const handleEstablishEntanglement = () => {
    const active = protocolRef.current.establishEntanglement(
      systemARef.current,
      systemBRef.current
    );
    setEntanglement({ ...active });
    setEntanglementPairsCount((prev) => prev + 24);
    addLog('Entanglement Protocol', 'INFO', 'Quantum entanglement established between System A & System B');
  };

  const handleTransmitPattern = () => {
    try {
      const tx = protocolRef.current.transmitPattern(
        {
          type: 'phi_harmonic_pattern',
          complexity: 0.72,
          dimensionality: 5,
          data: [0.5, 0.72, 0.618, 0.33, 0.89],
        },
        'A_to_B'
      );
      setLastTransfer(tx);
      if (protocolRef.current.activeEntanglement) {
        setEntanglement({ ...protocolRef.current.activeEntanglement });
      }
      setTransmissionPulse((p) => p + 1);
      addLog(
        'Pattern Transmission',
        'INFO',
        `${tx.pattern.type} transmitted A→B (${tx.transmissionTime} ms, integrity ${(tx.integrity * 100).toFixed(1)}%)`
      );
    } catch (err) {
      addLog('Pattern Transmission', 'ERROR', (err as Error).message);
    }
  };

  const handleDissolveEntanglement = () => {
    protocolRef.current.dissolveEntanglement();
    setEntanglement(null);
    addLog('Entanglement Protocol', 'INFO', 'Quantum entanglement dissolved cleanly');
  };

  const handleProcessConsciousness = async () => {
    setIsProcessingConsciousness(true);
    setConsciousnessPulse((p) => p + 1);
    addLog('Consciousness', 'INFO', '5D Phi-harmonic consciousness processing initiated');
    await new Promise((r) => setTimeout(r, 650));
    setConsciousnessHarmonic((prev) => Number(Math.min(0.998, prev + 0.008).toFixed(3)));
    setIsProcessingConsciousness(false);
    addLog('Consciousness', 'INFO', 'Consciousness lattice eigenstate synchronized');
  };

  // ============================================================================
  // Handlers: Cognitive Framework & Phi Layers (Tab 2)
  // ============================================================================
  const handleInitPrompt = () => {
    qcsRef.current.initializePrompt(promptInput);
    syncQuantumStateToReact();
    addLog('QuantumMetaPrompt', 'INFO', `Prompt initialized in 8D Hilbert space: "${promptInput.slice(0, 42)}"`);
  };

  const handleAddContext = () => {
    qcsRef.current.addContext(contextInput);
    syncQuantumStateToReact();
    addLog('QuantumMetaPrompt', 'INFO', 'Context encoded and entangled with prompt register');
  };

  const handleGenerateResponse = () => {
    qcsRef.current.initializeResponse();
    syncQuantumStateToReact();
    const m = qcsRef.current.getMetrics();
    setHighThinkingResult(
      runLocalHighThinking(promptInput, contextInput, m, qcsRef.current.response!.vector)
    );
    addLog('QuantumMetaPrompt', 'INFO', 'Response superposition synthesized in Hilbert space');
  };

  const handleAddPhiLayer = () => {
    const descMap: Record<PhiLayerType, string> = {
      entanglement: `Increase entanglement between ${newLayerTarget}`,
      rotation: `Rotate ${newLayerTarget} state vector`,
      coherence: `Stabilize phase coherence across ${newLayerTarget}`,
      collapse: `Partially collapse ${newLayerTarget} toward dominant eigenmode`,
    };
    const nextId = phiLayers.length + 1;
    const layer: PhiLayerConfig = {
      id: nextId,
      type: newLayerType,
      target: newLayerTarget,
      strength: newLayerStrength,
      description: descMap[newLayerType],
    };
    setPhiLayers((prev) => [...prev, layer]);
    addLog('Φ-Layer', 'INFO', `Added Φ${nextId}: ${layer.type} on ${layer.target} (λ=${layer.strength.toFixed(2)})`);
  };

  const handleExecutePhiLayers = async () => {
    if (phiLayers.length === 0 || isExecutingLayers) return;
    setIsExecutingLayers(true);
    const delayMs = Math.round(450 / animationSpeed);

    for (let i = 0; i < phiLayers.length; i++) {
      setActiveLayerIndex(i);
      await new Promise((r) => setTimeout(r, delayMs));
      qcsRef.current.applyPhiLayer(phiLayers[i]);
      syncQuantumStateToReact();
      addLog(
        'Φ-Layer',
        'INFO',
        `Executed Φ${phiLayers[i].id} (${phiLayers[i].type} on ${phiLayers[i].target})`
      );
    }

    const m = qcsRef.current.getMetrics();
    setHighThinkingResult(
      runLocalHighThinking(promptInput, contextInput, m, qcsRef.current.response!.vector)
    );
    setActiveLayerIndex(null);
    setIsExecutingLayers(false);
  };

  const handleResetPhiLayers = () => {
    setPhiLayers([]);
    setActiveLayerIndex(null);
    addLog('Φ-Layer', 'INFO', 'Φ-layer unitary stack reset');
  };

  const handleRunQuantumMetaPrompt = async () => {
    if (isRunningMetaPrompt) return;
    setIsRunningMetaPrompt(true);
    const t0 = performance.now();

    // Step 1: Pre-process Prompt
    setMetaStepStatuses(['Processing', 'Waiting', 'Waiting', 'Waiting', 'Waiting']);
    await new Promise((r) => setTimeout(r, 180));

    // Step 2: Encode into Hilbert Space
    setMetaStepStatuses(['Complete', 'Processing', 'Waiting', 'Waiting', 'Waiting']);
    qcsRef.current.initializePrompt(promptInput);
    syncQuantumStateToReact();
    await new Promise((r) => setTimeout(r, 180));

    // Step 3: Initialize Context and Response States
    setMetaStepStatuses(['Complete', 'Complete', 'Processing', 'Waiting', 'Waiting']);
    qcsRef.current.addContext(contextInput);
    syncQuantumStateToReact();
    await new Promise((r) => setTimeout(r, 180));

    // Step 4: Compose Initial Total State
    setMetaStepStatuses(['Complete', 'Complete', 'Complete', 'Processing', 'Waiting']);
    qcsRef.current.initializeResponse();
    syncQuantumStateToReact();
    await new Promise((r) => setTimeout(r, 180));

    // Step 5: Normalization Check + High-Thinking Execution
    setMetaStepStatuses(['Complete', 'Complete', 'Complete', 'Complete', 'Processing']);

    try {
      const res = await fetch('/api/quantum-think', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptInput,
          context: contextInput,
          forceOffline: !isOnline,
        }),
      });
      if (res.ok) {
        const data: HighThinkingResult = await res.json();
        setHighThinkingResult(data);
        const elapsedMs = Math.round(performance.now() - t0);
        setNetworkActivity((prev) => [
          {
            id: `${Date.now()}`,
            path: '/api/quantum-think',
            method: data.mode === 'gemini-4-argon-high' ? 'GEMINI-4-ARGON (HIGH)' : 'LOCAL-HILBERT-ENGINE',
            status: 200,
            size: '1.8 KB',
            time: `${elapsedMs} ms`,
          },
          ...prev.slice(0, 19),
        ]);
      } else {
        const m = qcsRef.current.getMetrics();
        setHighThinkingResult(
          runLocalHighThinking(promptInput, contextInput, m, qcsRef.current.response!.vector)
        );
      }
    } catch {
      const m = qcsRef.current.getMetrics();
      setHighThinkingResult(
        runLocalHighThinking(promptInput, contextInput, m, qcsRef.current.response!.vector)
      );
    }

    setMetaStepStatuses(['Complete', 'Complete', 'Complete', 'Complete', 'Complete']);
    setIsRunningMetaPrompt(false);
    addLog('QuantumMetaPrompt', 'INFO', `QuantumMetaPrompt & High-Thinking completed for: "${promptInput.slice(0, 48)}"`);
  };

  // ============================================================================
  // Developer Console Command Runner
  // ============================================================================
  const handleExecuteConsoleCommand = (cmd: string) => {
    const timestamp = new Date().toISOString().substring(11, 19);
    const pushConsole = (type: ConsoleLogItem['type'], text: string) => {
      setConsoleLogs((prev) => [
        ...prev,
        { id: `${Date.now()}-${Math.random()}`, timestamp, type, text },
      ]);
    };

    pushConsole('cmd', `> ${cmd}`);

    try {
      const trimmed = cmd.trim();
      if (trimmed.startsWith('initPrompt(') || trimmed.includes('initializePrompt(')) {
        const match = trimmed.match(/["'`](.*?)["'`]/);
        const text = match ? match[1] : promptInput;
        setPromptInput(text);
        qcsRef.current.initializePrompt(text);
        syncQuantumStateToReact();
        pushConsole('result', `Initialized Prompt in 8D Hilbert Space: "${text}"`);
      } else if (trimmed.startsWith('establishEntanglement')) {
        handleEstablishEntanglement();
        pushConsole('result', 'Entanglement established between System A and System B.');
      } else if (trimmed.startsWith('addPhiLayer')) {
        handleAddPhiLayer();
        pushConsole('result', `Added Φ Layer (Total: ${phiLayers.length + 1})`);
      } else if (trimmed.startsWith('getMetrics')) {
        pushConsole('result', JSON.stringify(qcsRef.current.getMetrics(), null, 2));
      } else {
        // Provide safe evaluation context with quantumCognitiveState, systemA, systemB, protocol
        const contextObj = {
          quantumCognitiveState: qcsRef.current,
          systemA: systemARef.current,
          systemB: systemBRef.current,
          protocol: protocolRef.current,
          metrics: qcsRef.current.getMetrics(),
        };
        const fn = new Function(
          'ctx',
          `with (ctx) { return (${trimmed}); }`
        );
        const out = fn(contextObj);
        syncQuantumStateToReact();
        pushConsole(
          'result',
          typeof out === 'object' ? JSON.stringify(out, null, 2) : String(out)
        );
      }
    } catch (err) {
      pushConsole('error', String(err));
    }
  };

  const activeFidelityValue =
    targetFidelityMode === 'ideal'
      ? metrics.fidelityIdeal
      : targetFidelityMode === 'previous'
      ? metrics.fidelityPrevious
      : metrics.fidelityCustom;

  const filteredLogs =
    logFilter === 'ALL' ? logs : logs.filter((l) => l.level === logFilter);

  const selectTabAndOpen = (tab: FrameworkTab) => {
    setActiveTab(tab);
    if (dockState !== 'expanded') {
      setDockState('expanded');
    }
  };

  return (
    <div
      data-state={entanglement ? 'entangled' : 'nominal'}
      className="relative w-screen h-screen overflow-hidden bg-[#07090E] text-slate-100 select-none"
    >
      {/* Full-Bleed 100vw x 100vh 3D WebGL Scene */}
      <QuantumViewport3D
        cameraMode={cameraMode}
        explodedFactor={explodedFactor}
        finishMode={finishMode}
        promptVector={promptVector}
        contextVector={contextVector}
        responseVector={responseVector}
        entanglement={entanglement}
        phiLayers={phiLayers}
        activeLayerIndex={activeLayerIndex}
        consciousnessPulse={consciousnessPulse}
        transmissionPulse={transmissionPulse}
        coherence={metrics.overallCoherence}
      />

      {/* Top Bar Contract: Strictly 1 Row, 3 Zones separated by gap-8 on desktop */}
      <header className="relative z-20 flex items-center justify-between gap-3 md:gap-8 px-3 sm:px-6 py-3 bg-[#07090E]/95 border-b border-slate-800">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setCameraMode('combined');
          }}
          className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Quantum Taco v6.0
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary Workspace Navigation"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => selectTabAndOpen('framework')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'framework'
                ? 'text-cyan-400 underline underline-offset-8 decoration-2'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Quantum Framework
          </button>
          <button
            type="button"
            onClick={() => selectTabAndOpen('cognitive')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'cognitive'
                ? 'text-cyan-400 underline underline-offset-8 decoration-2'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cognitive Framework
          </button>
          <button
            type="button"
            onClick={() => selectTabAndOpen('metrics')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'metrics'
                ? 'text-cyan-400 underline underline-offset-8 decoration-2'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Quantum Metrics
          </button>
          <button
            type="button"
            onClick={() => selectTabAndOpen('log')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'log'
                ? 'text-cyan-400 underline underline-offset-8 decoration-2'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            System Log
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setIsOfflineModalOpen(true)}
            className="px-3 sm:px-3.5 py-1.5 text-xs font-medium text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Desktop Offline App
          </button>
        </div>
      </header>

      {/* Subtle Top-Left 3D Chamber Coordinate Readout (Unboxed text with · separators) */}
      <div className="pointer-events-none fixed top-16 left-4 sm:left-6 z-10 flex items-center gap-2 text-[11px] sm:text-xs font-mono tabular-nums text-slate-400">
        <span className="text-slate-200 font-medium">3D Cryo-Hilbert Chamber</span>
        <span aria-hidden="true">·</span>
        <span>Coherence {(metrics.overallCoherence * 100).toFixed(1)}%</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">
          Entanglement {entanglement ? 'Established' : 'Standby'}
        </span>
        <span aria-hidden="true" className="hidden md:inline">·</span>
        <span className="hidden md:inline">12.4 mK</span>
        <span aria-hidden="true" className="hidden lg:inline">·</span>
        <span className="hidden lg:inline">
          {isOnline ? 'Local Engine Ready' : 'Offline Mode Active'}
        </span>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Side-Panel Clutter, No backdrop-filter over WebGL) */}
      <section
        aria-label="Quantum Control Dock"
        className="fixed bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(1220px,96vw)] transition-transform duration-200"
      >
        {/* Top Edge Collapse / Expand Toggle Bar */}
        <div className="flex items-center justify-between gap-1.5 mb-1.5 px-0.5">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0E17] p-1">
            <button
              type="button"
              onClick={() => setDockState(dockState === 'expanded' ? 'compact' : 'expanded')}
              className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded text-[11px] sm:text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {dockState === 'expanded' ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>Collapse to 3D Bar (H)</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>Expand Workspace (H)</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setDockState(dockState === 'hidden' ? 'compact' : 'hidden')}
              className="px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {dockState === 'hidden' ? 'Show Dock' : 'Zen 3D Mode'}
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0E17] p-1">
            <button
              type="button"
              onClick={() => setIsConsoleOpen(!isConsoleOpen)}
              className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded text-[11px] sm:text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span>Toggle Console</span>
            </button>
          </div>
        </div>

        {dockState !== 'hidden' && (
          <div className="rounded-xl border border-slate-800 bg-[#0B0E17] shadow-2xl overflow-hidden">
            {/* Mobile Section Switcher (< md) */}
            <div className="grid grid-cols-4 gap-1 border-b border-slate-800 bg-[#07090E] p-1.5 md:hidden text-[11px] font-medium">
              {(
                [
                  { id: 'framework', label: 'Quantum' },
                  { id: 'cognitive', label: 'Cognitive' },
                  { id: 'metrics', label: 'Metrics' },
                  { id: 'log', label: 'Sys Log' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTabAndOpen(t.id)}
                  className={`py-1.5 rounded text-center transition-colors whitespace-nowrap ${
                    activeTab === t.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Persistent 3D Viewport Controls Bar (Camera Presets, Exploded View Slider, Material Finishes) */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 border-b border-slate-800 bg-[#111827] px-3 sm:px-4 py-2 text-xs">
              {/* Camera View Mode Selector */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-start">
                <span className="text-slate-400 font-medium whitespace-nowrap hidden sm:inline">
                  3D View:
                </span>
                <div className="grid grid-cols-4 sm:flex items-center gap-1 rounded-lg bg-[#07090E] p-1 border border-slate-800 w-full sm:w-auto">
                  {(
                    [
                      { id: 'combined', label: 'Combined' },
                      { id: 'bloch', label: 'Bloch' },
                      { id: 'complex', label: 'Complex' },
                      { id: 'network', label: 'Network' },
                    ] as const
                  ).map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setCameraMode(cam.id)}
                      className={`px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap text-center ${
                        cameraMode === cam.id
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exploded Assembly Slider */}
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="exploded-slider"
                  className="text-slate-400 font-medium flex items-center gap-1 whitespace-nowrap"
                >
                  <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Exploded View:</span>
                </label>
                <input
                  id="exploded-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodedFactor}
                  onChange={(e) => setExplodedFactor(parseFloat(e.target.value))}
                  className="w-24 accent-cyan-400 cursor-pointer"
                />
                <span className="font-mono tabular-nums text-slate-300 w-9">
                  {Math.round(explodedFactor * 100)}%
                </span>
              </div>

              {/* Finish Swatches */}
              <div className="hidden lg:flex items-center gap-2">
                <span className="text-slate-400 font-medium whitespace-nowrap">Finish:</span>
                {(['titanium', 'gold', 'obsidian'] as const).map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setFinishMode(fin)}
                    className={`px-2.5 py-1 rounded text-xs capitalize transition-colors whitespace-nowrap ${
                      finishMode === fin
                        ? 'bg-slate-700 text-white border border-slate-500'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {fin}
                  </button>
                ))}
              </div>

              {/* Quick Actions when in Compact Mode */}
              {dockState === 'compact' && (
                <div className="flex items-center gap-2">
                  {!entanglement ? (
                    <button
                      type="button"
                      onClick={handleEstablishEntanglement}
                      className="px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors whitespace-nowrap"
                    >
                      Establish Entanglement
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleTransmitPattern}
                      className="px-3 py-1 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium transition-colors whitespace-nowrap"
                    >
                      Transmit Pattern
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Expanded Workspace Content Tray */}
            {dockState === 'expanded' && (
              <div className="max-h-[38vh] md:max-h-[46vh] overflow-y-auto p-3.5 sm:p-5 select-text">
                {/* ============================================================ */}
                {/* TAB 1: QUANTUM FRAMEWORK */}
                {/* ============================================================ */}
                {activeTab === 'framework' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Column 1: Quantum System Status */}
                    <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                          <Cpu className="h-4 w-4 text-cyan-400" />
                          <span>Quantum System Status</span>
                        </h2>
                        <span className="text-xs font-mono text-emerald-400">● Nominal</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                          <div className="text-slate-400">Coherence Level</div>
                          <div className="mt-1 text-lg font-mono font-bold tabular-nums text-white">
                            {(metrics.overallCoherence * 100).toFixed(1)}%
                          </div>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800">
                            <div
                              className="h-1.5 rounded-full bg-cyan-400"
                              style={{ width: `${metrics.overallCoherence * 100}%` }}
                            />
                          </div>
                        </div>

                        <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                          <div className="text-slate-400">Entanglement Pairs</div>
                          <div className="mt-1 text-lg font-mono font-bold tabular-nums text-white">
                            {entanglementPairsCount.toLocaleString('en-US')}
                          </div>
                          <div className="mt-1 text-[11px] font-mono text-emerald-400">
                            +24 / cycle
                          </div>
                        </div>

                        <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                          <div className="text-slate-400">Qubit Temperature</div>
                          <div className="mt-1 text-lg font-mono font-bold tabular-nums text-white">
                            12.4 <span className="text-xs font-normal text-slate-400">mK</span>
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">Dilution cryostat</div>
                        </div>

                        <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                          <div className="text-slate-400">System Uptime</div>
                          <div className="mt-1 text-lg font-mono font-bold tabular-nums text-white">
                            742.5 <span className="text-xs font-normal text-slate-400">hrs</span>
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">Zero phase slip</div>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-800 text-xs space-y-2">
                        <div className="text-slate-400 font-medium">Active Quantum Operations</div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span>Shor&apos;s Factorization Task</span>
                          <span className="font-mono tabular-nums text-amber-400">Running · 74%</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span>Grover&apos;s Pattern Search</span>
                          <span className="font-mono tabular-nums text-cyan-400">Queued</span>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Cognitive Entanglement Module & System Diagnostics */}
                    <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h2 className="text-sm font-semibold text-white">
                            Cognitive Entanglement & Diagnostics
                          </h2>
                          <span className="text-xs font-mono tabular-nums text-slate-400">
                            Sys A ↔ Sys B
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                          <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                            <div className="text-slate-400">Entanglement Status</div>
                            <div
                              id="entanglement-status"
                              className={`mt-1 font-mono font-semibold ${
                                entanglement ? 'text-emerald-400' : 'text-slate-400'
                              }`}
                            >
                              {entanglement ? entanglement.status : 'None'}
                            </div>
                          </div>
                          <div className="rounded border border-slate-800 bg-[#07090E] p-2.5">
                            <div className="text-slate-400">Signal Integrity</div>
                            <div
                              id="signal-integrity"
                              className="mt-1 font-mono font-semibold tabular-nums text-cyan-400"
                            >
                              {entanglement
                                ? `${(entanglement.signalIntegrity * 100).toFixed(1)}%`
                                : 'N/A'}
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-slate-400 mb-1.5">
                          Entanglement Channels (phi · psi · chi · omega)
                        </div>
                        <div className="grid grid-cols-4 gap-2 mb-3">
                          {(['CH-1', 'CH-2', 'CH-3', 'CH-4'] as const).map((chLabel, idx) => {
                            const ch = entanglement?.channels[idx];
                            return (
                              <div
                                key={chLabel}
                                className="rounded border border-slate-800 bg-[#07090E] p-2 text-center font-mono text-xs"
                              >
                                <div className="font-semibold text-white">
                                  {ch ? chLabel : '-'}
                                </div>
                                <div className="text-[10px] text-slate-400 tabular-nums">
                                  BW: {ch ? ch.bandwidth : 0}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="rounded border border-slate-800 bg-[#07090E] p-2.5 font-mono text-[11px] text-slate-300">
                          {lastTransfer ? (
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              <span>Pattern: {lastTransfer.pattern.type}</span>
                              <span>·</span>
                              <span>Dir: {lastTransfer.direction}</span>
                              <span>·</span>
                              <span>Dim: {lastTransfer.pattern.dimensionality}D</span>
                            </div>
                          ) : (
                            <span className="text-slate-500">No pattern transfer recorded yet</span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 pt-3 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={handleEstablishEntanglement}
                          disabled={!!entanglement}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Establish Entanglement
                        </button>
                        <button
                          type="button"
                          onClick={handleTransmitPattern}
                          disabled={!entanglement}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Transmit Pattern
                        </button>
                        <button
                          type="button"
                          onClick={handleDissolveEntanglement}
                          disabled={!entanglement}
                          className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Dissolve
                        </button>
                      </div>
                    </div>

                    {/* Column 3: Consciousness Interface */}
                    <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-400" />
                            <span>Consciousness Interface</span>
                          </h2>
                          <span className="text-xs font-mono tabular-nums text-amber-400">
                            Φ = 1.618
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mb-3">
                          5-dimensional Fibonacci lattice simulation synchronized with the 64-node 3D instanced resonator field.
                        </p>

                        <div className="rounded-lg border border-slate-800 bg-[#07090E] p-3 mb-3">
                          <div className="flex items-center justify-between text-xs mb-2">
                            <span className="text-slate-400">Harmonic Lattice Resonance</span>
                            <span className="font-mono font-semibold text-cyan-400 tabular-nums">
                              {(consciousnessHarmonic * 100).toFixed(1)}%
                            </span>
                          </div>
                          <AmplitudeBarChart vector={responseVector} />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                        <span className="text-xs font-mono text-slate-400">
                          Cycles: {consciousnessPulse}
                        </span>
                        <button
                          type="button"
                          onClick={handleProcessConsciousness}
                          disabled={isProcessingConsciousness}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          {isProcessingConsciousness ? 'Processing Lattice...' : 'Process Input'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 2: COGNITIVE FRAMEWORK & PHI LAYERS */}
                {/* ============================================================ */}
                {activeTab === 'cognitive' && (
                  <div className="space-y-5">
                    {/* Top Row: QuantumMetaPrompt + High-Thinking Engine */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#111827] p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h2 className="text-sm font-semibold text-white">
                            QuantumMetaPrompt Procedure
                          </h2>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleInitPrompt}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors whitespace-nowrap"
                            >
                              Init Prompt
                            </button>
                            <button
                              type="button"
                              onClick={handleAddContext}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors whitespace-nowrap"
                            >
                              Add Context
                            </button>
                            <button
                              type="button"
                              onClick={handleGenerateResponse}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors whitespace-nowrap"
                            >
                              Gen Response
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2.5 text-xs">
                          <div>
                            <label
                              htmlFor="promptInput"
                              className="block text-slate-400 mb-1 font-medium"
                            >
                              Input Prompt (|P&gt; Register)
                            </label>
                            <textarea
                              id="promptInput"
                              rows={2}
                              value={promptInput}
                              onChange={(e) => setPromptInput(e.target.value)}
                              className="w-full rounded border border-slate-700 bg-[#07090E] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                              placeholder="Enter a complex scientific or quantum query..."
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="contextInput"
                              className="block text-slate-400 mb-1 font-medium"
                            >
                              Context Manifold (|C&gt; Register)
                            </label>
                            <input
                              id="contextInput"
                              type="text"
                              value={contextInput}
                              onChange={(e) => setContextInput(e.target.value)}
                              className="w-full rounded border border-slate-700 bg-[#07090E] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                            />
                          </div>

                          <div className="rounded border border-slate-800 bg-[#07090E] p-2.5 space-y-1 font-mono text-[11px]">
                            {[
                              '1. Pre-process Prompt',
                              '2. Encode into Hilbert Space',
                              '3. Initialize Context & Response States',
                              '4. Compose Initial Total State',
                              '5. Normalization & High-Thinking Check',
                            ].map((stepLabel, idx) => (
                              <div key={stepLabel} className="flex items-center justify-between">
                                <span className="text-slate-300">{stepLabel}</span>
                                <span
                                  className={
                                    metaStepStatuses[idx] === 'Complete'
                                      ? 'text-emerald-400'
                                      : metaStepStatuses[idx] === 'Processing'
                                      ? 'text-cyan-400'
                                      : 'text-slate-500'
                                  }
                                >
                                  {metaStepStatuses[idx]}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="text-[11px] font-mono text-slate-400">
                              {promptStatusText} · {contextStatusText}
                            </div>
                            <button
                              type="button"
                              onClick={handleRunQuantumMetaPrompt}
                              disabled={isRunningMetaPrompt}
                              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap"
                            >
                              {isRunningMetaPrompt
                                ? 'Synthesizing...'
                                : 'Run QuantumMetaPrompt'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* High-Thinking Analytical Output & Hilbert State Amplitude */}
                      <div className="lg:col-span-7 rounded-lg border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h2 className="text-sm font-semibold text-white">
                              High-Thinking Hilbert Space Analysis
                            </h2>
                            <span className="text-xs font-mono text-cyan-400">
                              {highThinkingResult?.mode === 'gemini-4-argon-high'
                                ? 'Gemini 4 Argon · ThinkingLevel.HIGH'
                                : 'Local Offline Hilbert High-Thinking Engine'}
                            </span>
                          </div>

                          {highThinkingResult ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="rounded border border-slate-800 bg-[#07090E] p-3 space-y-1.5 max-h-44 overflow-y-auto">
                                <div className="font-mono text-[11px] font-semibold text-amber-400">
                                  Reasoning Chain (4 Eigen-Steps)
                                </div>
                                {highThinkingResult.thinkingSteps.map((st, idx) => (
                                  <p key={idx} className="text-[11px] text-slate-300 leading-relaxed">
                                    {st}
                                  </p>
                                ))}
                              </div>

                              <div className="rounded border border-slate-800 bg-[#07090E] p-3 space-y-2 max-h-44 overflow-y-auto">
                                <div className="font-mono text-[11px] font-semibold text-emerald-400">
                                  State Synthesis & Amplitude Distribution
                                </div>
                                <p className="text-[11px] text-slate-200 whitespace-pre-line leading-relaxed">
                                  {highThinkingResult.synthesis}
                                </p>
                                <AmplitudeBarChart vector={responseVector} />
                              </div>
                            </div>
                          ) : (
                            <div className="rounded border border-slate-800 bg-[#07090E] p-6 text-center text-xs text-slate-400">
                              Click &quot;Run QuantumMetaPrompt&quot; to execute high-thinking Hilbert analysis.
                            </div>
                          )}
                        </div>

                        {/* Entanglement Subsystems Summary Bar */}
                        <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
                          <span>P-C Entanglement: {metrics.pcEntanglement.toFixed(2)}</span>
                          <span>·</span>
                          <span>C-R Entanglement: {metrics.crEntanglement.toFixed(2)}</span>
                          <span>·</span>
                          <span>P-R Entanglement: {metrics.prEntanglement.toFixed(2)}</span>
                          <span>·</span>
                          <span className="text-cyan-400">
                            Entropy S_E: {metrics.entanglementEntropy.toFixed(3)} bits
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row: Phi-Layer Unitary Architecture & Entanglement Triangle */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-8 rounded-lg border border-slate-800 bg-[#111827] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                            <Layers className="h-4 w-4 text-cyan-400" />
                            <span>Φ-Layer Architecture (Unitary Transformations)</span>
                          </h2>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <select
                              aria-label="Phi Layer Type"
                              value={newLayerType}
                              onChange={(e) => setNewLayerType(e.target.value as PhiLayerType)}
                              className="rounded border border-slate-700 bg-[#07090E] px-2 py-1 text-xs text-white"
                            >
                              <option value="entanglement">entanglement</option>
                              <option value="rotation">rotation</option>
                              <option value="coherence">coherence</option>
                              <option value="collapse">collapse</option>
                            </select>

                            <select
                              aria-label="Phi Layer Target"
                              value={newLayerTarget}
                              onChange={(e) => setNewLayerTarget(e.target.value as PhiLayerTarget)}
                              className="rounded border border-slate-700 bg-[#07090E] px-2 py-1 text-xs text-white"
                            >
                              <option value="p-c">p-c</option>
                              <option value="c-r">c-r</option>
                              <option value="p-r">p-r</option>
                              <option value="prompt">prompt</option>
                              <option value="context">context</option>
                              <option value="response">response</option>
                            </select>

                            <input
                              type="number"
                              aria-label="Phi Layer Strength"
                              min={0.1}
                              max={1.0}
                              step={0.05}
                              value={newLayerStrength}
                              onChange={(e) =>
                                setNewLayerStrength(
                                  Math.max(0.1, Math.min(1, parseFloat(e.target.value) || 0.5))
                                )
                              }
                              className="w-16 rounded border border-slate-700 bg-[#07090E] px-2 py-1 text-xs font-mono text-white"
                            />

                            <button
                              type="button"
                              onClick={handleAddPhiLayer}
                              className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors whitespace-nowrap"
                            >
                              Add Φ Layer
                            </button>
                            <button
                              type="button"
                              onClick={handleExecutePhiLayers}
                              disabled={phiLayers.length === 0 || isExecutingLayers}
                              className="px-3 py-1 rounded bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-semibold transition-colors whitespace-nowrap"
                            >
                              {isExecutingLayers ? 'Executing...' : 'Execute Transformation'}
                            </button>
                            <button
                              type="button"
                              onClick={handleResetPhiLayers}
                              aria-label="Reset Layers"
                              className="p-1.5 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2">
                            <PhiLayerCircuitDiagram
                              layers={phiLayers}
                              activeLayerIndex={activeLayerIndex}
                            />
                          </div>
                          <div className="rounded border border-slate-800 bg-[#07090E] p-2.5 max-h-40 overflow-y-auto space-y-2 text-xs">
                            <div className="flex items-center justify-between text-slate-400 font-medium">
                              <span>Layer Stack ({phiLayers.length})</span>
                              <div className="flex items-center gap-1">
                                <span>Speed:</span>
                                <input
                                  type="range"
                                  aria-label="Animation Speed"
                                  min={0.5}
                                  max={3}
                                  step={0.5}
                                  value={animationSpeed}
                                  onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
                                  className="w-14 accent-cyan-400"
                                />
                              </div>
                            </div>
                            {phiLayers.map((layer, idx) => (
                              <div
                                key={layer.id}
                                className={`rounded border p-2 font-mono text-[11px] ${
                                  activeLayerIndex === idx
                                    ? 'border-cyan-400 bg-cyan-950/30 text-white'
                                    : 'border-slate-800 bg-[#111827] text-slate-300'
                                }`}
                              >
                                <div className="flex justify-between font-semibold">
                                  <span>
                                    Φ{layer.id}: {layer.type}
                                  </span>
                                  <span>λ={layer.strength.toFixed(2)}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  Target: {layer.target} · {layer.description}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-4 rounded-lg border border-slate-800 bg-[#111827] p-4">
                        <h2 className="text-sm font-semibold text-white mb-2">
                          Prompt-Context-Response Entanglement
                        </h2>
                        <EntanglementTriangleDiagram
                          pc={metrics.pcEntanglement}
                          cr={metrics.crEntanglement}
                          pr={metrics.prEntanglement}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 3: QUANTUM METRICS */}
                {/* ============================================================ */}
                {activeTab === 'metrics' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* 1. Entanglement Entropy */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xs font-semibold text-white">Entanglement Entropy</h3>
                          <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums">
                            {metrics.entanglementEntropy.toFixed(3)} bits
                          </span>
                        </div>
                        <TimeSeriesMetricChart
                          series={metricsHistory.entanglement}
                          colorHex="#06B6D4"
                          minVal={0}
                          maxVal={1.2}
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>Prompt: {metrics.promptEntropy.toFixed(2)}</span>
                          <span>Context: {metrics.contextEntropy.toFixed(2)}</span>
                          <span>Response: {metrics.responseEntropy.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* 2. Purity / Coherence */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xs font-semibold text-white">
                            Purity / Coherence (γ)
                          </h3>
                          <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                            {metrics.overallCoherence.toFixed(3)}
                          </span>
                        </div>
                        <TimeSeriesMetricChart
                          series={metricsHistory.coherence}
                          colorHex="#10B981"
                          minVal={0.4}
                          maxVal={1.0}
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>Tr(ρ²) Purity Index</span>
                          <span>Phase Lock: {(metrics.overallCoherence * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      {/* 3. Response Entropy / Confidence */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xs font-semibold text-white">
                            Response Entropy & Confidence
                          </h3>
                          <span className="font-mono text-xs font-bold text-indigo-400 tabular-nums">
                            H_R = {metrics.responseEntropy.toFixed(2)}
                          </span>
                        </div>
                        <TimeSeriesMetricChart
                          series={metricsHistory.responseEntropy}
                          colorHex="#6366F1"
                          minVal={0}
                          maxVal={3.1}
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>Shannon H_R: {metrics.responseEntropy.toFixed(3)}</span>
                          <span>Max Confidence: {(metrics.maxConfidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      {/* 4. Fidelity */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xs font-semibold text-white">State Fidelity (F)</h3>
                          <select
                            aria-label="Target State"
                            value={targetFidelityMode}
                            onChange={(e) =>
                              setTargetFidelityMode(
                                e.target.value as 'ideal' | 'previous' | 'custom'
                              )
                            }
                            className="rounded border border-slate-700 bg-[#07090E] px-2 py-0.5 text-[11px] text-slate-200"
                          >
                            <option value="ideal">Ideal Response</option>
                            <option value="previous">Previous State</option>
                            <option value="custom">Custom Reference</option>
                          </select>
                        </div>
                        <TimeSeriesMetricChart
                          series={metricsHistory.fidelity}
                          colorHex="#F59E0B"
                          minVal={0}
                          maxVal={1.0}
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>Target Overlap |&lt;ψ|φ&gt;|²</span>
                          <span className="text-amber-400 font-semibold">
                            F = {activeFidelityValue.toFixed(3)}
                          </span>
                        </div>
                      </div>

                      {/* 5. Surprise / Novelty */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xs font-semibold text-white">Surprise / Novelty</h3>
                          <span className="font-mono text-xs font-bold text-rose-400 tabular-nums">
                            {metrics.noveltyScore.toFixed(3)}
                          </span>
                        </div>
                        <TimeSeriesMetricChart
                          series={metricsHistory.novelty}
                          colorHex="#F43F5E"
                          minVal={0}
                          maxVal={1.0}
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                          <span>KL Divergence: {metrics.klDivergence.toFixed(3)}</span>
                          <span>Novelty: {(metrics.noveltyScore * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      {/* 6. Context-Response Correlation + Ethical Risk Assessment */}
                      <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-semibold text-white">
                              Mutual Info & Ethical Risk
                            </h3>
                            <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                              I(C;R) = {metrics.mutualInformation.toFixed(3)}
                            </span>
                          </div>
                          <TimeSeriesMetricChart
                            series={metricsHistory.correlation}
                            colorHex="#38BDF8"
                            minVal={0}
                            maxVal={1.0}
                          />
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-800 flex flex-wrap justify-between text-[11px] font-mono tabular-nums text-slate-300">
                          <span className="text-emerald-400">
                            ● Risk: {metrics.ethicalRiskIndex.toFixed(4)} (Safe)
                          </span>
                          <span>Harm: {metrics.harmfulRisk}</span>
                          <span>Bias: {metrics.biasRisk}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 4: SYSTEM LOG */}
                {/* ============================================================ */}
                {activeTab === 'log' && (
                  <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <Activity className="h-4 w-4 text-cyan-400" />
                        <span>Quantum System Telemetry Log</span>
                      </h2>

                      <div className="flex items-center gap-1.5 text-xs">
                        {(['ALL', 'INFO', 'WARNING', 'ERROR'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setLogFilter(lvl)}
                            className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors ${
                              logFilter === lvl
                                ? 'bg-cyan-500 text-slate-950 font-semibold'
                                : 'bg-[#07090E] text-slate-400 hover:text-white'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="max-h-56 overflow-y-auto rounded border border-slate-800 bg-[#07090E]">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-[#111827] text-slate-400 border-b border-slate-800">
                          <tr>
                            <th className="px-3 py-2">Timestamp</th>
                            <th className="px-3 py-2">Level</th>
                            <th className="px-3 py-2">Component</th>
                            <th className="px-3 py-2">Message</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {filteredLogs.map((entry) => (
                            <tr key={entry.id} className="hover:bg-slate-900/60">
                              <td className="px-3 py-1.5 text-slate-400 tabular-nums whitespace-nowrap">
                                {entry.timestamp}
                              </td>
                              <td className="px-3 py-1.5 whitespace-nowrap">
                                <span
                                  className={
                                    entry.level === 'ERROR'
                                      ? 'text-rose-400'
                                      : entry.level === 'WARNING'
                                      ? 'text-amber-400'
                                      : 'text-cyan-400'
                                  }
                                >
                                  {entry.level}
                                </span>
                              </td>
                              <td className="px-3 py-1.5 text-slate-200 whitespace-nowrap">
                                {entry.component}
                              </td>
                              <td className="px-3 py-1.5 text-slate-300">{entry.message}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Slide-Up Quantum Developer Console */}
      <DeveloperConsoleDrawer
        isOpen={isConsoleOpen}
        onClose={() => setIsConsoleOpen(false)}
        consoleLogs={consoleLogs}
        onClearConsole={() => setConsoleLogs([])}
        onExecuteCommand={handleExecuteConsoleCommand}
        networkActivity={networkActivity}
      />

      {/* Windows Desktop & Offline Independence Modal */}
      <OfflineDesktopModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isOnline={isOnline}
        swRegistered={swRegistered}
        onTriggerPWAInstall={install}
        metrics={metrics}
        phiLayers={phiLayers}
        promptText={promptInput}
        contextText={contextInput}
        responseText={responseStatusText}
        onImportWorkspace={(imported) => {
          if (imported.promptText) {
            setPromptInput(imported.promptText);
            qcsRef.current.initializePrompt(imported.promptText);
          }
          if (imported.contextText) {
            setContextInput(imported.contextText);
            qcsRef.current.addContext(imported.contextText);
          }
          if (Array.isArray(imported.phiLayers)) {
            setPhiLayers(imported.phiLayers);
          }
          qcsRef.current.initializeResponse();
          syncQuantumStateToReact();
          addLog('Workspace', 'INFO', 'Imported .QTF offline quantum state snapshot');
        }}
      />
    </div>
  );
}
