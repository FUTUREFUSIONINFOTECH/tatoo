import React from 'react';
import { Palette } from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { APP_THEMES } from '../data/themes';

interface ThemePickerProps {
  variant?: 'topbar' | 'card';
}

export const ThemePicker: React.FC<ThemePickerProps> = ({ variant = 'topbar' }) => {
  const { activeTheme, setThemeId } = useInkStudio();

  if (variant === 'topbar') {
    return (
      <div
        className="flex items-center gap-1.5 bg-[#1F1F23] px-2 py-1 rounded-md border border-[#2E2E34] shrink-0"
        role="group"
        aria-label="App Color Theme"
      >
        <Palette className="w-3.5 h-3.5 text-[#D6D3CD] hidden sm:inline shrink-0" />
        <div className="flex items-center gap-1">
          {APP_THEMES.map((theme) => {
            const active = activeTheme.id === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeId(theme.id)}
                title={`${theme.name} (${theme.tagline})`}
                aria-label={`Select ${theme.name} theme`}
                className={`w-5 h-5 rounded-full p-0.5 transition-transform cursor-pointer ${
                  active
                    ? 'ring-2 ring-white scale-110'
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
                style={{
                  background: `conic-gradient(${theme.swatches[0]} 0deg 120deg, ${theme.swatches[1]} 120deg 240deg, ${theme.swatches[2]} 240deg 360deg)`,
                }}
              />
            );
          })}
        </div>
        <span className="text-[11px] font-medium text-[#E4E4E7] hidden xl:inline pl-1 whitespace-nowrap">
          {activeTheme.name}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#111111] flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-[var(--ink-accent)]" />
          <span>Multi-Color App Theme</span>
        </span>
        <span className="text-[11px] text-[#6E6A63]">{activeTheme.name}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {APP_THEMES.map((theme) => {
          const active = activeTheme.id === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setThemeId(theme.id)}
              className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                active
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-surface-muted)] ring-1 ring-[var(--ink-primary)]'
                  : 'border-[var(--ink-border)] bg-white hover:border-[#111111]'
              }`}
            >
              <span
                className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                style={{
                  background: `conic-gradient(${theme.swatches[0]} 0deg 120deg, ${theme.swatches[1]} 120deg 240deg, ${theme.swatches[2]} 240deg 360deg)`,
                }}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#111111] truncate">
                  {theme.name}
                </p>
                <p className="text-[9px] text-[#6E6A63] truncate">{theme.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
