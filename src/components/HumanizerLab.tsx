import React, { useEffect, useMemo, useState } from 'react';
import { PromptDraft } from '../data/promptStudyData';
import {
  HUMANIZER_SAMPLES,
  ROBOTIC_PATTERNS,
  analyzeHumanTone,
  applyAllSafeReplacements,
  applyDirectReplacement,
} from '../utils/humanizerAnalyzer';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';

interface HumanizerLabProps {
  onSendToBuilder: (draft: Omit<PromptDraft, 'id' | 'updatedAt'>) => void;
  onNotify: (message: string) => void;
  onRecordHistory?: (
    title: string,
    content: string,
    source: 'humanizar'
  ) => void;
  compact?: boolean;
}

const PRINCIPLES = [
  {
    num: '01',
    title: 'Conte o contexto real',
    desc: 'Antes de pedir um texto, diga para quem ele vai, o objetivo e qual tom combina com você.',
  },
  {
    num: '02',
    title: 'Varie o ritmo das frases',
    desc: 'Texto robótico usa sempre o mesmo tamanho de frase. Alterne períodos curtos com explicações médias.',
  },
  {
    num: '03',
    title: 'Mostre sua própria voz',
    desc: 'Cole dois ou três trechos escritos por você e peça para seguir seu jeito natural de falar.',
  },
  {
    num: '04',
    title: 'Corte o enchimento',
    desc: 'Troque conectores previsíveis e jargões vagos por verbos diretos e exemplos concretos.',
  },
  {
    num: '05',
    title: 'Leia em voz alta e confira',
    desc: 'O ouvido pega o que o olho deixa passar. Cheque cada fato antes de publicar ou enviar.',
  },
];

