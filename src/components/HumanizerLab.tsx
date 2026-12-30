import React, { useEffect, useMemo, useState } from 'react';
import {
  HUMANIZER_SAMPLES,
  analyzeHumanTone,
} from '../utils/humanizerAnalyzer';
import { PromptDraft } from '../data/promptStudyData';
import {
  Volume2,
  Square,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';

interface HumanizerLabProps {
  onSendToBuilder: (draft: Omit<PromptDraft, 'id' | 'updatedAt'>) => void;
  onNotify: (message: string) => void;
}

const PRINCIPLES = [
  {
    num: '01',
    title: 'Varie o tamanho das frases',
    desc: 'Texto de IA costuma ter frases quase iguais. Misture uma frase curta e seca com outra mais explicativa.',
  },
  {
    num: '02',
    title: 'Comece pelo que importa',
    desc: 'Gente real entrega a novidade logo de cara. Pare de enterrar a conclusão depois de dois parágrafos de rodeio.',
  },
  {
    num: '03',
    title: 'Corte conectores previsíveis',
    desc: '“Além disso”, “adicionalmente”, “em conclusão” e “nesse contexto” denunciam escrita automática na primeira leitura.',
  },
  {
    num: '04',
    title: 'Prefira voz ativa e palavras simples',
    desc: 'Troque “alavancar a jornada” por “facilitar o uso”. Se você não falaria essa frase em voz alta, reescreva.',
  },
  {
    num: '05',
    title: 'Ouça o texto e revise os fatos',
    desc: 'Ler em voz alta expõe pausas artificiais. E o olhar humano continua essencial para confirmar fatos e intenção.',
  },
];

export const HumanizerLab: React.FC<HumanizerLabProps> = ({
  onSendToBuilder,
  onNotify,
}) => {
  const [sampleId, setSampleId] = useState<string>(HUMANIZER_SAMPLES[0].id);
  const [text, setText] = useState<string>(HUMANIZER_SAMPLES[0].robotic);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const sample =
    HUMANIZER_SAMPLES.find((s) => s.id === sampleId) ?? HUMANIZER_SAMPLES[0];

  const report = useMemo(() => analyzeHumanTone(text), [text]);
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

  const handleSelectSample = (id: string) => {
    const next =
      HUMANIZER_SAMPLES.find((s) => s.id === id) ?? HUMANIZER_SAMPLES[0];
    setSampleId(id);
    setText(next.robotic);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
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
    utterance.rate = 1.02;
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

  return (
    <section
      id="humanizar"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            03. Humanização de texto
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
            Como tirar o tom robótico e escrever com voz humana
          </h2>
        </div>
        <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
          Texto bem estruturado ainda pode soar artificial. O segredo está no
          ritmo, na escolha de palavras e na sua revisão final.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pb-12 mb-12 border-b border-[#E2E6EC]">
        {PRINCIPLES.map((item) => (
          <div key={item.num} className="space-y-1.5">
            <p className="font-mono text-xs text-[#1D4ED8] tabular-nums">
              {item.num}
            </p>
            <h3 className="font-sans text-sm font-semibold text-[#0F172A] leading-snug">
              {item.title}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAECEF]/80 rounded-lg">
          {HUMANIZER_SAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSample(item.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                item.id === sample.id
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSendToBuilder}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
        >
          Gerar prompt humanizador
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#9F1239] mb-2">
              Soa robótico
            </p>
            <p className="text-sm text-[#475569] leading-relaxed">
              {sample.robotic}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setText(sample.robotic)}
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A] underline underline-offset-4 self-start cursor-pointer"
          >
            Testar este rascunho no analisador
          </button>
        </div>

        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#065F46] mb-2">
              Soa humano
            </p>
            <p className="text-sm text-[#0F172A] leading-relaxed">
              {sample.humanized}
            </p>
            <p className="text-xs text-[#64748B] mt-3 pt-3 border-t border-[#E2E6EC] leading-relaxed">
              <strong className="font-medium text-[#0F172A]">
                O que mudou:{' '}
              </strong>
              {sample.whyItWorks}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setText(sample.humanized)}
            className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-4 self-start cursor-pointer"
          >
            Comparar ritmo no analisador
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#0F172A]">
                Analisador de ritmo e vícios de IA
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Cole um rascunho seu ou edite o exemplo para testar na hora.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleSpeech}
              disabled={!text.trim()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                isSpeaking
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-[#F1F4F8] text-[#0F172A] hover:bg-[#E2E6EC]'
              }`}
            >
              {isSpeaking ? (
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isSpeaking ? 'Parar leitura' : 'Ouvir em voz alta'}
            </button>
          </div>

          <div className="p-5">
            <label htmlFor="humanizer-input" className="sr-only">
              Texto para analisar naturalidade e ritmo
            </label>
            <textarea
              id="humanizer-input"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Cole aqui qualquer e-mail, post ou texto gerado por IA..."
              className="w-full px-3.5 py-3 text-sm leading-relaxed text-[#0F172A] bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white transition-colors resize-y"
            />

            {report.sentences.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E2E6EC]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Cadência por frase (palavras)
                  </span>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    média {report.avgWords} · menor {report.minWords} · maior{' '}
                    {report.maxWords}
                  </span>
                </div>
                <div className="space-y-2">
                  {report.sentences.slice(0, 8).map((s, idx) => {
                    const widthPct = Math.max(
                      8,
                      Math.round((s.words / maxBarWords) * 100)
                    );
                    const isLong = s.words >= 26;
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-[#64748B] w-7 shrink-0 tabular-nums">
                          F{idx + 1}
                        </span>
                        <div className="flex-1 h-2.5 bg-[#F1F4F8] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isLong ? 'bg-[#B45309]' : 'bg-[#1D4ED8]'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-[#475569] w-14 text-right shrink-0 tabular-nums">
                          {s.words} pal.
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#64748B] mt-3">
                  Barras de tamanhos variados indicam leitura mais natural.
                  Barras quase iguais soam mecânicas.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              {report.rhythmStatus === 'natural' ? (
                <CheckCircle2
                  className="w-4 h-4 text-[#047857] shrink-0"
                  aria-hidden="true"
                />
              ) : report.rhythmStatus === 'attention' ? (
                <AlertCircle
                  className="w-4 h-4 text-[#B45309] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="w-4 h-4 text-[#BE123C] shrink-0"
                  aria-hidden="true"
                />
              )}
              <h3 className="font-sans text-sm font-semibold text-[#0F172A]">
                {report.rhythmLabel}
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-4 py-3 border-t border-b border-[#E2E6EC] mb-4 text-center">
              <div>
                <p className="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                  {report.wordCount}
                </p>
                <p className="text-[11px] text-[#64748B]">Palavras</p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                  {report.variationSpread}
                </p>
                <p className="text-[11px] text-[#64748B]">Amplitude</p>
              </div>
              <div>
                <p
                  className={`font-mono text-lg font-semibold tabular-nums ${
                    report.totalHits > 0 ? 'text-[#B45309]' : 'text-[#047857]'
                  }`}
                >
                  {report.totalHits}
                </p>
                <p className="text-[11px] text-[#64748B]">Clichês</p>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
              {report.advice.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E2E6EC] rounded-xl p-5">
            <h4 className="font-sans text-sm font-semibold text-[#0F172A] mb-3">
              Expressões marcadas
            </h4>
            {report.hits.length === 0 ? (
              <p className="text-xs text-[#64748B] leading-relaxed">
                Nenhum conector previsível ou jargão vazio detectado neste
                texto.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E6EC]">
                {report.hits.map((hit) => (
                  <li key={hit.phrase} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#9F1239]">
                        “{hit.phrase}”
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {hit.count}×
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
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
