import React, { useMemo, useRef, useState } from 'react';
import {
  CATEGORY_LABELS,
  MODEL_LABELS,
  ModelType,
  PromptDraft,
  STARTER_TEMPLATES,
  StarterTemplate,
  TemplateCategory,
} from '../data/promptStudyData';
import { assemblePrompt } from '../utils/promptAnalyzer';
import {
  ArrowUpRight,
  Copy,
  Trash2,
  Download,
  Upload,
  Eye,
  X,
  CopyPlus,
  Pencil,
  Check,
  Search,
} from 'lucide-react';

interface LibrarySectionProps {
  globalModelType: ModelType;
  savedDrafts: PromptDraft[];
  onLoadTemplate: (draft: Omit<PromptDraft, 'id' | 'updatedAt'>) => void;
  onLoadSaved: (draft: PromptDraft) => void;
  onDeleteSaved: (id: string) => void;
  onDuplicateSaved: (draft: PromptDraft) => void;
  onRenameSaved: (id: string, title: string) => void;
  onImportSaved: (drafts: PromptDraft[]) => void;
  onGoToBuilder: () => void;
  onNotify: (message: string) => void;
}

export const LibrarySection: React.FC<LibrarySectionProps> = ({
  globalModelType,
  savedDrafts,
  onLoadTemplate,
  onLoadSaved,
  onDeleteSaved,
  onDuplicateSaved,
  onRenameSaved,
  onImportSaved,
  onGoToBuilder,
  onNotify,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<
    'todas' | TemplateCategory
  >('todas');
  const [modelFilter, setModelFilter] = useState<'todos' | 'global'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [previewTemplate, setPreviewTemplate] =
    useState<StarterTemplate | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTemplates = useMemo(() => {
    return STARTER_TEMPLATES.filter((tpl) => {
      if (categoryFilter !== 'todas' && tpl.category !== categoryFilter) {
        return false;
      }
      if (modelFilter === 'global' && tpl.modelType !== globalModelType) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, modelFilter, globalModelType]);

  const filteredSaved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedDrafts;
    return savedDrafts.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.objetivo.toLowerCase().includes(q)
    );
  }, [savedDrafts, searchQuery]);

  const openPreview = (tpl: StarterTemplate) => {
    setPreviewTemplate(tpl);
    window.setTimeout(() => {
      dialogRef.current?.showModal();
    }, 0);
  };

  const closePreview = () => {
    dialogRef.current?.close();
    setPreviewTemplate(null);
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copiado.`);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleExportMd = () => {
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

  const handleExportJson = () => {
    if (savedDrafts.length === 0) return;
    const blob = new Blob([JSON.stringify(savedDrafts, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-prompts.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Backup JSON exportado.');
  };

  const handleImportJson = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        onNotify('Arquivo inválido: esperado uma lista JSON de prompts.');
        return;
      }
      const valid: PromptDraft[] = parsed
        .filter((d): d is Record<string, unknown> => d && typeof d === 'object')
        .map((d, idx) => ({
          id: `imp-${Date.now()}-${idx}`,
          title: typeof d.title === 'string' ? d.title : 'Prompt importado',
          modelType:
            d.modelType === 'raciocinio' || d.modelType === 'agente'
              ? d.modelType
              : 'padrao',
          formatStyle: d.formatStyle === 'markdown' ? 'markdown' : 'xml',
          objetivo: typeof d.objetivo === 'string' ? d.objetivo : '',
          contexto: typeof d.contexto === 'string' ? d.contexto : '',
          papel: typeof d.papel === 'string' ? d.papel : '',
          restricoes: typeof d.restricoes === 'string' ? d.restricoes : '',
          entrada: typeof d.entrada === 'string' ? d.entrada : '',
          exemplos: typeof d.exemplos === 'string' ? d.exemplos : '',
          saida: typeof d.saida === 'string' ? d.saida : '',
          verificacao: typeof d.verificacao === 'string' ? d.verificacao : '',
          includeHumanizer: Boolean(d.includeHumanizer),
          updatedAt:
            typeof d.updatedAt === 'string'
              ? d.updatedAt
              : new Date().toISOString(),
        }));
      if (valid.length === 0) {
        onNotify('Nenhum prompt válido encontrado no arquivo.');
        return;
      }
      onImportSaved(valid);
    } catch {
      onNotify('Não foi possível ler o arquivo JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameSaved(id, trimmed);
    }
    setEditingId(null);
  };

  const previewAssembled = previewTemplate
    ? assemblePrompt({
        ...previewTemplate,
        id: 'preview',
        updatedAt: new Date().toISOString(),
      })
    : '';

  return (
    <section
      id="biblioteca"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#CFD8E6] dark:border-[#28364C] scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#526277] dark:text-[#94A3B8] mb-2 font-mono">
            06. Modelos prontos e biblioteca local
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] text-balance">
            Pontos de partida para não começar da folha em branco
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#E8EEF5] dark:bg-[#162033] rounded-lg">
            {(['todas', 'codigo', 'escrita', 'dados', 'decisao'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={categoryFilter === cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                    categoryFilter === cat
                      ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {cat === 'todas' ? 'Todos' : CATEGORY_LABELS[cat]}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            aria-pressed={modelFilter === 'global'}
            onClick={() =>
              setModelFilter(modelFilter === 'global' ? 'todos' : 'global')
            }
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
              modelFilter === 'global'
                ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border-[#BFDBFE] dark:border-[#3B82F6]/40 text-[#1E40AF] dark:text-[#93C5FD]'
                : 'bg-white dark:bg-[#111827] border-[#CFD8E6] dark:border-[#28364C] text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Só {MODEL_LABELS[globalModelType].short}
          </button>
        </div>
      </div>

      {filteredTemplates.length === 0 ? (
        <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-8 text-center mb-16">
          <p className="text-sm text-[#334155] dark:text-[#CBD5E1] mb-3">
            Nenhum modelo pronto combina com esse filtro agora.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('todas');
              setModelFilter('todos');
            }}
            className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
          >
            Mostrar todos os modelos
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.title}
              className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#94A3B8] dark:hover:border-[#475569] transition-colors"
            >
              <div>
                <p className="text-xs text-[#526277] dark:text-[#94A3B8] font-mono mb-2">
                  {CATEGORY_LABELS[tpl.category]} ·{' '}
                  {MODEL_LABELS[tpl.modelType].short} ·{' '}
                  {tpl.formatStyle === 'xml' ? 'XML' : 'Markdown'}
                </p>
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9] leading-snug mb-2">
                  {tpl.title}
                </h3>
                <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed line-clamp-3">
                  {tpl.objetivo}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#CFD8E6] dark:border-[#28364C]">
                <button
                  type="button"
                  onClick={() => openPreview(tpl)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] cursor-pointer py-1.5 min-h-[36px]"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Prévia
                </button>
                <button
                  type="button"
                  onClick={() => onLoadTemplate(tpl)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:text-[#1E40AF] dark:hover:text-[#93C5FD] cursor-pointer py-1.5 min-h-[36px]"
                >
                  Usar no montador
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#CFD8E6] dark:border-[#28364C] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Seus prompts salvos
            </h3>
            <p className="text-xs text-[#526277] dark:text-[#94A3B8] mt-0.5 tabular-nums">
              {savedDrafts.length === 0
                ? 'Se limpar os dados do navegador, seus prompts somem. Exporte um backup em .json.'
                : `${savedDrafts.length} ${savedDrafts.length === 1 ? 'prompt salvo' : 'prompts salvos'} localmente · limpe o cache só depois de exportar backup.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] bg-[#E8EEF5] dark:bg-[#162033] hover:bg-[#DCE5F0] dark:hover:bg-[#1F2D45] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Importar (.json)
            </button>
            {savedDrafts.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#E8EEF5] dark:bg-[#162033] hover:bg-[#DCE5F0] dark:hover:bg-[#1F2D45] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Backup (.json)
                </button>
                <button
                  type="button"
                  onClick={handleExportMd}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#E8EEF5] dark:bg-[#162033] hover:bg-[#DCE5F0] dark:hover:bg-[#1F2D45] rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Exportar (.md)
                </button>
              </>
            )}
          </div>
        </div>

        {savedDrafts.length > 4 && (
          <div className="px-6 py-3 border-b border-[#CFD8E6] dark:border-[#28364C] bg-[#F4F7FA] dark:bg-[#0D1424]">
            <div className="relative max-w-sm">
              <Search
                className="w-4 h-4 text-[#526277] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar nos seus prompts salvos..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
          </div>
        )}

        {savedDrafts.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-4">
            <p className="text-sm text-[#334155] dark:text-[#CBD5E1] max-w-md mx-auto leading-relaxed">
              Nenhum prompt salvo ainda. No montador, clique em “Salvar na
              biblioteca” para guardar suas estruturas e reaproveitá-las depois.
            </p>
            <button
              type="button"
              onClick={onGoToBuilder}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              Salvar meu primeiro prompt
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : filteredSaved.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#526277] dark:text-[#94A3B8]">
            Nenhum prompt encontrado para “{searchQuery}”.
          </div>
        ) : (
          <ul className="divide-y divide-[#CFD8E6] dark:divide-[#28364C]">
            {filteredSaved.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBFC] dark:hover:bg-[#1E293B]/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2 max-w-md">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(item.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="flex-1 px-2.5 py-1 text-sm border border-[#1D4ED8] rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(item.id)}
                          aria-label="Confirmar novo nome"
                          className="p-1.5 text-[#047857] dark:text-[#34D399] hover:bg-[#ECFDF5] dark:hover:bg-[#064E3B]/35 rounded cursor-pointer"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {item.title || 'Prompt sem título'}
                      </p>
                    )}
                    <p className="text-xs text-[#526277] dark:text-[#94A3B8] mt-0.5 font-mono tabular-nums">
                      {MODEL_LABELS[item.modelType].name} ·{' '}
                      {item.formatStyle === 'xml' ? 'XML' : 'Markdown'} ·
                      editado em{' '}
                      {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadSaved(item)}
                      className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/50 rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                    >
                      Abrir
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditingTitle(item.title);
                      }}
                      title="Renomear"
                      aria-label={`Renomear ${item.title}`}
                      className="p-2 text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateSaved(item)}
                      title="Duplicar"
                      aria-label={`Duplicar ${item.title}`}
                      className="p-2 text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors cursor-pointer"
                    >
                      <CopyPlus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          assemblePrompt(item),
                          `Prompt “${item.title}”`
                        )
                      }
                      title="Copiar"
                      aria-label={`Copiar ${item.title}`}
                      className="p-2 text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-md transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSaved(item.id)}
                      title="Excluir"
                      aria-label={`Excluir ${item.title}`}
                      className="p-2 text-[#526277] dark:text-[#94A3B8] hover:text-[#BE123C] dark:hover:text-[#FB7185] hover:bg-[#FFF1F2] dark:hover:bg-[#881337]/30 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setPreviewTemplate(null)}
        className="w-[min(720px,92vw)] rounded-xl p-0 bg-white dark:bg-[#111A2B] border border-[#CFD8E6] dark:border-[#28364C] shadow-xl backdrop:bg-[#0F172A]/45 dark:backdrop:bg-black/70 m-auto"
      >
        {previewTemplate && (
          <div className="flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-[#CFD8E6] dark:border-[#28364C] flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#526277] dark:text-[#94A3B8] mb-1">
                  {CATEGORY_LABELS[previewTemplate.category]} ·{' '}
                  {MODEL_LABELS[previewTemplate.modelType].name} ·{' '}
                  {previewTemplate.formatStyle === 'xml' ? 'XML' : 'Markdown'}
                </p>
                <h3 className="text-xl font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {previewTemplate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closePreview}
                aria-label="Fechar prévia"
                className="p-2 text-[#526277] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E8EEF5] dark:hover:bg-[#162033] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto bg-[#F4F7FA] dark:bg-[#0D1424] flex-1">
              <pre className="font-mono text-xs leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] whitespace-pre-wrap break-words">
                {previewAssembled}
              </pre>
            </div>
            <div className="px-6 py-4 border-t border-[#CFD8E6] dark:border-[#28364C] bg-white dark:bg-[#111827] flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    previewAssembled,
                    `Modelo “${previewTemplate.title}”`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#E8EEF5] dark:bg-[#162033] hover:bg-[#DCE5F0] dark:hover:bg-[#1F2D45] rounded-lg transition-colors cursor-pointer min-h-[40px]"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                Copiar direto
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewTemplate;
                  closePreview();
                  onLoadTemplate(chosen);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[40px]"
              >
                Usar no montador
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};