function highlightRoboticInSentence(sentence: string): React.ReactNode[] {
  const combinedSource = ROBOTIC_PATTERNS.map((p) => p.pattern.source).join('|');
  const regex = new RegExp(`(${combinedSource})`, 'gi');
  const parts = sentence.split(regex);
  return parts.map((part, idx) => {
    if (!part) return null;
    const isHit = ROBOTIC_PATTERNS.some((p) =>
      new RegExp(`^(?:${p.pattern.source})$`, 'i').test(part)
    );
    if (isHit) {
      return (
        <mark
          key={idx}
          className="bg-[#FFE4E6] dark:bg-[#881337]/50 text-[#9F1239] dark:text-[#FDA4AF] underline decoration-[#BE123C] dark:decoration-[#FB7185] decoration-wavy underline-offset-2 rounded px-0.5"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const HumanizerLab: React.FC<HumanizerLabProps> = ({
  onSendToBuilder,
  onNotify,
  onRecordHistory,
  compact = false,
}) => {
  const [sampleId, setSampleId] = useState<string>(HUMANIZER_SAMPLES[0].id);
  const [text, setText] = useState<string>(HUMANIZER_SAMPLES[0].robotic);
  const [debouncedText, setDebouncedText] = useState<string>(
    HUMANIZER_SAMPLES[0].robotic
  );
  const [baselineText, setBaselineText] = useState<string>(
    HUMANIZER_SAMPLES[0].robotic
  );
  const [previewMode, setPreviewMode] = useState<'anotado' | 'comparar'>(
    'anotado'
  );
  const [copied, setCopied] = useState(false);
  const [hoveredSentenceIdx, setHoveredSentenceIdx] = useState<number | null>(
    null
  );
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const sample =
    HUMANIZER_SAMPLES.find((s) => s.id === sampleId) ?? HUMANIZER_SAMPLES[0];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedText(text);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [text]);

  const report = useMemo(
    () => analyzeHumanTone(debouncedText),
    [debouncedText]
  );
  const baselineReport = useMemo(
    () => analyzeHumanTone(baselineText),
    [baselineText]
  );
  const previewClean = useMemo(
    () => applyAllSafeReplacements(debouncedText),
    [debouncedText]
  );

  const maxBarWords = useMemo(
    () => Math.max(12, ...report.sentences.map((s) => s.words)),
    [report.sentences]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const loadDraftText = (nextText: string) => {
    setText(nextText);
    setDebouncedText(nextText);
    setBaselineText(nextText);
    setHoveredSentenceIdx(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleSelectSample = (id: string) => {
    const next =
      HUMANIZER_SAMPLES.find((s) => s.id === id) ?? HUMANIZER_SAMPLES[0];
    setSampleId(id);
    loadDraftText(next.robotic);
  };

  const handleApplyFix = (phrase: string) => {
    const updated = applyDirectReplacement(text, phrase);
    setText(updated);
    setDebouncedText(updated);
    onNotify(`Troca aplicada para “${phrase}”.`);
  };

  const handleApplyAllSafe = () => {
    const result = applyAllSafeReplacements(text);
    if (result.appliedCount === 0) {
      onNotify('Nenhuma troca automática segura pendente.');
      return;
    }
    setText(result.text);
    setDebouncedText(result.text);
    setPreviewMode('comparar');
    onNotify(
      `${result.appliedCount} ${result.appliedCount === 1 ? 'expressão ajustada' : 'expressões ajustadas'} automaticamente.`
    );
  };

  const handleCopyText = async () => {
    const content = text.trim();
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      onRecordHistory?.(`Texto humanizado (${sample.label})`, content, 'humanizar');
      onNotify('Texto copiado e registrado no histórico.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCopyText();
    }
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('Seu navegador não suporta leitura em voz alta.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = speechRate;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendToBuilder = () => {
    onSendToBuilder({
      title: `Humanizar: ${sample.label}`,
      modelType: 'padrao',
      formatStyle: 'xml',
      papel: 'Editor humano atento a clareza e ritmo natural',
      objetivo:
        'Reescreva o rascunho abaixo para soar como uma pessoa real escrevendo com calma e objetividade, sem cara de texto pronto de IA.',
      contexto:
        'Mantenha exatamente os fatos, datas e a intenção original. O leitor precisa entender o recado principal logo na primeira leitura.',
      restricoes:
        'Use frases de tamanhos variados (misture frases curtas com frases mais completas). Prefira voz ativa e palavras cotidianas. Corte enchimento, repetições e conectores previsíveis como “além disso”, “adicionalmente”, “em conclusão”, “vale ressaltar” e “nesse contexto”.',
      entrada: text.trim() || sample.robotic,
      exemplos:
        'Tom desejado: "Nossa reunião mudou para quinta às 10h. A ideia é liberar terça para trabalho focado. Se houver conflito, me avise ainda hoje."',
      saida:
        'Entregue apenas a versão final reescrita, em parágrafos curtos e prontos para envio. Sem explicações antes ou depois.',
      verificacao:
        'Preserve cada fato do texto original. Não invente dados, números, prazos ou promessas que não estejam no rascunho.',
    });
  };

  const hasChanged = text.trim() !== baselineText.trim();
  const scoreDelta = report.score - baselineReport.score;

  return (
    <section
      id="humanizar"
      className={
        compact
          ? 'max-w-[1200px] mx-auto px-4 sm:px-6 py-6'
          : 'max-w-[1200px] mx-auto px-6 py-20 border-t border-[#CFD8E6] dark:border-[#28364C] scroll-mt-20'
      }
    >
      {!compact && (
        <>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#526277] dark:text-[#94A3B8] mb-2 font-mono">
                03. Humanização de texto
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] text-balance">
                Como tirar o tom robótico e escrever com voz humana
              </h2>
            </div>
            <p className="text-sm text-[#334155] dark:text-[#CBD5E1] max-w-sm leading-relaxed">
              Texto bem estruturado ainda pode soar artificial. O segredo está no
              ritmo, na escolha de palavras e na sua revisão final.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pb-12 mb-12 border-b border-[#CFD8E6] dark:border-[#28364C]">
            {PRINCIPLES.map((item) => (
              <div key={item.num} className="space-y-1.5">
                <p className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums">
                  {item.num}
                </p>
                <h3 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-[#E8EEF5] dark:bg-[#162033] rounded-lg"
          role="tablist"
          aria-label="Exemplos de humanização"
        >
          {HUMANIZER_SAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === sample.id}
              onClick={() => handleSelectSample(item.id)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                item.id === sample.id
                  ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSendToBuilder}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/50 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            Gerar prompt humanizador
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {!compact && (
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#9F1239] dark:text-[#FDA4AF] mb-2">
                Soa robótico
              </p>
              <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                {sample.robotic}
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDraftText(sample.robotic)}
              className="text-xs font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] underline underline-offset-4 self-start cursor-pointer min-h-[40px]"
            >
              Testar este rascunho no analisador
            </button>
          </div>

          <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7] mb-2">
                Soa humano
              </p>
              <p className="text-sm text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                {sample.humanized}
              </p>
              <p className="text-xs text-[#526277] dark:text-[#94A3B8] mt-3 pt-3 border-t border-[#CFD8E6] dark:border-[#28364C] leading-relaxed">
                <strong className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  O que mudou:{' '}
                </strong>
                {sample.whyItWorks}
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDraftText(sample.humanized)}
              className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:text-[#1E40AF] dark:hover:text-[#93C5FD] underline underline-offset-4 self-start cursor-pointer min-h-[40px]"
            >
              Comparar ritmo no analisador
            </button>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#CFD8E6] dark:border-[#28364C] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Editor e analisador de ritmo
              </h3>
              <p className="text-xs text-[#526277] dark:text-[#94A3B8] mt-0.5">
                Atalho: <kbd className="font-mono text-[11px]">Ctrl/Cmd + Enter</kbd> para copiar o texto atual.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Velocidade da leitura em voz alta"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="px-2 py-1.5 text-xs font-mono text-[#334155] dark:text-[#CBD5E1] bg-[#E8EEF5] dark:bg-[#162033] rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer min-h-[38px]"
              >
                <option value={0.85}>0.85×</option>
                <option value={1.0}>1.0×</option>
                <option value={1.2}>1.2×</option>
              </select>
              <button
                type="button"
                onClick={handleToggleSpeech}
                disabled={!text.trim()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 min-h-[38px] ${
                  isSpeaking
                    ? 'bg-[#0F172A] text-white dark:bg-[#F1F5F9] dark:text-[#0F172A]'
                    : 'bg-[#E8EEF5] dark:bg-[#162033] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#DCE5F0] dark:hover:bg-[#1F2D45]'
                }`}
              >
                {isSpeaking ? (
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {isSpeaking ? 'Parar' : 'Ouvir'}
              </button>
              <button
                type="button"
                onClick={handleCopyText}
                disabled={!text.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap min-h-[38px]"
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

          <div className="p-5 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="humanizer-input"
                  className="text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  Seu texto
                </label>
                <div className="flex items-center gap-3">
                  {compact && (
                    <button
                      type="button"
                      onClick={() => loadDraftText(sample.humanized)}
                      className="text-xs text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      Carregar versão humana
                    </button>
                  )}
                  {hasChanged && (
                    <button
                      type="button"
                      onClick={() => loadDraftText(baselineText)}
                      className="inline-flex items-center gap-1 text-xs text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      Restaurar original
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="humanizer-input"
                rows={compact ? 6 : 5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Cole aqui qualquer e-mail, post ou texto gerado por IA..."
                className="w-full px-3.5 py-3 text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0A0F1C] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white dark:focus:bg-[#0A0F1C] transition-colors resize-y"
              />
            </div>

            {report.sentences.length > 0 && (
              <>
                <div className="bg-[#F4F7FA] dark:bg-[#0D1424] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-[#526277] dark:text-[#94A3B8]">
                      {previewMode === 'anotado'
                        ? 'Prévia anotada (frases e clichês marcados)'
                        : 'Comparação antes e depois'}
                    </p>
                    <div className="inline-flex items-center gap-1 p-0.5 bg-[#E8EEF5] dark:bg-[#162033] rounded-md">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('anotado')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer transition-colors ${
                          previewMode === 'anotado'
                            ? 'bg-white dark:bg-[#111A2B] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                            : 'text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        Anotado
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('comparar')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer transition-colors ${
                          previewMode === 'comparar'
                            ? 'bg-white dark:bg-[#111A2B] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                            : 'text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        Antes / Depois
                      </button>
                    </div>
                  </div>

                  {previewMode === 'anotado' ? (
                    <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                      {report.sentences.map((s, idx) => {
                        const isFocused = hoveredSentenceIdx === idx;
                        return (
                          <span
                            key={idx}
                            onMouseEnter={() => setHoveredSentenceIdx(idx)}
                            onMouseLeave={() => setHoveredSentenceIdx(null)}
                            className={`rounded px-0.5 transition-colors ${
                              isFocused
                                ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/50'
                                : ''
                            }`}
                          >
                            {highlightRoboticInSentence(s.text)}{' '}
                          </span>
                        );
                      })}
                    </p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                      <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg p-3">
                        <p className="font-mono text-[10px] font-semibold text-[#9F1239] dark:text-[#FDA4AF] mb-1.5">
                          Original ({baselineReport.score}/100)
                        </p>
                        <p className="text-[#334155] dark:text-[#CBD5E1]">
                          {baselineText}
                        </p>
                      </div>
                      <div className="bg-white dark:bg-[#111A2B] border border-[#A7F3D0] dark:border-[#10B981]/40 rounded-lg p-3">
                        <p className="font-mono text-[10px] font-semibold text-[#065F46] dark:text-[#6EE7B7] mb-1.5">
                          {hasChanged
                            ? `Versão atual (${report.score}/100)`
                            : previewClean.appliedCount > 0
                              ? `Prévia limpa (${previewClean.appliedCount} ajustes)`
                              : `Versão atual (${report.score}/100)`}
                        </p>
                        <p className="text-[#0F172A] dark:text-[#F1F5F9]">
                          {hasChanged ? text : previewClean.text}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#CFD8E6] dark:border-[#28364C]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Cadência por frase (passe o mouse para destacar)
                    </span>
                    <span className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums">
                      média {report.avgWords} · menor {report.minWords} · maior{' '}
                      {report.maxWords}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {report.sentences.slice(0, 10).map((s, idx) => {
                      const widthPct = Math.max(
                        8,
                        Math.round((s.words / maxBarWords) * 100)
                      );
                      const isLong = s.words >= 26;
                      const isFocused = hoveredSentenceIdx === idx;
                      return (
                        <div
                          key={idx}
                          onMouseEnter={() => setHoveredSentenceIdx(idx)}
                          onMouseLeave={() => setHoveredSentenceIdx(null)}
                          className={`flex items-center gap-3 rounded px-1 py-0.5 transition-colors cursor-default ${
                            isFocused
                              ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/30'
                              : ''
                          }`}
                        >
                          <span className="font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] w-7 shrink-0 tabular-nums">
                            F{idx + 1}
                          </span>
                          <div className="flex-1 h-2.5 bg-[#E8EEF5] dark:bg-[#162033] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isLong
                                  ? 'bg-[#B45309]'
                                  : 'bg-[#1D4ED8] dark:bg-[#2563EB]'
                              }`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-[#334155] dark:text-[#CBD5E1] w-14 text-right shrink-0 tabular-nums">
                            {s.words} pal.
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div
            className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-5"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                {report.rhythmStatus === 'natural' ? (
                  <CheckCircle2
                    className="w-4 h-4 text-[#047857] dark:text-[#34D399] shrink-0"
                    aria-hidden="true"
                  />
                ) : report.rhythmStatus === 'attention' ? (
                  <AlertCircle
                    className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 text-[#BE123C] dark:text-[#FB7185] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <h3 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {report.rhythmLabel}
                </h3>
              </div>

              {report.wordCount > 0 && (
                <div className="text-right">
                  <span className="font-mono text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                    {hasChanged && scoreDelta !== 0 ? (
                      <>
                        <span className="text-xs text-[#526277] dark:text-[#94A3B8] font-normal mr-1">
                          {baselineReport.score} →
                        </span>
                        {report.score}
                      </>
                    ) : (
                      report.score
                    )}
                    <span className="text-xs text-[#526277] dark:text-[#94A3B8] font-normal">
                      /100
                    </span>
                  </span>
                </div>
              )}
            </div>

            {report.wordCount > 0 && (
              <div className="mb-4">
                <div className="relative h-2.5 w-full rounded-full overflow-hidden flex bg-[#E8EEF5] dark:bg-[#162033]">
                  <div className="w-[50%] bg-[#FECDD3] dark:bg-[#9F1239]/70" />
                  <div className="w-[25%] bg-[#FDE68A] dark:bg-[#B45309]/70" />
                  <div className="w-[25%] bg-[#A7F3D0] dark:bg-[#047857]/70" />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#0F172A] dark:bg-[#F1F5F9] transition-all"
                    style={{ left: `calc(${report.score}% - 2px)` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#526277] dark:text-[#94A3B8] mt-1 font-mono tabular-nums">
                  <span>0–49 robótico</span>
                  <span>50–74 ajuste fino</span>
                  <span>75–100 natural</span>
                </div>
                <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-2 leading-relaxed">
                  {report.nextTierHint}
                </p>
              </div>
            )}

            <div className="grid grid-cols-4 gap-2 py-3 border-t border-b border-[#CFD8E6] dark:border-[#28364C] mb-4 text-center">
              <div>
                <p className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                  {report.wordCount}
                </p>
                <p className="text-[11px] text-[#526277] dark:text-[#94A3B8]">
                  Palavras
                </p>
              </div>
              <div title="Estimativa aproximada (~4 caracteres por token).">
                <p className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                  ~{report.estimatedTokens}
                </p>
                <p className="text-[11px] text-[#526277] dark:text-[#94A3B8]">
                  Tokens
                </p>
              </div>
              <div title="Diferença entre a maior e a menor frase. Variação maior costuma soar mais humana.">
                <p className="font-mono text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                  {report.variationSpread}
                </p>
                <p className="text-[11px] text-[#526277] dark:text-[#94A3B8]">
                  Variação
                </p>
              </div>
              <div title={`${report.totalHits} ocorrências em ${report.uniqueHits} expressões distintas.`}>
                <p
                  className={`font-mono text-base font-semibold tabular-nums ${
                    report.totalHits > 0
                      ? 'text-[#B45309] dark:text-[#FBBF24]'
                      : 'text-[#047857] dark:text-[#34D399]'
                  }`}
                >
                  {report.totalHits}
                </p>
                <p className="text-[11px] text-[#526277] dark:text-[#94A3B8]">
                  {report.uniqueHits !== report.totalHits
                    ? `Clichês (${report.uniqueHits})`
                    : 'Clichês'}
                </p>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {report.advice.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h4 className="font-sans text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Expressões marcadas
                {report.uniqueHits > 0 && (
                  <span className="ml-1.5 font-mono text-xs font-normal text-[#526277] dark:text-[#94A3B8] tabular-nums">
                    ({report.uniqueHits} {report.uniqueHits === 1 ? 'tipo' : 'tipos'})
                  </span>
                )}
              </h4>
              {report.safeFixCount > 0 && (
                <button
                  type="button"
                  onClick={handleApplyAllSafe}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  Limpar {report.safeFixCount} seguras
                </button>
              )}
            </div>
            {report.hits.length === 0 ? (
              <p className="text-xs text-[#526277] dark:text-[#94A3B8] leading-relaxed">
                Nenhum conector previsível ou jargão vazio detectado neste
                texto.
              </p>
            ) : (
              <ul className="divide-y divide-[#CFD8E6] dark:divide-[#28364C]">
                {report.hits.map((hit) => (
                  <li key={hit.phrase} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#9F1239] dark:text-[#FDA4AF]">
                        “{hit.phrase}”
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-[11px] text-[#526277] dark:text-[#94A3B8] tabular-nums">
                          {hit.count}×
                        </span>
                        {hit.directReplacement !== undefined && (
                          <button
                            type="button"
                            onClick={() => handleApplyFix(hit.phrase)}
                            className="px-2 py-1 text-[11px] font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/50 rounded transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {hit.directReplacement === ''
                              ? 'Remover'
                              : `Trocar por “${hit.directReplacement.trim()}”`}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                      {hit.suggestion}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
