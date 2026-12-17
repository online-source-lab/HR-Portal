'use client';

import React from 'react';
import { Hash, Shuffle, X } from 'lucide-react';

interface ManualDocumentNumberFieldProps {
  value: string;
  onChange: (val: string) => void;
  prefix: 'VAR-SAL' | 'VAR-OFF' | 'VAR-EXP' | 'VAR-REL' | 'VAR-CERT';
  includeMonth?: boolean;
}

function generateBrowserRandomDocNumber(prefix: string, includeMonth: boolean): string {
  const now = new Date();
  const year = now.getFullYear();
  const bytes = new Uint8Array(4);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const randomHex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();

  if (includeMonth) {
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${prefix}-${year}-${month}-${randomHex}`;
  }
  return `${prefix}-${year}-${randomHex}`;
}

export function ManualDocumentNumberField({
  value,
  onChange,
  prefix,
  includeMonth = false,
}: ManualDocumentNumberFieldProps) {
  const sampleFormat = includeMonth ? `${prefix}-YYYY-MM-XXXXXXXX` : `${prefix}-YYYY-XXXXXXXX`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-xs space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="font-bold text-slate-900 flex items-center gap-1.5">
          <Hash className="h-4 w-4 text-blue-600" />
          Document Number
          <span className="font-normal text-slate-500">(Optional — leave blank for auto-random)</span>
        </label>
        <span className="text-[10px] font-mono text-slate-400">Format: {sampleFormat}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={64}
          placeholder={`Leave blank for auto-random, or enter custom e.g. ${prefix}-2026-CUSTOM1`}
          className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChange(generateBrowserRandomDocNumber(prefix, includeMonth))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Generate Random
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold text-xs transition cursor-pointer"
              title="Clear and use automatic server random number"
            >
              <X className="h-3.5 w-3.5" />
              Auto
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
