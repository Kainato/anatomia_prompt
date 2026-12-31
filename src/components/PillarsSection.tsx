import React, { useRef } from 'react';
import {
  PILLARS,
  MODEL_LABELS,
  ModelType,
  LayerKey,
} from '../data/promptStudyData';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface PillarsSectionProps {
  selectedId: LayerKey;
  onSelectPillar: (id: LayerKey, updateHash?: boolean) => void;
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
  onTryInBuilder: (pillarId: LayerKey) => void;
}

export const PillarsSection: React.FC<PillarsSectionProps> = ({
  selectedId,
  onSelectPillar,
  modelType,
  onModelChange,
  onTryInBuilder,
}) => {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const currentIndex = Math.max(
    0,
    PILLARS.findIndex((p) => p.id === selectedId)
  );
  const activePillar = PILLARS[currentIndex] ?? PILLARS[0];
  const prevPillar = currentIndex > 0 ? PILLARS[currentIndex - 1] : null;
  const nextPillar =
    currentIndex < PILLARS.length - 1 ? PILLARS[currentIndex + 1] : null;

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      nextIdx = (idx + 1) % PILLARS.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIdx = (idx - 1 + PILLARS.length) % PILLARS.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIdx = PILLARS.length - 1;
    } else {
      return;
    }
    const next = PILLARS[nextIdx];
    onSelectPillar(next.id, true);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <section
      id="pilares"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC] scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            01. Pilares
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
            Os sete pilares de um prompt preciso
          </h2>
        </div>
        <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
          Cada pilar tem endereço próprio (use as setas do teclado para
          navegar). As dicas acompanham o modelo escolhido no topo.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div
          className="lg:col-span-4 flex flex-col divide-y divide-[#E2E6EC] border-t border-b border-[#E2E6EC]"
          role="tablist"
          aria-orientation="vertical"
          aria-label="Os sete pilares de um prompt preciso"
        >
          {PILLARS.map((pillar, idx) => {
            const isActive = pillar.id === activePillar.id;
            return (
              <button
                key={pillar.id}
                ref={(el) => {
                  tabRefs.current[pillar.id] = el;
                }}
                id={`tab-pilar-${pillar.index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`painel-pilar-${pillar.index}`}
                tabIndex={isActive ? 0 : -1}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onClick={() => onSelectPillar(pillar.id, true)}
                className={`w-full text-left py-4 px-3 min-h-[44px] transition-colors cursor-pointer flex items-baseline gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
                  isActive
                    ? 'bg-white text-[#0F172A]'
                    : 'text-[#475569] hover:bg-white/60 hover:text-[#0F172A]'
                }`}
              >
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isActive ? 'text-[#1D4ED8] font-semibold' : 'text-[#64748B]'
                  }`}
                >
                  {pillar.index}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[15px] leading-snug ${
                      isActive ? 'font-semibold text-[#0F172A]' : 'font-medium'
                    }`}
                  >
                    {pillar.title}
                  </span>
                  <span className="block text-xs text-[#64748B] mt-0.5 truncate">
                    {pillar.shortTag}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <article
          key={activePillar.id}
          id={`painel-pilar-${activePillar.index}`}
          role="tabpanel"
          aria-labelledby={`tab-pilar-${activePillar.index}`}
          className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl p-6 md:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[#E2E6EC]">
            <div>
              <p className="text-xs text-[#64748B] font-mono tabular-nums mb-2">
                Pilar {activePillar.index} · {activePillar.shortTag}
              </p>
              <h3 className="text-2xl md:text-[28px] font-semibold tracking-tight text-[#0F172A]">
                {activePillar.title}
              </h3>
              <p className="text-base text-[#475569] mt-1">
                {activePillar.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTryInBuilder(activePillar.id)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap shrink-0 py-2 px-3 rounded-lg hover:bg-[#EFF6FF] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Praticar no montador
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="py-6 space-y-5">
            <p className="text-[15px] leading-relaxed text-[#0F172A] max-w-[70ch]">
              {activePillar.summary}
            </p>
            <div className="grid sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h4 className="font-sans text-xs font-semibold text-[#64748B] mb-1.5">
                  Por que faz diferença hoje
                </h4>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {activePillar.whyItMatters}
                </p>
              </div>
              <div>
                <h4 className="font-sans text-xs font-semibold text-[#64748B] mb-1.5">
                  Erro mais frequente
                </h4>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {activePillar.commonMistake}
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 py-6 border-t border-[#E2E6EC]">
            <div className="bg-[#FFF1F2]/60 border border-[#FECDD3]/80 rounded-lg p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9F1239] mb-2">
                <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Pedido vago</span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-[#475569] whitespace-pre-wrap">
                {activePillar.badExample}
              </p>
            </div>
            <div className="bg-[#ECFDF5]/60 border border-[#A7F3D0]/80 rounded-lg p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#065F46] mb-2">
                <CheckCircle2
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Pedido preciso</span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-[#0F172A] whitespace-pre-wrap">
                {activePillar.goodExample}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E2E6EC]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h4 className="font-sans text-sm font-semibold text-[#0F172A]">
                Como aplicar no modelo selecionado
              </h4>
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg self-start"
                role="group"
                aria-label="Preferência global de tipo de modelo"
              >
                {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={modelType === type}
                      onClick={() => onModelChange(type)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                        modelType === type
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {MODEL_LABELS[type].short}
                    </button>
                  )
                )}
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#475569] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-4">
              <strong className="text-[#0F172A] font-semibold">
                {MODEL_LABELS[modelType].name}:{' '}
              </strong>
              {activePillar.modelNuance[modelType]}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-6 mt-6 border-t border-[#E2E6EC]">
            {prevPillar ? (
              <button
                type="button"
                onClick={() => onSelectPillar(prevPillar.id, true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer py-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {prevPillar.index}. {prevPillar.title}
                </span>
              </button>
            ) : (
              <span />
            )}

            {nextPillar ? (
              <button
                type="button"
                onClick={() => onSelectPillar(nextPillar.id, true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer py-2 min-h-[44px] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
              >
                <span className="truncate">
                  {nextPillar.index}. {nextPillar.title}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <span />
            )}
          </div>
        </article>
      </div>
    </section>
  );
};
