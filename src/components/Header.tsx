import React from 'react';
import { MODEL_LABELS, ModelType } from '../data/promptStudyData';

interface HeaderProps {
  activeSection: string;
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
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
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#F7F8FA]/95 backdrop-blur-sm border-b border-[#E2E6EC]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        <a
          href="#topo"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded"
        >
          Anatomia do Prompt
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#475569]"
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
                className={`py-1 transition-colors whitespace-nowrap shrink-0 underline-offset-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
                  isActive
                    ? 'text-[#0F172A] font-semibold underline decoration-[#1D4ED8] decoration-2'
                    : 'hover:text-[#0F172A] hover:underline'
                }`}
              >
                <span className="font-mono text-[11px] text-[#64748B] mr-1 tabular-nums">
                  {item.num}
                </span>
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="global-model-select"
            className="hidden sm:inline text-xs text-[#64748B] whitespace-nowrap"
          >
            Modelo:
          </label>
          <select
            id="global-model-select"
            aria-label="Tipo de modelo para todo o guia"
            value={modelType}
            onChange={(e) => onModelChange(e.target.value as ModelType)}
            className="min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer whitespace-nowrap"
          >
            {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map((type) => (
              <option key={type} value={type}>
                {MODEL_LABELS[type].short}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav
        aria-label="Navegação móvel"
        className="lg:hidden border-t border-[#E2E6EC] overflow-x-auto bg-[#F7F8FA]"
      >
        <div className="flex items-center gap-4 px-4 h-10 text-xs font-medium text-[#475569] w-max">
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
                    ? 'text-[#1D4ED8] font-semibold'
                    : 'hover:text-[#0F172A]'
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
