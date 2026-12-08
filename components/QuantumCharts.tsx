'use client';

import React from 'react';
import { PhiLayerConfig, BASIS_LABELS } from '@/lib/quantum-engine';

export const AmplitudeBarChart: React.FC<{
  vector: number[] | null;
  label?: string;
}> = ({ vector }) => {
  const vec = vector || [0.35, -0.28, 0.42, 0.31, -0.38, 0.45, -0.22, 0.36];
  const probs = vec.map((v) => v * v);
  const maxProb = Math.max(0.25, ...probs);

  return (
    <div className="w-full">
      <div className="grid grid-cols-8 gap-1.5 items-end h-20 pt-2 px-1 border-b border-slate-800">
        {probs.map((prob, idx) => {
          const heightPct = Math.max(8, Math.round((prob / maxProb) * 100));
          const isPositive = vec[idx] >= 0;
          return (
            <div key={BASIS_LABELS[idx]} className="flex flex-col items-center h-full justify-end">
              <div className="text-[10px] font-mono tabular-nums text-slate-400 mb-1">
                {(prob * 100).toFixed(0)}%
              </div>
              <div
                className={`w-full rounded-t transition-all duration-150 ${
                  isPositive ? 'bg-cyan-400' : 'bg-indigo-500'
                }`}
                style={{ height: `${heightPct}%` }}
                title={`|${BASIS_LABELS[idx]}>: amp=${vec[idx].toFixed(3)}, P=${(prob * 100).toFixed(1)}%`}
              />
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-8 gap-1.5 pt-1 text-center">
        {BASIS_LABELS.map((lbl) => (
          <span key={lbl} className="text-[10px] font-mono text-slate-400">
            |{lbl}&gt;
          </span>
        ))}
      </div>
    </div>
  );
};

export const PhiLayerCircuitDiagram: React.FC<{
  layers: PhiLayerConfig[];
  activeLayerIndex: number | null;
}> = ({ layers, activeLayerIndex }) => {
  if (layers.length === 0) {
    return (
      <div className="flex h-full min-h-[160px] items-center justify-center rounded-lg border border-slate-800 bg-[#07090E] p-4 text-xs text-slate-400">
        Add Φ layers to inspect the unitary transformation circuit
      </div>
    );
  }

  const width = 680;
  const height = 165;
  const startX = 68;
  const endX = width - 68;
  const span = endX - startX;
  const step = span / (layers.length + 1);

  const typeHex: Record<string, string> = {
    entanglement: '#8B5CF6',
    rotation: '#3B82F6',
    coherence: '#10B981',
    collapse: '#F43F5E',
  };

  return (
    <div className="w-full overflow-hidden rounded-lg border border-slate-800 bg-[#07090E]">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
        {/* Background reference rails for Prompt, Context, Response registers */}
        {[46, 84, 122].map((y, idx) => (
          <g key={y}>
            <text
              x={14}
              y={y + 4}
              fill="#64748B"
              className="text-[10px] font-mono"
            >
              {idx === 0 ? '|P>' : idx === 1 ? '|C>' : '|R>'}
            </text>
            <line
              x1={42}
              y1={y}
              x2={width - 28}
              y2={y}
              stroke="#1E293B"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          </g>
        ))}

        {/* Input node */}
        <circle cx={startX} cy={84} r={15} fill="#5D5CDE" />
        <text
          x={startX}
          y={88}
          textAnchor="middle"
          fill="#FFFFFF"
          className="text-[10px] font-mono font-semibold"
        >
          Ψin
        </text>

        {/* Layers */}
        {layers.map((layer, idx) => {
          const cx = startX + (idx + 1) * step;
          const prevX = startX + idx * step;
          const color = typeHex[layer.type] || '#06B6D4';
          const isCurrent = activeLayerIndex === idx;
          return (
            <g key={layer.id}>
              <line
                x1={prevX + 16}
                y1={84}
                x2={cx - 18}
                y2={84}
                stroke="#06B6D4"
                strokeWidth={2}
              />
              <rect
                x={cx - 18}
                y={60}
                width={36}
                height={48}
                rx={6}
                fill={isCurrent ? color : '#111827'}
                stroke={color}
                strokeWidth={isCurrent ? 3 : 1.75}
              />
              <text
                x={cx}
                y={82}
                textAnchor="middle"
                fill="#F8FAFC"
                className="text-[11px] font-mono font-bold"
              >
                Φ{layer.id}
              </text>
              <text
                x={cx}
                y={96}
                textAnchor="middle"
                fill="#94A3B8"
                className="text-[9px] font-mono"
              >
                {layer.target}
              </text>
              <text
                x={cx}
                y={144}
                textAnchor="middle"
                fill="#94A3B8"
                className="text-[10px] font-mono"
              >
                {layer.type.slice(0, 6)}
              </text>
            </g>
          );
        })}

        {/* Output connection & node */}
        <line
          x1={startX + layers.length * step + 18}
          y1={84}
          x2={endX - 16}
          y2={84}
          stroke="#06B6D4"
          strokeWidth={2}
        />
        <circle cx={endX} cy={84} r={15} fill="#FF2A90" />
        <text
          x={endX}
          y={88}
          textAnchor="middle"
          fill="#FFFFFF"
          className="text-[10px] font-mono font-semibold"
        >
          Ψout
        </text>
      </svg>
    </div>
  );
};

export const EntanglementTriangleDiagram: React.FC<{
  pc: number;
  cr: number;
  pr: number;
}> = ({ pc, cr, pr }) => {
  return (
    <div className="w-full rounded-lg border border-slate-800 bg-[#07090E] p-2">
      <svg viewBox="0 0 360 155" className="w-full h-36">
        {/* Edges */}
        <line
          x1={75}
          y1={122}
          x2={180}
          y2={28}
          stroke="#5D5CDE"
          strokeWidth={1.5 + pc * 4}
          strokeOpacity={0.35 + pc * 0.65}
        />
        <line
          x1={180}
          y1={28}
          x2={285}
          y2={122}
          stroke="#06B6D4"
          strokeWidth={1.5 + cr * 4}
          strokeOpacity={0.35 + cr * 0.65}
        />
        <line
          x1={75}
          y1={122}
          x2={285}
          y2={122}
          stroke="#F59E0B"
          strokeWidth={1.5 + pr * 4}
          strokeOpacity={0.35 + pr * 0.65}
        />

        {/* Edge Labels */}
        <text x={112} y={68} textAnchor="end" fill="#94A3B8" className="text-[10px] font-mono">
          P-C: {pc.toFixed(2)}
        </text>
        <text x={248} y={68} textAnchor="start" fill="#94A3B8" className="text-[10px] font-mono">
          C-R: {cr.toFixed(2)}
        </text>
        <text x={180} y={142} textAnchor="middle" fill="#94A3B8" className="text-[10px] font-mono">
          P-R: {pr.toFixed(2)}
        </text>

        {/* Nodes */}
        <g transform="translate(75, 122)">
          <circle r={18} fill="#111827" stroke="#5D5CDE" strokeWidth={2.5} />
          <text y={4} textAnchor="middle" fill="#F8FAFC" className="text-[10px] font-mono font-bold">
            |P&gt;
          </text>
        </g>
        <g transform="translate(180, 28)">
          <circle r={18} fill="#111827" stroke="#06B6D4" strokeWidth={2.5} />
          <text y={4} textAnchor="middle" fill="#F8FAFC" className="text-[10px] font-mono font-bold">
            |C&gt;
          </text>
        </g>
        <g transform="translate(285, 122)">
          <circle r={18} fill="#111827" stroke="#FF2A90" strokeWidth={2.5} />
          <text y={4} textAnchor="middle" fill="#F8FAFC" className="text-[10px] font-mono font-bold">
            |R&gt;
          </text>
        </g>
      </svg>
    </div>
  );
};

export const TimeSeriesMetricChart: React.FC<{
  series: number[];
  colorHex: string;
  minVal?: number;
  maxVal?: number;
  unit?: string;
}> = ({ series, colorHex, minVal = 0, maxVal = 1 }) => {
  const data = series.length >= 2 ? series : [0.42, 0.56, 0.68, 0.74, series[0] ?? 0.82];
  const width = 320;
  const height = 110;
  const padX = 28;
  const padY = 14;
  const usableW = width - padX - 12;
  const usableH = height - padY * 2;
  const range = Math.max(0.0001, maxVal - minVal);

  const points = data.map((val, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * usableW;
    const clamped = Math.max(minVal, Math.min(maxVal, val));
    const y = padY + usableH - ((clamped - minVal) / range) * usableH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const areaPoints = [
    `${padX},${padY + usableH}`,
    ...points,
    `${padX + usableW},${padY + usableH}`,
  ].join(' ');

  return (
    <div className="w-full rounded-lg border border-slate-800 bg-[#07090E] p-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24">
        {[0, 0.5, 1].map((t) => {
          const y = padY + t * usableH;
          const labelVal = (maxVal - t * range).toFixed(2);
          return (
            <g key={t}>
              <line
                x1={padX}
                y1={y}
                x2={width - 8}
                y2={y}
                stroke="#1E293B"
                strokeWidth={1}
              />
              <text
                x={2}
                y={y + 3}
                fill="#64748B"
                className="text-[8px] font-mono tabular-nums"
              >
                {labelVal}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill={colorHex} fillOpacity={0.14} />
        <polyline
          fill="none"
          stroke={colorHex}
          strokeWidth={2}
          points={points.join(' ')}
        />
        {data.map((val, idx) => {
          const x = padX + (idx / Math.max(1, data.length - 1)) * usableW;
          const clamped = Math.max(minVal, Math.min(maxVal, val));
          const y = padY + usableH - ((clamped - minVal) / range) * usableH;
          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={2.8}
              fill={colorHex}
            />
          );
        })}
      </svg>
    </div>
  );
};
