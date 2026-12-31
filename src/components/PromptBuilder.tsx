import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  LayerKey,
  MODEL_LABELS,
  ModelType,
  PILLARS,
  PromptDraft,
  STARTER_TEMPLATES,
} from '../data/promptStudyData';
import {
  analyzePrompt,
  encodeDraftToHash,
  getAssembledSections,
  getModelAdvice,
} from '../utils/promptAnalyzer';
import {
  Check,
  CheckCircle2,
  AlertCircle,
  Circle,
  Copy,
  RotateCcw,
  BookmarkPlus,
  AlertTriangle,
  Share2,
  XCircle,
  Eye,
  EyeOff,
  Braces,
} from 'lucide-react';

interface PromptBuilderProps {
  draft: PromptDraft;
  onChange: (next: PromptDraft) => void;
  onReplaceWithUndo: (next: PromptDraft, message: string) => void;
  onModelChange: (next: ModelType) => void;
  onSaveToLibrary: (draft: PromptDraft) => void;
  onNotify: (message: string) => void;
  onRecordHistory?: (
    title: string,
    content: string,
    source: 'montador',
    draftSnapshot?: PromptDraft
  ) => void;
  focusField?: LayerKey | null;
  onClearFocus?: () => void;
  compact?: boolean;
}

const PREVIEW_LAYER_STYLES: Record<
  LayerKey | 'papel' | 'estilo_humano',
  { tag: string; bg: string; border: string }
> = {
  papel: {
    tag: 'text-[#334155] dark:text-[#CBD5E1]',
    bg: 'bg-[#F8FAFC] dark:bg-[#1E293B]/60',
    border: 'border-[#CFD8E6] dark:border-[#28364C]',
  },
  objetivo: {
    tag: 'text-[#1E40AF] dark:text-[#93C5FD]',
    bg: 'bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/25',
    border: 'border-[#BFDBFE]/80 dark:border-[#3B82F6]/40',
  },
  contexto: {
    tag: 'text-[#115E59] dark:text-[#5EEAD4]',
    bg: 'bg-[#F0FDFA]/60 dark:bg-[#134E4A]/25',
    border: 'border-[#99F6E4]/80 dark:border-[#14B8A6]/40',
  },
  restricoes: {
    tag: 'text-[#9F1239] dark:text-[#FDA4AF]',
    bg: 'bg-[#FFF1F2]/60 dark:bg-[#881337]/25',
    border: 'border-[#FECDD3]/80 dark:border-[#F43F5E]/40',
  },
  delimitadores: {
    tag: 'text-[#334155] dark:text-[#CBD5E1]',
    bg: 'bg-[#F1F5F9]/80 dark:bg-[#1E293B]/90',
    border: 'border-[#CBD5E1]/80 dark:border-[#475569]',
  },
  exemplos: {
    tag: 'text-[#854D0E] dark:text-[#FDE047]',
    bg: 'bg-[#FEFCE8]/70 dark:bg-[#713F12]/25',
    border: 'border-[#FDE047]/70 dark:border-[#EAB308]/40',
  },
  saida: {
    tag: 'text-[#3730A3] dark:text-[#A5B4FC]',
    bg: 'bg-[#EEF2FF]/70 dark:bg-[#312E81]/30',
    border: 'border-[#C7D2FE]/80 dark:border-[#6366F1]/40',
  },
  verificacao: {
    tag: 'text-[#065F46] dark:text-[#6EE7B7]',
    bg: 'bg-[#ECFDF5]/60 dark:bg-[#064E3B]/25',
    border: 'border-[#A7F3D0]/80 dark:border-[#10B981]/40',
  },
  estilo_humano: {
    tag: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    bg: 'bg-[#EFF6FF]/50 dark:bg-[#1E3A8A]/20',
    border: 'border-[#BFDBFE]/70 dark:border-[#3B82F6]/40',
  },
};

