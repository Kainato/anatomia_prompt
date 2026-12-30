import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  LayerKey,
  MODEL_LABELS,
  ModelType,
  PromptDraft,
  STARTER_TEMPLATES,
} from '../data/promptStudyData';
import { analyzePrompt, getModelAdvice } from '../utils/promptAnalyzer';
import {
  Check,
  CheckCircle2,
  AlertCircle,
  Circle,
  Copy,
  Download,
  RotateCcw,
  BookmarkPlus,
  AlertTriangle,
} from 'lucide-react';

interface PromptBuilderProps {
  draft: PromptDraft;
  onChange: (next: PromptDraft) => void;
  onSaveToLibrary: (draft: PromptDraft) => void;
  onNotify: (message: string) => void;
  focusField?: LayerKey | null;
  onClearFocus?: () => void;
}

export const PromptBuilder: React.FC<PromptBuilderProps> = ({
  draft,
  onChange,
  onSaveToLibrary,
  onNotify,
  focusField,
  onClearFocus,
}) => {
  const [copied, setCopied] = useState(false);

  const objetivoRef = useRef<HTMLTextAreaElement | null>(null);
  const contextoRef = useRef<HTMLTextAreaElement | null>(null);
  const restricoesRef = useRef<HTMLTextAreaElement | null>(null);
  const entradaRef = useRef<HTMLTextAreaElement | null>(null);
  const exemplosRef = useRef<HTMLTextAreaElement | null>(null);
  const saidaRef = useRef<HTMLTextAreaElement | null>(null);
  const verificacaoRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!focusField) return;
    const map: Record<LayerKey, React.RefObject<HTMLTextAreaElement | null>> = {
      objetivo: objetivoRef,
      contexto: contextoRef,
      restricoes: restricoesRef,
      delimitadores: entradaRef,
      exemplos: exemplosRef,
      saida: saidaRef,
      verificacao: verificacaoRef,
    };
    const target = map[focusField]?.current;
    if (target) {
      window.setTimeout(() => {
        target.focus({ preventScroll: true });
      }, 300);
    }
    onClearFocus?.();
  }, [focusField, onClearFocus]);

  const analysis = useMemo(() => analyzePrompt(draft), [draft]);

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

  const handleCopy = async () => {
    if (!analysis.assembled) return;
    try {
      await navigator.clipboard.writeText(analysis.assembled);
      setCopied(true);
      onNotify('Prompt estruturado copiado.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleDownload = () => {
    if (!analysis.assembled) return;
    const slug = (draft.title || 'prompt-estruturado')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([analysis.assembled], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'prompt'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Arquivo Markdown baixado.');
  };

  const handleReset = () => {
    onChange({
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
      updatedAt: new Date().toISOString(),
    });
    onNotify('Campos limpos.');
  };

  const handleLoadQuickTemplate = (index: number) => {
    const tpl = STARTER_TEMPLATES[index];
    if (!tpl) return;
    onChange({
      ...tpl,
      id: `draft-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    });
    onNotify(`Modelo “${tpl.title}” carregado.`);
  };

  return (
    <section
      id="montador"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            04. Montador prático
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
            Monte e teste seu prompt antes de enviar
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(0)}
            className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:border-[#CBD5E1] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Revisão de código
          </button>
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(4)}
            className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:border-[#CBD5E1] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Humanizar texto
          </button>
          <button
            type="button"
            onClick={() => handleLoadQuickTemplate(2)}
            className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:border-[#CBD5E1] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Extração JSON
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Limpar
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 md:p-7 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4 pb-5 border-b border-[#E2E6EC]">
            <div>
              <label
                htmlFor="prompt-title"
                className="block text-xs font-semibold text-[#475569] mb-1.5"
              >
                Nome deste prompt
              </label>
              <input
                id="prompt-title"
                type="text"
                value={draft.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Ex.: Revisão de PR de pagamentos"
                className="w-full px-3 py-2 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#475569] mb-1.5">
                Estrutura de delimitadores
              </span>
              <div className="flex items-center gap-1 p-1 bg-[#F1F4F8] rounded-lg">
                <button
                  type="button"
                  onClick={() => updateField('formatStyle', 'xml')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    draft.formatStyle === 'xml'
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Tags XML
                </button>
                <button
                  type="button"
                  onClick={() => updateField('formatStyle', 'markdown')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    draft.formatStyle === 'markdown'
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Markdown limpo
                </button>
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#475569] mb-1.5">
              Para qual tipo de modelo você está escrevendo?
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F4F8] rounded-lg">
              {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField('modelType', type)}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      draft.modelType === type
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {type === 'padrao'
                      ? 'Padrão'
                      : type === 'raciocinio'
                        ? 'Raciocínio'
                        : 'Agente'}
                  </button>
                )
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-2">
              {MODEL_LABELS[draft.modelType].examples} —{' '}
              {getModelAdvice(draft.modelType)}
            </p>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E6EC] bg-[#FAFBFC] hover:border-[#CBD5E1] transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.includeHumanizer)}
              onChange={(e) =>
                updateField('includeHumanizer', e.target.checked)
              }
              className="mt-0.5 w-4 h-4 accent-[#1D4ED8] cursor-pointer shrink-0"
            />
            <span className="text-xs leading-relaxed">
              <strong className="font-semibold text-[#0F172A] block">
                Anexar regras de humanização automaticamente
              </strong>
              <span className="text-[#475569]">
                Adiciona um bloco pedindo ritmo variado, ideia principal logo na
                primeira frase, voz ativa e corte de conectores robóticos.
              </span>
            </span>
          </label>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="field-objetivo"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>01. Objetivo observável</span>
                <span className="font-normal text-[#64748B]">
                  O que precisa existir ao final
                </span>
              </label>
              <textarea
                id="field-objetivo"
                ref={objetivoRef}
                rows={2}
                value={draft.objetivo}
                onChange={(e) => updateField('objetivo', e.target.value)}
                placeholder="Ex.: Reescreva o resumo executivo para que a diretoria decida se aprova o orçamento de Q4 em menos de 2 minutos."
                className="w-full px-3 py-2.5 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-contexto"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>02. Contexto curado</span>
                <span className="font-normal text-[#64748B]">
                  Público, stack, histórico útil
                </span>
              </label>
              <textarea
                id="field-contexto"
                ref={contextoRef}
                rows={2}
                value={draft.contexto}
                onChange={(e) => updateField('contexto', e.target.value)}
                placeholder="Ex.: Público: diretores financeiros sem perfil técnico. Restrição real: o teto aprovado é R$ 180 mil."
                className="w-full px-3 py-2.5 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-papel"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>Papel técnico (opcional)</span>
                <span className="font-normal text-[#64748B]">
                  Curto e funcional, sem elogios
                </span>
              </label>
              <input
                id="field-papel"
                type="text"
                value={draft.papel}
                onChange={(e) => updateField('papel', e.target.value)}
                placeholder="Ex.: Revisor de segurança focado em aplicações web"
                className="w-full px-3 py-2 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="field-restricoes"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>03. Restrições e anti-objetivos</span>
                <span className="font-normal text-[#64748B]">
                  Limites numéricos e o que evitar
                </span>
              </label>
              <textarea
                id="field-restricoes"
                ref={restricoesRef}
                rows={2}
                value={draft.restricoes}
                onChange={(e) => updateField('restricoes', e.target.value)}
                placeholder="Ex.: Máximo de 180 palavras. Não use jargão promocional. Não altere funções fora do arquivo indicado."
                className="w-full px-3 py-2.5 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-entrada"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>04. Dados de entrada</span>
                <span className="font-normal text-[#64748B]">
                  Texto, código, CSV ou caminho de arquivo
                </span>
              </label>
              <textarea
                id="field-entrada"
                ref={entradaRef}
                rows={3}
                value={draft.entrada}
                onChange={(e) => updateField('entrada', e.target.value)}
                placeholder="Cole aqui o material que a IA deve ler ou transformar. Será isolado automaticamente das instruções."
                className="w-full px-3 py-2.5 font-mono text-xs text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-exemplos"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>05. Exemplos de calibração (Few-Shot)</span>
                <span className="font-normal text-[#64748B]">
                  1 ou 2 pares entrada/saída
                </span>
              </label>
              <textarea
                id="field-exemplos"
                ref={exemplosRef}
                rows={2}
                value={draft.exemplos}
                onChange={(e) => updateField('exemplos', e.target.value)}
                placeholder="Ex.: Entrada: ... -> Saída esperada: ..."
                className="w-full px-3 py-2.5 font-mono text-xs text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-saida"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>06. Contrato de saída</span>
                <span className="font-normal text-[#64748B]">
                  Tabela, JSON, seções exatas
                </span>
              </label>
              <textarea
                id="field-saida"
                ref={saidaRef}
                rows={2}
                value={draft.saida}
                onChange={(e) => updateField('saida', e.target.value)}
                placeholder="Ex.: Responda apenas com uma tabela Markdown contendo: Item | Risco | Ação recomendada."
                className="w-full px-3 py-2.5 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="field-verificacao"
                className="flex items-baseline justify-between gap-2 text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                <span>07. Verificação e incerteza</span>
                <span className="font-normal text-[#64748B]">
                  Como agir quando faltar dado
                </span>
              </label>
              <textarea
                id="field-verificacao"
                ref={verificacaoRef}
                rows={2}
                value={draft.verificacao}
                onChange={(e) => updateField('verificacao', e.target.value)}
                placeholder='Ex.: Se algum número não constar no texto, escreva "Não informado". Liste premissas assumidas ao final.'
                className="w-full px-3 py-2.5 text-sm text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          <div className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#0F172A]">
                  Prompt montado
                </h3>
                <p className="text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
                  {analysis.estimatedWords} palavras ·{' '}
                  {draft.formatStyle === 'xml' ? 'XML' : 'Markdown'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSaveToLibrary(draft)}
                  disabled={!analysis.assembled}
                  title="Salvar na biblioteca local"
                  className="p-2 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F4F8] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  aria-label="Salvar prompt na biblioteca"
                >
                  <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!analysis.assembled}
                  title="Baixar como arquivo .md"
                  className="p-2 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F4F8] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
                  aria-label="Baixar prompt em Markdown"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!analysis.assembled}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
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

            <div className="p-5 bg-[#FAFBFC] max-h-[340px] overflow-y-auto">
              {analysis.assembled ? (
                <pre className="font-mono text-xs leading-relaxed text-[#0F172A] whitespace-pre-wrap break-words">
                  {analysis.assembled}
                </pre>
              ) : (
                <p className="text-sm text-[#64748B] py-8 text-center">
                  Preencha os campos ao lado ou carregue um modelo pronto para
                  visualizar o prompt estruturado.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E2E6EC] rounded-xl p-5">
            <div className="flex items-baseline justify-between gap-2 pb-3 mb-3 border-b border-[#E2E6EC]">
              <h3 className="font-sans text-sm font-semibold text-[#0F172A]">
                Checklist estrutural
              </h3>
              <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                {analysis.metCount} / {analysis.totalCount} completos
              </span>
            </div>

            <ul className="space-y-2.5">
              {analysis.checks.map((check) => (
                <li
                  key={check.id}
                  className="flex items-start gap-2.5 text-xs leading-snug"
                >
                  {check.status === 'ok' ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : check.status === 'partial' ? (
                    <AlertCircle
                      className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-4 h-4 text-[#CBD5E1] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <span
                      className={`font-medium ${
                        check.status === 'ok'
                          ? 'text-[#0F172A]'
                          : 'text-[#475569]'
                      }`}
                    >
                      {check.label}
                    </span>
                    <p className="text-[#64748B] mt-0.5">{check.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {analysis.alerts.length > 0 && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E]">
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
                  className="text-xs leading-relaxed border-t border-[#FDE68A]/70 pt-2.5 first:border-t-0 first:pt-0"
                >
                  <p className="font-semibold text-[#78350F]">{alert.title}</p>
                  <p className="text-[#92400E]/90 mt-0.5">{alert.fix}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
