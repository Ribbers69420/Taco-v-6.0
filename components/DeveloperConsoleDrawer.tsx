'use client';

import React, { useState } from 'react';
import { Trash2, Settings, X, Play } from 'lucide-react';

export interface ConsoleLogItem {
  id: string;
  timestamp: string;
  type: 'cmd' | 'result' | 'error' | 'info';
  text: string;
}

export interface NetworkActivityItem {
  id: string;
  path: string;
  method: string;
  status: number;
  size: string;
  time: string;
}

interface DeveloperConsoleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  consoleLogs: ConsoleLogItem[];
  onClearConsole: () => void;
  onExecuteCommand: (command: string) => void;
  networkActivity: NetworkActivityItem[];
}

export const DeveloperConsoleDrawer: React.FC<DeveloperConsoleDrawerProps> = ({
  isOpen,
  onClose,
  consoleLogs,
  onClearConsole,
  onExecuteCommand,
  networkActivity,
}) => {
  const [activeTab, setActiveTab] = useState<'console' | 'network' | 'memory'>('console');
  const [commandInput, setCommandInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [colorfulLogs, setColorfulLogs] = useState(true);

  if (!isOpen) return null;

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    onExecuteCommand(commandInput.trim());
    setCommandInput('');
  };

  return (
    <div
      role="region"
      aria-label="Quantum Developer Console"
      className="fixed bottom-0 left-0 right-0 z-40 h-72 border-t border-slate-800 bg-[#0B0E17] text-slate-100 shadow-2xl flex flex-col"
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-4 py-2">
        <div className="flex items-center gap-6">
          <span className="text-xs font-semibold tracking-tight text-cyan-400">
            Quantum Developer Console
          </span>
          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('console')}
              className={`py-0.5 font-medium transition-colors ${
                activeTab === 'console'
                  ? 'text-white border-b border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Console
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('network')}
              className={`py-0.5 font-medium transition-colors ${
                activeTab === 'network'
                  ? 'text-white border-b border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Network ({networkActivity.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('memory')}
              className={`py-0.5 font-medium transition-colors ${
                activeTab === 'memory'
                  ? 'text-white border-b border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Memory
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Console Settings"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClearConsole}
            aria-label="Clear Console Output"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Developer Console"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-8 z-50 w-56 rounded-lg border border-slate-700 bg-[#0B0E17] p-3 shadow-xl text-xs">
              <div className="font-semibold text-white mb-2">Console Preferences</div>
              <label className="flex items-center gap-2 py-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTimestamps}
                  onChange={(e) => setShowTimestamps(e.target.checked)}
                />
                <span>Show timestamps</span>
              </label>
              <label className="flex items-center gap-2 py-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={colorfulLogs}
                  onChange={(e) => setColorfulLogs(e.target.checked)}
                />
                <span>Syntax highlighting</span>
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
        {activeTab === 'console' && (
          <div className="space-y-1.5">
            {consoleLogs.length === 0 ? (
              <div className="text-slate-500">
                Ready. Try commands: <code className="text-cyan-400">initPrompt(&quot;Teleportation&quot;)</code>,{' '}
                <code className="text-cyan-400">establishEntanglement()</code>,{' '}
                <code className="text-cyan-400">addPhiLayer()</code>, or{' '}
                <code className="text-cyan-400">getMetrics()</code>
              </div>
            ) : (
              consoleLogs.map((item) => (
                <div
                  key={item.id}
                  className={
                    !colorfulLogs
                      ? 'text-slate-200'
                      : item.type === 'cmd'
                      ? 'text-cyan-400'
                      : item.type === 'error'
                      ? 'text-rose-400'
                      : item.type === 'result'
                      ? 'text-emerald-300 whitespace-pre-wrap'
                      : 'text-slate-300'
                  }
                >
                  {showTimestamps && (
                    <span className="text-slate-500 mr-2 tabular-nums">[{item.timestamp}]</span>
                  )}
                  <span>{item.text}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'network' && (
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="pb-1.5">Endpoint / Operation</th>
                <th className="pb-1.5">Engine</th>
                <th className="pb-1.5">Status</th>
                <th className="pb-1.5">Payload</th>
                <th className="pb-1.5">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {networkActivity.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Zero external requests required — running on Local Quantum-Cognitive Engine
                  </td>
                </tr>
              ) : (
                networkActivity.map((net) => (
                  <tr key={net.id} className="text-slate-300">
                    <td className="py-1.5 text-cyan-400">{net.path}</td>
                    <td className="py-1.5">{net.method}</td>
                    <td className="py-1.5 text-emerald-400 tabular-nums">{net.status}</td>
                    <td className="py-1.5 tabular-nums">{net.size}</td>
                    <td className="py-1.5 tabular-nums">{net.time}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'memory' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
            <div className="rounded border border-slate-800 bg-[#111827] p-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Entanglement Cache</span>
                <span className="font-mono tabular-nums text-cyan-400">42.8 MB</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800">
                <div className="h-1.5 rounded-full bg-cyan-500" style={{ width: '42.8%' }} />
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#111827] p-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Quantum Registers (8D)</span>
                <span className="font-mono tabular-nums text-indigo-400">12.4 MB</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800">
                <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: '12.4%' }} />
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#111827] p-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">5D Consciousness Pool</span>
                <span className="font-mono tabular-nums text-amber-400">35.7 MB</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800">
                <div className="h-1.5 rounded-full bg-amber-500" style={{ width: '35.7%' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleRun}
        className="flex items-center gap-2 border-t border-slate-800 bg-[#111827] px-3 py-1.5"
      >
        <span className="font-mono text-xs text-cyan-400">&gt;</span>
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          aria-label="Console Command Input"
          placeholder='Try: initPrompt("What is quantum entanglement?") or getMetrics()'
          className="flex-1 bg-transparent font-mono text-xs text-white outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="flex items-center gap-1 rounded bg-cyan-500 px-3 py-1 text-xs font-medium text-slate-950 hover:bg-cyan-400 transition-colors"
        >
          <Play className="h-3 w-3" />
          <span>Run</span>
        </button>
      </form>
    </div>
  );
};