export const PromptBuilder: React.FC<PromptBuilderProps> = ({
  draft,
  onChange,
  onReplaceWithUndo,
  onModelChange,
  onSaveToLibrary,
  onNotify,
  onRecordHistory,
  focusField,
  onClearFocus,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editar' | 'previa'>('editar');
  const [openExample, setOpenExample] = useState<LayerKey | null>(null);
  const [highlightedField, setHighlightedField] = useState<LayerKey | null>(
    null
  );
  const [tagsText, setTagsText] = useState<string>(() =>
    (draft.tags ?? []).join(', ')
  );

  useEffect(() => {
    setTagsText((draft.tags ?? []).join(', '));
  }, [draft.id]);

  const objetivoRef = useRef<HTMLTextAreaElement | null>(null);
  const contextoRef = useRef<HTMLTextAreaElement | null>(null);
  const restricoesRef = useRef<HTMLTextAreaElement | null>(null);
  const entradaRef = useRef<HTMLTextAreaElement | null>(null);
  const exemplosRef = useRef<HTMLTextAreaElement | null>(null);
  const saidaRef = useRef<HTMLTextAreaElement | null>(null);
  const verificacaoRef = useRef<HTMLTextAreaElement | null>(null);

  const focusAndFlash = (field: LayerKey) => {
    setMobileTab('editar');
    setHighlightedField(field);
    const map: Record<LayerKey, React.RefObject<HTMLTextAreaElement | null>> = {
      objetivo: objetivoRef,
      contexto: contextoRef,
      restricoes: restricoesRef,
      delimitadores: entradaRef,
      exemplos: exemplosRef,
      saida: saidaRef,
      verificacao: verificacaoRef,
    };
    window.setTimeout(() => {
      const target = map[field]?.current;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
      }
    }, 120);
    window.setTimeout(() => {
      setHighlightedField((prev) => (prev === field ? null : prev));
    }, 2200);
  };

  useEffect(() => {
    if (!focusField) return;
    focusAndFlash(focusField);
    onClearFocus?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusField]);

  const analysis = useMemo(() => analyzePrompt(draft), [draft]);
  const previewSections = useMemo(() => getAssembledSections(draft), [draft]);

  const updateField = <K extends keyof PromptDraft>(
    key: K,
    value: PromptDraft[K]
  ) => {
    onChange({
      ...draft,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const hiddenSet = useMemo(
    () => new Set(draft.hiddenLayers ?? []),
    [draft.hiddenLayers]
  );

  const toggleLayerVisibility = (layer: LayerKey | 'papel') => {
    const current = new Set(draft.hiddenLayers ?? []);
    if (current.has(layer)) {
      current.delete(layer);
    } else {
      current.add(layer);
    }
    updateField('hiddenLayers', Array.from(current));
  };

  const updateVariableValue = (name: string, value: string) => {
    updateField('variables', {
      ...(draft.variables ?? {}),
      [name]: value,
    });
  };

  const handleCopy = async () => {
    if (!analysis.assembled) return;
    try {
      await navigator.clipboard.writeText(analysis.assembled);
      setCopied(true);
      onRecordHistory?.(
        draft.title || 'Prompt estruturado',
        analysis.assembled,
        'montador',
        draft
      );
      if (
        analysis.unresolvedVariables.length > 0 ||
        analysis.placeholders.length > 0
      ) {
        onNotify(
          'Copiado com aviso: há variáveis ou placeholders sem preencher.'
        );
      } else {
        onNotify('Prompt copiado e salvo no histórico recente.');
      }
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleShareLink = async () => {
    if (!analysis.assembled) return;
    try {
      const hash = encodeDraftToHash(draft);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      if (url.length > 7500) {
        onNotify('Prompt grande demais para link. Use “Baixar .md”.');
        return;
      }
      await navigator.clipboard.writeText(url);
      onNotify('Link compartilhável copiado.');
    } catch {
      onNotify('Não foi possível gerar o link.');
    }
  };

  const handleDownload = (ext: 'md' | 'txt') => {
    if (!analysis.assembled) return;
    const slug = (draft.title || 'prompt-estruturado')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    const mime =
      ext === 'md'
        ? 'text/markdown;charset=utf-8'
        : 'text/plain;charset=utf-8';
    const blob = new Blob([analysis.assembled], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'prompt'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onRecordHistory?.(
      draft.title || 'Prompt estruturado',
      analysis.assembled,
      'montador',
      draft
    );
    onNotify(`Arquivo .${ext} baixado.`);
  };

  const handleBuilderKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCopy();
    }
  };

  const handleReset = () => {
    setTagsText('');
    onReplaceWithUndo(
      {
        id: `draft-${Date.now()}`,
        title: 'Novo prompt',
        modelType: draft.modelType,
        formatStyle: draft.formatStyle,
        objetivo: '',
        contexto: '',
        papel: '',
        restricoes: '',
        entrada: '',
        exemplos: '',
        saida: '',
        verificacao: '',
        includeHumanizer: false,
        hiddenLayers: [],
        variables: {},
        tags: [],
        updatedAt: new Date().toISOString(),
      },
      'Campos limpos.'
    );
  };

  const handleLoadQuickTemplate = (index: number) => {
    const tpl = STARTER_TEMPLATES[index];
    if (!tpl) return;
    onReplaceWithUndo(
      {
        ...tpl,
        id: `draft-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      },
      `Modelo “${tpl.title}” carregado.`
    );
  };

  const fieldHighlightClass = (key: LayerKey) =>
    highlightedField === key
      ? 'ring-2 ring-[#1D4ED8] dark:ring-[#60A5FA] bg-white dark:bg-[#111827] border-[#1D4ED8] dark:border-[#60A5FA]'
      : 'bg-[#F8F9FB] dark:bg-[#0A0F1C] border-[#CFD8E6] dark:border-[#28364C] focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:bg-white dark:focus:bg-[#0A0F1C]';

  const renderLayerControls = (layer: LayerKey | 'papel') => {
    const isHidden = hiddenSet.has(layer);
    const pillar = layer === 'papel' ? null : PILLARS.find((p) => p.id === layer);
    const isOpen = layer !== 'papel' && openExample === layer;
    return (
      <div className="flex items-center gap-2.5 shrink-0">
        {pillar && (
          <button
            type="button"
            onClick={() => setOpenExample(isOpen ? null : (layer as LayerKey))}
            className="text-[11px] font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap"
          >
            {isOpen ? 'Ocultar exemplo' : 'Ver exemplo'}
          </button>
        )}
        <button
          type="button"
          onClick={() => toggleLayerVisibility(layer)}
          aria-pressed={isHidden}
          title={
            isHidden
              ? 'Reativar camada na saída sem perder o texto'
              : 'Ocultar camada da saída sem apagar o texto'
          }
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] rounded transition-colors cursor-pointer whitespace-nowrap ${
            isHidden
              ? 'bg-[#E8EEF5] dark:bg-[#162033] text-[#9F1239] dark:text-[#FDA4AF]'
              : 'text-[#526277] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033]'
          }`}
        >
          {isHidden ? (
            <EyeOff className="w-3 h-3" aria-hidden="true" />
          ) : (
            <Eye className="w-3 h-3" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {isHidden ? 'Oculta' : 'Ativa'}
          </span>
        </button>
      </div>
    );
  };

  const renderExampleBox = (layer: LayerKey) => {
    if (openExample !== layer) return null;
    const pillar = PILLARS.find((p) => p.id === layer);
    if (!pillar) return null;
    return (
      <div className="grid sm:grid-cols-2 gap-2.5 mt-2 p-3 rounded-lg bg-[#F4F7FA] dark:bg-[#0D1424] border border-[#CFD8E6] dark:border-[#28364C] text-xs">
        <div>
          <span className="inline-flex items-center gap-1 font-semibold text-[#9F1239] dark:text-[#FDA4AF] mb-1">
            <XCircle className="w-3 h-3" aria-hidden="true" />
            Vago
          </span>
          <p className="font-mono text-[11px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
            {pillar.badExample}
          </p>
        </div>
        <div>
          <span className="inline-flex items-center gap-1 font-semibold text-[#065F46] dark:text-[#6EE7B7] mb-1">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            Preciso
          </span>
          <p className="font-mono text-[11px] text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed whitespace-pre-wrap">
            {pillar.goodExample}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      id="montador"
      onKeyDown={handleBuilderKeyDown}
      className={
        compact
          ? 'max-w-[1200px] mx-auto px-4 sm:px-6 py-6'
          : 'max-w-[1200px] mx-auto px-6 py-20 border-t border-[#CFD8E6] dark:border-[#28364C] scroll-mt-20'
      }
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        {!compact ? (
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#526277] dark:text-[#94A3B8] mb-2 font-mono">
              04. Montador prático
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] text-balance">
              Monte e teste seu prompt antes de enviar
            </h2>
            <p className="text-xs text-[#526277] dark:text-[#94A3B8] mt-2">
              Rascunho salvo automaticamente · use <kbd className="font-mono">{`{{variavel}}`}</kbd> para modelos reutilizáveis e <kbd className="font-mono">Ctrl/Cmd + Enter</kbd> para copiar.
            </p>
          </div>
        ) : (
          <p className="text-xs text-[#526277] dark:text-[#94A3B8]">
            Use <kbd className="font-mono">{`{{variavel}}`}</kbd> para campos reutilizáveis · <kbd className="font-mono">Ctrl/Cmd + Enter</kbd> copia o prompt pronto.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(0)}
            className="px-3 py-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            Revisão de código
          </button>
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(4)}
            className="px-3 py-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            Humanizar texto
          </button>
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(2)}
            className="px-3 py-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] hover:border-[#94A3B8] dark:hover:border-[#475569] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            Extração JSON
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Limpar
          </button>
        </div>
      </div>

      <div className="lg:hidden flex items-center gap-1 p-1 bg-[#E8EEF5] dark:bg-[#162033] rounded-lg mb-6">
        <button
          type="button"
          onClick={() => setMobileTab('editar')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors min-h-[44px] cursor-pointer ${
            mobileTab === 'editar'
              ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
              : 'text-[#334155] dark:text-[#CBD5E1]'
          }`}
        >
          Editar campos
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('previa')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors min-h-[44px] cursor-pointer ${
            mobileTab === 'previa'
              ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
              : 'text-[#334155] dark:text-[#CBD5E1]'
          }`}
        >
          Prévia ({analysis.essentialMetCount}/{analysis.essentialTotalCount})
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div
          className={`lg:col-span-7 bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-6 md:p-7 space-y-5 ${
            mobileTab === 'editar' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="space-y-4 pb-5 border-b border-[#CFD8E6] dark:border-[#28364C]">
            <div className="grid sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-7">
                <label
                  htmlFor="prompt-title"
                  className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                >
                  Nome deste prompt
                </label>
                <input
                  id="prompt-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Ex.: Revisão de PR de pagamentos"
                  className="w-full px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0A0F1C] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white dark:focus:bg-[#0A0F1C] transition-colors min-h-[40px]"
                />
              </div>

              <div className="sm:col-span-5">
                <button
                  type="button"
                  onClick={() => onSaveToLibrary(draft)}
                  disabled={!analysis.assembled}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/50 rounded-lg transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap min-h-[40px]"
                >
                  <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Salvar na biblioteca
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="prompt-tags"
                className="block text-[11px] font-medium text-[#526277] dark:text-[#94A3B8] mb-1"
              >
                Tags pessoais (opcional, separadas por vírgula)
              </label>
              <input
                id="prompt-tags"
                type="text"
                value={tagsText}
                onChange={(e) => {
                  const val = e.target.value;
                  setTagsText(val);
                  const tags = val
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .slice(0, 6);
                  updateField('tags', tags);
                }}
                placeholder="Ex.: trabalho, revisão, cliente"
                className="w-full px-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0A0F1C] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">
                Estrutura de delimitadores
              </span>
              <div className="flex items-center gap-1 p-1 bg-[#E8EEF5] dark:bg-[#162033] rounded-lg">
                <button
                  type="button"
                  aria-pressed={draft.formatStyle === 'xml'}
                  onClick={() => updateField('formatStyle', 'xml')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                    draft.formatStyle === 'xml'
                      ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  Tags XML
                </button>
                <button
                  type="button"
                  aria-pressed={draft.formatStyle === 'markdown'}
                  onClick={() => updateField('formatStyle', 'markdown')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                    draft.formatStyle === 'markdown'
                      ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  Markdown limpo
                </button>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">
                Tipo de modelo (global)
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#E8EEF5] dark:bg-[#162033] rounded-lg">
                {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={draft.modelType === type}
                      onClick={() => onModelChange(type)}
                      className={`py-1.5 px-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                        draft.modelType === type
                          ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                          : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      {MODEL_LABELS[type].short}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#526277] dark:text-[#94A3B8] -mt-2">
            {MODEL_LABELS[draft.modelType].examples} —{' '}
            {getModelAdvice(draft.modelType)}
          </p>

          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#CFD8E6] dark:border-[#28364C] bg-[#F4F7FA] dark:bg-[#0D1424] hover:border-[#94A3B8] dark:hover:border-[#475569] transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.includeHumanizer)}
              onChange={(e) =>
                updateField('includeHumanizer', e.target.checked)
              }
              className="mt-0.5 w-4 h-4 accent-[#1D4ED8] cursor-pointer shrink-0"
            />
            <span className="text-xs leading-relaxed">
              <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] block">
                Anexar regras de humanização automaticamente
              </strong>
              <span className="text-[#334155] dark:text-[#CBD5E1]">
                Adiciona um bloco pedindo ritmo variado, ideia principal logo na
                primeira frase, voz ativa e corte de conectores robóticos.
              </span>
            </span>
          </label>

          <div className="space-y-5">
            <div className={hiddenSet.has('objetivo') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-objetivo"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  01. Objetivo observável
                </label>
                {renderLayerControls('objetivo')}
              </div>
              <textarea
                id="field-objetivo"
                ref={objetivoRef}
                rows={2}
                value={draft.objetivo}
                onChange={(e) => updateField('objetivo', e.target.value)}
                placeholder="O que precisa existir ao final (ex.: resumo executivo para decidir o orçamento de Q4)."
                className={`w-full px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('objetivo')}`}
              />
              {renderExampleBox('objetivo')}
            </div>

            <div className={hiddenSet.has('contexto') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-contexto"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  02. Contexto curado
                </label>
                {renderLayerControls('contexto')}
              </div>
              <textarea
                id="field-contexto"
                ref={contextoRef}
                rows={2}
                value={draft.contexto}
                onChange={(e) => updateField('contexto', e.target.value)}
                placeholder="Público, stack, histórico útil e restrições que a IA não adivinharia."
                className={`w-full px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('contexto')}`}
              />
              {renderExampleBox('contexto')}
            </div>

            <div className={hiddenSet.has('papel') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-papel"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Papel técnico (opcional)
                </label>
                {renderLayerControls('papel')}
              </div>
              <input
                id="field-papel"
                type="text"
                value={draft.papel}
                onChange={(e) => updateField('papel', e.target.value)}
                placeholder="Ex.: Revisor de segurança focado em aplicações web"
                className="w-full px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0A0F1C] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white dark:focus:bg-[#0A0F1C] transition-colors"
              />
            </div>

            <div className={hiddenSet.has('restricoes') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-restricoes"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  03. Restrições e anti-objetivos
                </label>
                {renderLayerControls('restricoes')}
              </div>
              <textarea
                id="field-restricoes"
                ref={restricoesRef}
                rows={2}
                value={draft.restricoes}
                onChange={(e) => updateField('restricoes', e.target.value)}
                placeholder="Limites numéricos e o que evitar (ex.: máx. 180 palavras; não altere a API)."
                className={`w-full px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('restricoes')}`}
              />
              {renderExampleBox('restricoes')}
            </div>

            <div className={hiddenSet.has('delimitadores') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-entrada"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  04. Dados de entrada
                </label>
                {renderLayerControls('delimitadores')}
              </div>
              <textarea
                id="field-entrada"
                ref={entradaRef}
                rows={3}
                value={draft.entrada}
                onChange={(e) => updateField('entrada', e.target.value)}
                placeholder="Cole o material bruto ou use {{variavel}} para reutilizar o modelo."
                className={`w-full px-3 py-2.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('delimitadores')}`}
              />
              {renderExampleBox('delimitadores')}
            </div>

            <div className={hiddenSet.has('exemplos') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-exemplos"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  05. Exemplos de calibração
                  {draft.modelType === 'raciocinio' && (
                    <span className="font-normal text-[#526277] dark:text-[#94A3B8] ml-1.5">
                      — opcional neste modelo
                    </span>
                  )}
                </label>
                {renderLayerControls('exemplos')}
              </div>
              <textarea
                id="field-exemplos"
                ref={exemplosRef}
                rows={2}
                value={draft.exemplos}
                onChange={(e) => updateField('exemplos', e.target.value)}
                placeholder="Ex.: Entrada: ... -> Saída esperada: ..."
                className={`w-full px-3 py-2.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('exemplos')}`}
              />
              {renderExampleBox('exemplos')}
            </div>

            <div className={hiddenSet.has('saida') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-saida"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  06. Contrato de saída
                </label>
                {renderLayerControls('saida')}
              </div>
              <textarea
                id="field-saida"
                ref={saidaRef}
                rows={2}
                value={draft.saida}
                onChange={(e) => updateField('saida', e.target.value)}
                placeholder="Tabela, JSON, seções exatas ou texto pronto sem introdução."
                className={`w-full px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('saida')}`}
              />
              {renderExampleBox('saida')}
            </div>

            <div className={hiddenSet.has('verificacao') ? 'opacity-55' : ''}>
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label
                  htmlFor="field-verificacao"
                  className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  07. Verificação e incerteza
                </label>
                {renderLayerControls('verificacao')}
              </div>
              <textarea
                id="field-verificacao"
                ref={verificacaoRef}
                rows={2}
                value={draft.verificacao}
                onChange={(e) => updateField('verificacao', e.target.value)}
                placeholder='Ex.: Se faltar dado, escreva "Não informado". Liste premissas ao final.'
                className={`w-full px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9] border rounded-lg focus:outline-none transition-colors resize-y ${fieldHighlightClass('verificacao')}`}
              />
              {renderExampleBox('verificacao')}
            </div>
          </div>
        </div>

        <div
          className={`lg:col-span-5 space-y-6 lg:sticky lg:top-20 ${
            mobileTab === 'previa' ? 'block' : 'hidden lg:block'
          }`}
        >
          {analysis.variables.length > 0 && (
            <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  <Braces className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  Variáveis detectadas
                </h3>
                <span className="font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] tabular-nums">
                  {analysis.variables.length - analysis.unresolvedVariables.length}/
                  {analysis.variables.length} preenchidas
                </span>
              </div>
              <div className="space-y-2.5">
                {analysis.variables.map((varName) => (
                  <div key={varName}>
                    <label
                      htmlFor={`var-${varName}`}
                      className="block font-mono text-[11px] font-medium text-[#334155] dark:text-[#CBD5E1] mb-1"
                    >
                      {`{{${varName}}}`}
                    </label>
                    <input
                      id={`var-${varName}`}
                      type="text"
                      value={draft.variables?.[varName] ?? ''}
                      onChange={(e) =>
                        updateVariableValue(varName, e.target.value)
                      }
                      placeholder={`Valor para ${varName}...`}
                      className="w-full px-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0A0F1C] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#CFD8E6] dark:border-[#28364C] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Prévia por camadas
                </h3>
                <p className="text-xs text-[#526277] dark:text-[#94A3B8] font-mono tabular-nums mt-0.5">
                  {analysis.estimatedWords} pal. · ~{analysis.estimatedTokens} tokens ·{' '}
                  {draft.formatStyle === 'xml' ? 'XML' : 'MD'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleShareLink}
                  disabled={!analysis.assembled}
                  title="Copiar link com este prompt"
                  className="p-2 text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  aria-label="Copiar link compartilhável"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('md')}
                  disabled={!analysis.assembled}
                  title="Baixar como .md"
                  className="px-2 py-1.5 text-[11px] font-mono font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  aria-label="Baixar prompt em Markdown"
                >
                  .md
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('txt')}
                  disabled={!analysis.assembled}
                  title="Baixar como .txt"
                  className="px-2 py-1.5 text-[11px] font-mono font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  aria-label="Baixar prompt em texto puro"
                >
                  .txt
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!analysis.assembled}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap min-h-[38px]"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>

            {(analysis.unresolvedVariables.length > 0 ||
              analysis.placeholders.length > 0) && (
              <div className="px-4 py-2.5 bg-[#FFFBEB] dark:bg-[#78350F]/30 border-b border-[#FDE68A] dark:border-[#F59E0B]/40 flex items-center gap-2 text-[11px] text-[#92400E] dark:text-[#FCD34D]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {analysis.unresolvedVariables.length > 0
                    ? `${analysis.unresolvedVariables.length} ${analysis.unresolvedVariables.length === 1 ? 'variável vazia' : 'variáveis vazias'} acima.`
                    : 'Há placeholders de rascunho no texto — substitua antes de enviar.'}
                </span>
              </div>
            )}

            <div className="p-4 bg-[#F4F7FA] dark:bg-[#0D1424] max-h-[360px] overflow-y-auto space-y-2.5">
              {previewSections.length > 0 ? (
                previewSections.map((sec) => {
                  const st = PREVIEW_LAYER_STYLES[sec.layer];
                  return (
                    <div
                      key={sec.tag}
                      className={`rounded-lg border p-3 ${st.bg} ${st.border}`}
                    >
                      <pre className="font-mono text-xs leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] whitespace-pre-wrap break-words">
                        {draft.formatStyle === 'xml' ? (
                          <>
                            <span className={`font-semibold ${st.tag}`}>
                              {`<${sec.tag}>`}
                            </span>
                            {'\n'}
                            {sec.content}
                            {'\n'}
                            <span className={`font-semibold ${st.tag}`}>
                              {`</${sec.tag}>`}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className={`font-semibold ${st.tag}`}>
                              {`## ${sec.heading}`}
                            </span>
                            {'\n'}
                            {sec.content}
                          </>
                        )}
                      </pre>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-[#526277] dark:text-[#94A3B8] py-8 text-center">
                  Preencha os campos ao lado ou carregue um modelo pronto para
                  ver o prompt montado.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-5">
            <div className="flex items-baseline justify-between gap-2 pb-3 mb-3 border-b border-[#CFD8E6] dark:border-[#28364C]">
              <h3 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Checklist estrutural
              </h3>
              <span className="font-mono text-xs font-semibold text-[#047857] dark:text-[#34D399] tabular-nums">
                {analysis.essentialMetCount}/{analysis.essentialTotalCount}{' '}
                essenciais
                {analysis.optionalTotalCount > 0 && (
                  <span className="text-[#526277] dark:text-[#94A3B8] font-normal">
                    {' '}
                    · {analysis.optionalTotalCount} opcional
                    {analysis.optionalCompletedCount > 0 ? ' (ok)' : ''}
                  </span>
                )}
              </span>
            </div>

            <ul className="space-y-1.5">
              {analysis.checks.map((check) => (
                <li key={check.id}>
                  <button
                    type="button"
                    onClick={() => focusAndFlash(check.id)}
                    className="w-full text-left flex items-start gap-2.5 text-xs leading-snug p-1.5 -mx-1.5 rounded-lg hover:bg-[#E8EEF5] dark:hover:bg-[#162033] transition-colors cursor-pointer"
                  >
                    {check.status === 'ok' ? (
                      <CheckCircle2
                        className="w-4 h-4 text-[#047857] dark:text-[#34D399] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : check.optional ? (
                      <Circle
                        className="w-4 h-4 text-[#CBD5E1] dark:text-[#475569] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : check.status === 'partial' ? (
                      <AlertCircle
                        className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-4 h-4 text-[#CBD5E1] dark:text-[#475569] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex-1">
                      <span
                        className={`font-medium ${
                          check.status === 'ok'
                            ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                            : 'text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {check.label}
                        {check.optional && (
                          <span className="font-normal text-[#526277] dark:text-[#94A3B8] ml-1">
                            (opcional)
                          </span>
                        )}
                      </span>
                      <span className="block text-[#526277] dark:text-[#94A3B8] mt-0.5">
                        {check.detail}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 self-center">
                      Ir
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {analysis.alerts.length > 0 && (
            <div className="bg-[#FFFBEB] dark:bg-[#78350F]/25 border border-[#FDE68A] dark:border-[#F59E0B]/40 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {analysis.alerts.length === 1
                    ? '1 ponto de atenção detectado'
                    : `${analysis.alerts.length} pontos de atenção detectados`}
                </span>
              </div>
              {analysis.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="text-xs leading-relaxed border-t border-[#FDE68A]/70 dark:border-[#F59E0B]/30 pt-2.5 first:border-t-0 first:pt-0"
                >
                  <p className="font-semibold text-[#78350F] dark:text-[#FEF3C7]">{alert.title}</p>
                  <p className="text-[#92400E]/90 dark:text-[#FDE68A] mt-0.5">{alert.fix}</p>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </section>
  );
};
