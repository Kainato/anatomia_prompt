import React from 'react';
import { PromptDraft } from '../data/promptStudyData';
import { WorkspaceTool } from './Header';
import { analyzePrompt } from '../utils/promptAnalyzer';
import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  PenLine,
  Sparkles,
} from 'lucide-react';

interface WorkspaceBarProps {
  activeTool: WorkspaceTool;
  onSelectTool: (tool: WorkspaceTool) => void;
  onOpenGuide: () => void;
  draft: PromptDraft;
  savedCount: number;
  historyCount: number;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  activeTool,
  onSelectTool,
  onOpenGuide,
  draft,
  savedCount,
  historyCount,
}) => {
  const analysis = analyzePrompt(draft);

  const cards: {
    id: WorkspaceTool;
    title: string;
    desc: string;
    meta: string;
    icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
  }[] = [
    {
      id: 'montador',
      title: 'Montar prompt',
      desc: draft.title || 'Rascunho atual pronto para edição',
      meta: `${analysis.estimatedWords} pal. · ~${analysis.estimatedTokens} tokens`,
      icon: PenLine,
    },
    {
      id: 'humanizar',
      title: 'Humanizar rascunho',
      desc: 'Corte clichês, compare antes/depois e ouça em voz alta',
      meta: 'Limpeza em 1 clique',
      icon: Sparkles,
    },
    {
      id: 'biblioteca',
      title: 'Biblioteca e histórico',
      desc: 'Seus prompts salvos, modelos com variáveis e últimos copiados',
      meta: `${savedCount} salvos · ${historyCount} no histórico`,
      icon: FolderKanban,
    },
  ];

  return (
    <section
      aria-label="Ações rápidas da bancada"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 pb-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Sua bancada de prompts
          </h1>
          <p className="text-xs sm:text-sm text-[#526277] dark:text-[#94A3B8] mt-0.5">
            Tudo fica salvo neste navegador. Escolha uma ferramenta ou retome seu
            rascunho abaixo.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1E293B] dark:text-[#F1F5F9] bg-[#E8EEF5] hover:bg-[#DCE5F0] dark:bg-[#162033] dark:hover:bg-[#1F2D45] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden={true} />
          Estudar guia 01–06
          <ArrowRight className="w-3.5 h-3.5" aria-hidden={true} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = activeTool === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectTool(card.id)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                isActive
                  ? 'bg-white dark:bg-[#111A2B] border-[#1D4ED8] dark:border-[#3B82F6] ring-1 ring-[#1D4ED8]/20 dark:ring-[#3B82F6]/30'
                  : 'bg-[#E8EEF5]/65 dark:bg-[#162033]/75 border-[#CFD8E6] dark:border-[#28364C] hover:bg-[#E8EEF5] dark:hover:bg-[#162033]'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  isActive
                    ? 'bg-[#1D4ED8] dark:bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-[#0A0F1C] text-[#334155] dark:text-[#CBD5E1] border border-[#CFD8E6] dark:border-[#28364C]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden={true} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {card.title}
                </p>
                <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-0.5 truncate">
                  {card.desc}
                </p>
                <p className="font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] mt-1.5 tabular-nums">
                  {card.meta}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
