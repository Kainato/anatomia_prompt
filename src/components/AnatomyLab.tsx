import React, { useState } from 'react';
import {
  ANATOMY_SCENARIOS,
  AnatomyScenario,
  LAYER_META,
  LayerKey,
  MODEL_LABELS,
  ModelType,
  PromptDraft,
} from '../data/promptStudyData';
import { Copy, Check, ArrowUpRight, AlertTriangle } from 'lucide-react';

interface AnatomyLabProps {
  scenarioId: string;
  onSelectScenario: (id: string, updateHash?: boolean) => void;
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
  onLoadDraft: (draft: Omit<PromptDraft, 'id' | 'updatedAt'>) => void;
  onNotify: (message: string) => void;
}

export const AnatomyLab: React.FC<AnatomyLabProps> = ({
  scenarioId,
  onSelectScenario,
  modelType,
  onModelChange,
  onLoadDraft,
  onNotify,
}) => {
  const [activeLayer, setActiveLayer] = useState<LayerKey | 'todas'>('todas');
  const [mobileView, setMobileView] = useState<'vago' | 'estruturado'>(
    'estruturado'
  );
  const [copied, setCopied] = useState(false);

  const scenario: AnatomyScenario =
    ANATOMY_SCENARIOS.find((s) => s.id === scenarioId) ?? ANATOMY_SCENARIOS[0];

  const availableLayers = Array.from(
    new Set(scenario.blocks.map((b) => b.layer))
  );

  const isFiltered = activeLayer !== 'todas';
  const textToCopy = isFiltered
    ? scenario.blocks
        .filter((b) => b.layer === activeLayer)
        .map((b) => b.text)
        .join('\n\n')
    : scenario.blocks.map((b) => b.text).join('\n\n');

  const handleScenarioChange = (id: string) => {
    onSelectScenario(id, true);
    setActiveLayer('todas');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onNotify(
        isFiltered
          ? `Camada “${LAYER_META[activeLayer].shortName}” copiada.`
          : 'Prompt estruturado completo copiado.'
      );
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleOpenInBuilder = () => {
    const getLayer = (key: LayerKey) =>
      scenario.blocks
        .filter((b) => b.layer === key)
        .map((b) => b.text)
        .join('\n\n');

    onLoadDraft({
      title: scenario.title,
      modelType,
      formatStyle: 'xml',
      objetivo: getLayer('objetivo'),
      contexto: getLayer('contexto'),
      papel: '',
      restricoes: getLayer('restricoes'),
      entrada: getLayer('delimitadores'),
      exemplos: getLayer('exemplos'),
      saida: getLayer('saida'),
      verificacao: getLayer('verificacao'),
    });
  };

  const activeNoteBlock =
    activeLayer === 'todas'
      ? null
      : scenario.blocks.find((b) => b.layer === activeLayer) ?? null;

  return (
    <section
      id="anatomia"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC] scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            02. Laboratório de anatomia
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
            Veja o mesmo pedido antes e depois da estrutura
          </h2>
        </div>
        <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
          Toque ou passe o mouse em qualquer falha prevista para destacar a
          camada que a resolve.
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-1 p-1 bg-[#EAECEF]/80 rounded-lg mb-6 w-fit max-w-full overflow-x-auto"
        role="tablist"
        aria-label="Exemplos por área"
      >
        {ANATOMY_SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === scenario.id}
            onClick={() => handleScenarioChange(item.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] ${
              item.id === scenario.id
                ? 'bg-white text-[#0F172A] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {item.domain}
          </button>
        ))}
      </div>

      <div className="lg:hidden flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg mb-5">
        <button
          type="button"
          onClick={() => setMobileView('vago')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors min-h-[44px] cursor-pointer ${
            mobileView === 'vago'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-[#475569]'
          }`}
        >
          Pedido vago
        </button>
        <button
          type="button"
          onClick={() => setMobileView('estruturado')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors min-h-[44px] cursor-pointer ${
            mobileView === 'estruturado'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-[#475569]'
          }`}
        >
          Estruturado
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div
          className={`lg:col-span-4 flex flex-col gap-6 ${
            mobileView === 'vago' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col gap-4">
            <div>
              <p className="text-xs text-[#64748B] mb-1">
                {scenario.domain} · {scenario.goalSummary}
              </p>
              <h3 className="text-xl font-semibold text-[#0F172A] leading-snug">
                {scenario.title}
              </h3>
            </div>

            <div className="bg-[#FFF1F2]/70 border border-[#FECDD3] rounded-lg p-4">
              <p className="text-xs font-semibold text-[#9F1239] mb-2">
                Como a maioria pede (prompt vago)
              </p>
              <p className="font-mono text-xs leading-relaxed text-[#475569]">
                “{scenario.vaguePrompt}”
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309] mb-2">
                <AlertTriangle
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Falha provável</span>
              </div>
              <p className="text-sm text-[#475569] leading-relaxed mb-3">
                {scenario.predictedFailure}
              </p>
              <ul className="space-y-2 text-xs">
                {scenario.failureReasons.map((reason, idx) => {
                  const isActive = activeLayer === reason.fixesLayer;
                  const targetMeta = LAYER_META[reason.fixesLayer];
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveLayer(reason.fixesLayer)}
                        onFocus={() => setActiveLayer(reason.fixesLayer)}
                        onClick={() => {
                          setActiveLayer(reason.fixesLayer);
                          setMobileView('estruturado');
                        }}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? `${targetMeta.highlightBg} ${targetMeta.highlightBorder} ${targetMeta.highlightText}`
                            : 'border-[#E2E6EC] bg-[#FAFBFC] text-[#475569] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <span className="block leading-snug">{reason.text}</span>
                        <span className="block mt-1 text-[11px] font-medium">
                          Corrige em: {targetMeta.shortName} →
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col gap-3">
            <h4 className="font-sans text-sm font-semibold text-[#0F172A]">
              Ajuste fino ({MODEL_LABELS[modelType].short})
            </h4>
            <div className="flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg">
              {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={modelType === type}
                    onClick={() => onModelChange(type)}
                    className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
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
            <p className="text-sm text-[#475569] leading-relaxed">
              <span className="font-medium text-[#0F172A]">
                {MODEL_LABELS[modelType].subtitle}:{' '}
              </span>
              {scenario.modelAdaptations[modelType]}
            </p>
          </div>
        </div>

        <div
          className={`lg:col-span-8 bg-white border border-[#E2E6EC] rounded-xl flex-col overflow-hidden ${
            mobileView === 'estruturado' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="px-6 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveLayer('todas')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                  activeLayer === 'todas'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F1F4F8] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Todas as camadas
              </button>
              {availableLayers.map((layer) => {
                const isSelected = activeLayer === layer;
                return (
                  <button
                    key={layer}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveLayer(layer)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 border min-h-[36px] ${
                      isSelected
                        ? `${LAYER_META[layer].highlightBg} ${LAYER_META[layer].highlightBorder} ${LAYER_META[layer].highlightText}`
                        : 'border-transparent bg-[#F1F4F8] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {LAYER_META[layer].shortName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#F1F4F8] hover:bg-[#E2E6EC] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {copied ? (
                  <Check
                    className="w-3.5 h-3.5 text-[#047857]"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copied
                  ? 'Copiado'
                  : isFiltered
                    ? 'Copiar camada'
                    : 'Copiar prompt'}
              </button>
              <button
                type="button"
                onClick={handleOpenInBuilder}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px]"
              >
                Editar no montador
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-6 flex-1 space-y-3 bg-[#FAFBFC]">
            {scenario.blocks.map((block, index) => {
              const meta = LAYER_META[block.layer];
              const isHighlighted =
                activeLayer === 'todas' || activeLayer === block.layer;
              const isFocused = activeLayer === block.layer;
              return (
                <button
                  key={`${block.layer}-${index}`}
                  type="button"
                  onClick={() =>
                    setActiveLayer(
                      activeLayer === block.layer ? 'todas' : block.layer
                    )
                  }
                  className={`w-full text-left rounded-lg border p-4 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    isFocused
                      ? `${meta.highlightBg} ${meta.highlightBorder}`
                      : isHighlighted
                        ? 'bg-white border-[#E2E6EC] hover:border-[#CBD5E1]'
                        : 'bg-white/60 border-[#E2E6EC]/60 opacity-40 hover:opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-xs font-semibold ${
                        isFocused ? meta.highlightText : 'text-[#475569]'
                      }`}
                    >
                      {block.label}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {block.note}
                    </span>
                  </div>
                  <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-[#0F172A] whitespace-pre-wrap break-words">
                    {block.text}
                  </pre>
                </button>
              );
            })}
          </div>

          {activeNoteBlock && (
            <div className="px-6 py-4 border-t border-[#E2E6EC] bg-white text-sm text-[#475569]">
              <strong className="text-[#0F172A] font-semibold">
                Por que “{activeNoteBlock.label}” muda o resultado:{' '}
              </strong>
              {activeNoteBlock.note}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
