import React from 'react';
import { MODEL_LABELS, ModelType } from '../data/promptStudyData';
import { THEME_LABELS, ThemePreference } from '../utils/theme';
import { Monitor, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate: (sectionId: string) => void;
}

export const NAV_ITEMS = [
  { id: 'pilares', num: '01', label: 'Pilares' },
  { id: 'anatomia', num: '02', label: 'Anatomia' },
  { id: 'humanizar', num: '03', label: 'Humanizar' },
  { id: 'montador', num: '04', label: 'Montador' },
  { id: 'o-que-mudou', num: '05', label: 'O que mudou' },
  { id: 'biblioteca', num: '06', label: 'Biblioteca' },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  modelType,
  onModelChange,
  theme,
  onThemeChange,
  onNavigate,
}) => {
  const ThemeIcon =
    theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <header className="sticky top-0 z-40 bg-[#E8EEF5]/95 dark:bg-[#162033]/95 backdrop-blur-sm border-b border-[#CFD8E6] dark:border-[#28364C] transition-colors">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
        <a
          href="#topo"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8EEF5] dark:focus-visible:ring-offset-[#162033] rounded"
        >
          Anatomia do Prompt
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-[#334155] dark:text-[#CBD5E1]"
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
                <span className="font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] mr-1 tabular-nums">
                  {item.num}
                </span>
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex items-center">
            <select
              id="global-model-select"
              aria-label="Tipo de modelo para todo o guia"
              value={modelType}
              onChange={(e) => onModelChange(e.target.value as ModelType)}
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6] cursor-pointer whitespace-nowrap"
            >
              {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                (type) => (
                  <option key={type} value={type}>
                    {MODEL_LABELS[type].short}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="relative flex items-center">
            <ThemeIcon
              className="w-3.5 h-3.5 text-[#334155] dark:text-[#CBD5E1] pointer-events-none absolute left-2.5"
              aria-hidden="true"
            />
            <select
              id="theme-select"
              aria-label="Tema da interface"
              value={theme}
              onChange={(e) =>
                onThemeChange(e.target.value as ThemePreference)
              }
              className="min-h-[40px] pl-7 pr-2 sm:pr-2.5 py-1.5 text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#0F172A] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#3B82F6] cursor-pointer whitespace-nowrap"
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

      <nav
        aria-label="Navegação móvel"
        className="lg:hidden border-t border-[#CFD8E6] dark:border-[#28364C] overflow-x-auto bg-[#E8EEF5] dark:bg-[#162033]"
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
    </header>
  );
};
