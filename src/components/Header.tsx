import React from 'react';
import { MODEL_LABELS, ModelType } from '../data/promptStudyData';
import { THEME_LABELS, ThemePreference } from '../utils/theme';
import { Monitor, Moon, Sun } from 'lucide-react';

export type AppMode = 'bancada' | 'guia';
export type WorkspaceTool = 'montador' | 'humanizar' | 'biblioteca';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (next: AppMode) => void;
  workspaceTool: WorkspaceTool;
  onWorkspaceToolChange: (tool: WorkspaceTool) => void;
  activeSection: string;
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (sectionId: string) => void;
  savedCount: number;
}

export const NAV_ITEMS = [
  { id: 'pilares', num: '01', label: 'Pilares' },
  { id: 'anatomia', num: '02', label: 'Anatomia' },
  { id: 'humanizar', num: '03', label: 'Humanizar' },
  { id: 'montador', num: '04', label: 'Montador' },
  { id: 'o-que-mudou', num: '05', label: 'O que mudou' },
  { id: 'biblioteca', num: '06', label: 'Biblioteca' },
];

const WORKSPACE_TABS: { id: WorkspaceTool; label: string }[] = [
  { id: 'montador', label: 'Montador' },
  { id: 'humanizar', label: 'Humanizar' },
  { id: 'biblioteca', label: 'Biblioteca' },
];

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  workspaceTool,
  onWorkspaceToolChange,
  activeSection,
  modelType,
  onModelChange,
  theme,
  onThemeChange,
  onNavigate,
  savedCount,
}) => {
  const ThemeIcon =
    theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <header className="sticky top-0 z-40 bg-[#E8EEF5]/95 dark:bg-[#162033]/95 backdrop-blur-sm border-b border-[#CFD8E6] dark:border-[#28364C] transition-colors">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-5">
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 font-display text-sm sm:text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6] rounded"
          >
            <svg
              viewBox="0 0 64 64"
              className="w-6 h-6 shrink-0"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="14" fill="#0A0F1C" />
              <path
                d="M32 13L51 22.5L32 32L13 22.5L32 13Z"
                fill="#60A5FA"
              />
              <path
                d="M13 32L32 41.5L51 32"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13 42L32 51.5L51 42"
                fill="none"
                stroke="#2563EB"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden sm:inline">Anatomia do Prompt</span>
          </a>

          <div
            className="inline-flex items-center p-0.5 bg-white/80 dark:bg-[#0A0F1C]/80 border border-[#CFD8E6] dark:border-[#28364C] rounded-lg"
            role="group"
            aria-label="Modo de uso"
          >
            <button
              type="button"
              aria-pressed={mode === 'bancada'}
              onClick={() => onModeChange('bancada')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                mode === 'bancada'
                  ? 'bg-[#1D4ED8] dark:bg-[#2563EB] text-white'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Bancada
            </button>
            <button
              type="button"
              aria-pressed={mode === 'guia'}
              onClick={() => onModeChange('guia')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                mode === 'guia'
                  ? 'bg-[#1D4ED8] dark:bg-[#2563EB] text-white'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Guia
            </button>
          </div>
        </div>

        {mode === 'bancada' ? (
          <nav
            aria-label="Ferramentas da bancada"
            className="hidden md:flex items-center gap-1 p-1 bg-white/60 dark:bg-[#0A0F1C]/60 border border-[#CFD8E6]/80 dark:border-[#28364C] rounded-lg"
          >
            {WORKSPACE_TABS.map((tab) => {
              const isActive = workspaceTool === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onWorkspaceToolChange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[32px] ${
                    isActive
                      ? 'bg-[#E8EEF5] dark:bg-[#162033] text-[#0F172A] dark:text-[#F1F5F9] font-semibold'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'biblioteca' && savedCount > 0 && (
                    <span className="ml-1 font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] tabular-nums">
                      ({savedCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        ) : (
          <nav
            aria-label="Seções do guia"
            className="hidden xl:flex items-center gap-4 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 underline-offset-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6] rounded ${
                    isActive
                      ? 'text-[#0F172A] dark:text-[#F1F5F9] font-semibold underline decoration-[#1D4ED8] dark:decoration-[#60A5FA] decoration-2'
                      : 'hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:underline decoration-[#94A3B8]'
                  }`}
                >
                  <span className="font-mono text-[10px] text-[#526277] dark:text-[#94A3B8] mr-1 tabular-nums">
                    {item.num}
                  </span>
                  {item.label}
                </a>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <select
            id="global-model-select"
            aria-label="Tipo de modelo para todo o app"
            value={modelType}
            onChange={(e) => onModelChange(e.target.value as ModelType)}
            className="min-h-[38px] px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6] cursor-pointer whitespace-nowrap"
          >
            {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map((type) => (
              <option key={type} value={type}>
                {MODEL_LABELS[type].short}
              </option>
            ))}
          </select>

          <div className="relative flex items-center">
            <ThemeIcon
              className="w-3.5 h-3.5 text-[#334155] dark:text-[#CBD5E1] pointer-events-none absolute left-2"
              aria-hidden="true"
            />
            <select
              id="theme-select"
              aria-label="Tema da interface"
              value={theme}
              onChange={(e) =>
                onThemeChange(e.target.value as ThemePreference)
              }
              className="min-h-[38px] pl-6 pr-2 py-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6] cursor-pointer whitespace-nowrap"
            >
              {(['system', 'light', 'dark'] as ThemePreference[]).map((opt) => (
                <option key={opt} value={opt}>
                  {THEME_LABELS[opt]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {mode === 'bancada' ? (
        <nav
          aria-label="Navegação da bancada móvel"
          className="md:hidden border-t border-[#CFD8E6] dark:border-[#28364C] bg-[#E8EEF5] dark:bg-[#162033]"
        >
          <div className="grid grid-cols-3 h-10 text-xs font-medium">
            {WORKSPACE_TABS.map((tab) => {
              const isActive = workspaceTool === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onWorkspaceToolChange(tab.id)}
                  className={`flex items-center justify-center transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold bg-white/50 dark:bg-[#0A0F1C]/40'
                      : 'text-[#334155] dark:text-[#CBD5E1]'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'biblioteca' && savedCount > 0 && (
                    <span className="ml-1 font-mono text-[10px]">
                      ({savedCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      ) : (
        <nav
          aria-label="Navegação do guia móvel"
          className="xl:hidden border-t border-[#CFD8E6] dark:border-[#28364C] overflow-x-auto bg-[#E8EEF5] dark:bg-[#162033]"
        >
          <div className="flex items-center gap-4 px-4 h-10 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] w-max">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 ${
                    isActive
                      ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold'
                      : 'hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {item.num} {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
