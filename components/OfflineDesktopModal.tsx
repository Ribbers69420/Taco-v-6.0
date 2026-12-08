'use client';

import React from 'react';
import { Download, Monitor, HardDrive, CheckCircle2, X, FileJson, Upload } from 'lucide-react';
import { QuantumMetricsSnapshot, PhiLayerConfig } from '@/lib/quantum-engine';

interface OfflineDesktopModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  swRegistered: boolean;
  onTriggerPWAInstall: () => Promise<boolean>;
  metrics: QuantumMetricsSnapshot;
  phiLayers: PhiLayerConfig[];
  promptText: string;
  contextText: string;
  responseText: string;
  onImportWorkspace: (data: {
    promptText?: string;
    contextText?: string;
    phiLayers?: PhiLayerConfig[];
  }) => void;
}

export const OfflineDesktopModal: React.FC<OfflineDesktopModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isOnline,
  swRegistered,
  onTriggerPWAInstall,
  metrics,
  phiLayers,
  promptText,
  contextText,
  responseText,
  onImportWorkspace,
}) => {
  if (!isOpen) return null;

  const handleExportQtfSnapshot = () => {
    const payload = {
      version: 'Quantum Taco Framework v6.0',
      exportedAt: new Date().toISOString(),
      promptText,
      contextText,
      responseText,
      phiLayers,
      metrics,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum-taco-v6-state-${Date.now()}.qtf.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWindowsLauncher = () => {
    const batScript = [
      '@echo off',
      'title Quantum Taco Framework v6.0 - Local Desktop Launcher',
      'echo ========================================================',
      'echo   QUANTUM TACO FRAMEWORK v6.0 - WINDOWS DESKTOP MODE',
      'echo   Offline-Capable Independent Workstation',
      'echo ========================================================',
      `start msedge --app="${window.location.origin}" || start chrome --app="${window.location.origin}" || start "" "${window.location.origin}"`,
      'exit',
    ].join('\r\n');

    const blob = new Blob([batScript], { type: 'application/x-bat' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Launch_Quantum_Taco_v6_Desktop.bat';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportWorkspace(parsed);
        onClose();
      } catch {
        // Ignore invalid JSON
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-[#0B0E17] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 id="offline-modal-title" className="text-lg font-semibold text-white">
              Windows Desktop & Offline Independence Center
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Run Quantum Taco Framework v6.0 locally on Windows without an internet connection
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Offline Desktop Center"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
            <div className="text-slate-400">Local Engine Status</div>
            <div className="mt-1 font-mono text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>100% Self-Contained</span>
            </div>
            <div className="mt-1 text-slate-400">
              All 3D PBR shaders, Hilbert vectors & Φ-gates compute locally.
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
            <div className="text-slate-400">Offline Service Worker</div>
            <div className="mt-1 font-mono text-sm font-semibold text-cyan-400">
              {swRegistered ? 'Active & Cached' : 'Local Storage Ready'}
            </div>
            <div className="mt-1 text-slate-400">
              Network State: {isOnline ? 'Connected (Local Priority)' : 'Offline Mode Active'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#111827] p-3.5">
            <div className="text-slate-400">High-Thinking Engine</div>
            <div className="mt-1 font-mono text-sm font-semibold text-amber-400">
              Dual-Engine Ready
            </div>
            <div className="mt-1 text-slate-400">
              Deterministic Hilbert Tensor Engine + Gemini 4 Argon support.
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#111827] p-4">
            <div className="flex items-start gap-3">
              <Monitor className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-white">
                  1. Install Native Windows Desktop App (Standalone Window)
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {isInstalled
                    ? 'Already running as a standalone desktop application.'
                    : isInstallable
                    ? 'One-click install to your Windows Start Menu, Taskbar, and Desktop.'
                    : 'Download the native Windows Desktop App Launcher (.bat) or use Edge/Chrome App Install.'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={() => onTriggerPWAInstall()}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-xs transition-colors whitespace-nowrap"
                >
                  Install Desktop App
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadWindowsLauncher}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-xs transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Windows .BAT Launcher</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#111827] p-4">
            <div className="flex items-start gap-3">
              <HardDrive className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-white">
                  2. Local Quantum State Snapshot (.QTF File Export / Import)
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Save or load your Hilbert space vectors, Φ-layer stack, and telemetry offline on your local disk.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportQtfSnapshot}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors whitespace-nowrap"
              >
                <FileJson className="h-3.5 w-3.5" />
                <span>Export .QTF State</span>
              </button>
              <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" />
                <span>Load .QTF</span>
                <input
                  type="file"
                  accept=".json,.qtf"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
          <span>All states automatically persist to browser localStorage (`quantum_taco_v6_state`).</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
