import React, { useState } from 'react';
import {
  PILLARS,
  MODEL_LABELS,
  ModelType,
  LayerKey,
} from '../data/promptStudyData';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';

interface PillarsSectionProps {
  onTryInBuilder: (pillarId: LayerKey) => void;
}

export const PillarsSection: React.FC<PillarsSectionProps> = ({
  onTryInBuilder,
}) => {
  const [selectedId, setSelectedId] = useState<LayerKey>('objetivo');
  const [modelType, setModelType] = useState<ModelType>('padrao');

  const activePillar =
    PILLARS.find((p) => p.id === selectedId) ?? PILLARS[0];

  return (
    <section
      id="estudo"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            01. Os sete pilares
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
            O que realmente determina a precisão da resposta
          </h2>
        </div>
        <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
          Selecione cada camada para entender por que ela importa hoje, o erro
          mais comum e como ajustar o pedido para cada tipo de modelo.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div
          className="lg:col-span-4 flex flex-col divide-y divide-[#E2E6EC] border-t border-b border-[#E2E6EC]"
          role="tablist"
          aria-label="Pilares de um prompt preciso"
        >
          {PILLARS.map((pillar) => {
            const isActive = pillar.id === activePillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(pillar.id)}
                className={`w-full text-left py-4 px-3 transition-colors cursor-pointer flex items-baseline gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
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
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap shrink-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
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
                Como aplicar conforme o tipo de modelo
              </h4>
              <div className="inline-flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg self-start">
                {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setModelType(type)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        modelType === type
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {MODEL_LABELS[type].name.replace('Modelo ', '').replace('de ', '').replace(' com Ferramentas', '')}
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
        </article>
      </div>
    </section>
  );
};
