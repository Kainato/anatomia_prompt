import React from 'react';
import {
  MODEL_LABELS,
  PromptDraft,
  STARTER_TEMPLATES,
} from '../data/promptStudyData';
import { assemblePrompt } from '../utils/promptAnalyzer';
import { ArrowUpRight, Copy, Trash2, Download } from 'lucide-react';

interface LibrarySectionProps {
  savedDrafts: PromptDraft[];
  onLoadTemplate: (draft: Omit<PromptDraft, 'id' | 'updatedAt'>) => void;
  onLoadSaved: (draft: PromptDraft) => void;
  onDeleteSaved: (id: string) => void;
  onNotify: (message: string) => void;
}

export const LibrarySection: React.FC<LibrarySectionProps> = ({
  savedDrafts,
  onLoadTemplate,
  onLoadSaved,
  onDeleteSaved,
  onNotify,
}) => {
  const handleCopySaved = async (draft: PromptDraft) => {
    const text = assemblePrompt(draft);
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`Prompt “${draft.title}” copiado.`);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleExportAll = () => {
    if (savedDrafts.length === 0) return;
    const content = savedDrafts
      .map(
        (d) =>
          `# ${d.title}\nModelo: ${MODEL_LABELS[d.modelType].name} · Formato: ${d.formatStyle.toUpperCase()}\n\n${assemblePrompt(d)}`
      )
      .join('\n\n---\n\n');
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'biblioteca-de-prompts.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Biblioteca exportada em Markdown.');
  };

  return (
    <section
      id="biblioteca"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC]"
    >
      <div className="max-w-2xl mb-12">
        <p className="text-sm font-medium text-[#1D4ED8] mb-2">
          06. Modelos prontos e biblioteca local
        </p>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
          Pontos de partida para não começar da folha em branco
        </h2>
        <p className="text-sm text-[#475569] mt-3 leading-relaxed">
          Escolha uma estrutura, troque os exemplos pelos seus e guarde o que
          funcionar melhor. Tudo fica salvo só no seu navegador.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {STARTER_TEMPLATES.map((tpl) => (
          <article
            key={tpl.title}
            className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#CBD5E1] transition-colors"
          >
            <div>
              <p className="text-xs text-[#64748B] font-mono mb-2">
                {MODEL_LABELS[tpl.modelType].name} ·{' '}
                {tpl.formatStyle === 'xml' ? 'XML' : 'Markdown'}
              </p>
              <h3 className="text-lg font-semibold text-[#0F172A] leading-snug mb-2">
                {tpl.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed line-clamp-3">
                {tpl.objetivo}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLoadTemplate(tpl)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer self-start pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
            >
              Usar no montador
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>

      <div className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Seus prompts salvos
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {savedDrafts.length === 0
                ? 'Armazenados apenas neste navegador'
                : `${savedDrafts.length} ${savedDrafts.length === 1 ? 'prompt salvo' : 'prompts salvos'} neste navegador`}
            </p>
          </div>
          {savedDrafts.length > 0 && (
            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#F1F4F8] hover:bg-[#E2E6EC] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Exportar todos (.md)
            </button>
          )}
        </div>

        {savedDrafts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
              Nenhum prompt salvo ainda. Use o botão de salvar no topo do
              montador para guardar suas estruturas favoritas e reutilizá-las
              depois.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E6EC]">
            {savedDrafts.map((item) => (
              <li
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBFC] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-[#0F172A] truncate">
                    {item.title || 'Prompt sem título'}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5 font-mono tabular-nums">
                    {MODEL_LABELS[item.modelType].name} ·{' '}
                    {item.formatStyle === 'xml' ? 'XML' : 'Markdown'} ·{' '}
                    {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadSaved(item)}
                    className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySaved(item)}
                    aria-label={`Copiar ${item.title}`}
                    className="p-2 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F4F8] rounded-md transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSaved(item.id)}
                    aria-label={`Excluir ${item.title}`}
                    className="p-2 text-[#64748B] hover:text-[#BE123C] hover:bg-[#FFF1F2] rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
