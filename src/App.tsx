import { useCallback, useEffect, useState } from 'react';
import {
  AppMode,
  Header,
  NAV_ITEMS,
  WorkspaceTool,
} from './components/Header';
import { WorkspaceBar } from './components/WorkspaceBar';
import { PillarsSection } from './components/PillarsSection';
import { AnatomyLab } from './components/AnatomyLab';
import { HumanizerLab } from './components/HumanizerLab';
import { PromptBuilder } from './components/PromptBuilder';
import { MythsAndContext } from './components/MythsAndContext';
import { LibrarySection } from './components/LibrarySection';
import {
  ANATOMY_SCENARIOS,
  GLOSSARY,
  HistoryItem,
  LayerKey,
  MODEL_LABELS,
  ModelType,
  PILLARS,
  PromptDraft,
  STARTER_TEMPLATES,
  StarterTemplate,
} from './data/promptStudyData';
import {
  decodeDraftFromHash,
  estimateTokens,
} from './utils/promptAnalyzer';
import {
  THEME_LABELS,
  THEME_STORAGE_KEY,
  ThemePreference,
  applyTheme,
  loadThemePreference,
} from './utils/theme';
import heroArchitectureImg from './assets/images/hero_prompt_architecture_1798655113104.jpg';
import { ArrowRight, CheckCircle2, Download, Undo2 } from 'lucide-react';

const SAVED_KEY = 'anatomia-do-prompt:saved-v1';
const DRAFT_KEY = 'anatomia-do-prompt:draft-v1';
const MODEL_KEY = 'anatomia-do-prompt:model-v1';
const MODE_KEY = 'anatomia-do-prompt:mode-v1';
const HISTORY_KEY = 'anatomia-do-prompt:history-v1';

interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

function loadGlobalModel(): ModelType {
  try {
    const raw = window.localStorage.getItem(MODEL_KEY);
    if (raw === 'padrao' || raw === 'raciocinio' || raw === 'agente') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'padrao';
}

function loadAppMode(): AppMode {
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#pilar-') || hash.startsWith('#lab-')) {
      return 'guia';
    }
    const raw = window.localStorage.getItem(MODE_KEY);
    if (raw === 'guia' || raw === 'bancada') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'bancada';
}

function loadSavedDrafts(): PromptDraft[] {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function loadInitialDraft(defaultModel: ModelType): PromptDraft {
  try {
    const shared = decodeDraftFromHash(window.location.hash);
    if (shared) return shared;
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PromptDraft;
      if (parsed && typeof parsed === 'object' && 'objetivo' in parsed) {
        return { ...parsed, modelType: defaultModel };
      }
    }
  } catch {
    // ignore storage/hash errors
  }
  return {
    ...STARTER_TEMPLATES[0],
    modelType: defaultModel,
    id: 'initial-draft',
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [theme, setTheme] = useState<ThemePreference>(() =>
    loadThemePreference()
  );
  const [appMode, setAppMode] = useState<AppMode>(() => loadAppMode());
  const [workspaceTool, setWorkspaceTool] = useState<WorkspaceTool>('montador');
  const [globalModelType, setGlobalModelType] = useState<ModelType>(() =>
    loadGlobalModel()
  );
  const [draft, setDraft] = useState<PromptDraft>(() =>
    loadInitialDraft(loadGlobalModel())
  );
  const [savedDrafts, setSavedDrafts] = useState<PromptDraft[]>(() =>
    loadSavedDrafts()
  );
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() =>
    loadHistory()
  );
  const [selectedPillar, setSelectedPillar] = useState<LayerKey>('objetivo');
  const [selectedScenario, setSelectedScenario] = useState<string>(
    ANATOMY_SCENARIOS[0].id
  );
  const [activeSection, setActiveSection] = useState<string>('pilares');
  const [focusField, setFocusField] = useState<LayerKey | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Apply and persist theme preference, reacting to OS changes when set to 'system'
  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
    if (theme !== 'system' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => applyTheme('system');
    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, [theme]);

  // Persist app mode
  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_KEY, appMode);
    } catch {
      // ignore
    }
  }, [appMode]);

  // Persist global model preference
  useEffect(() => {
    try {
      window.localStorage.setItem(MODEL_KEY, globalModelType);
    } catch {
      // ignore
    }
  }, [globalModelType]);

  // Auto-save builder draft
  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [draft]);

  // Persist saved prompts library
  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(savedDrafts));
    } catch {
      // ignore
    }
  }, [savedDrafts]);

  // Persist recent history (max 10)
  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(historyItems));
    } catch {
      // ignore
    }
  }, [historyItems]);

  // Scroll-spy for guide navigation
  useEffect(() => {
    if (appMode !== 'guia') return;
    const sections = NAV_ITEMS.map((i) => document.getElementById(i.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [appMode]);

  const showToast = useCallback(
    (message: string, undo?: { label: string; onUndo: () => void }) => {
      setToast({
        message,
        undoLabel: undo?.label,
        onUndo: undo?.onUndo,
      });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const ms = toast.onUndo ? 8000 : 2800;
    const timer = window.setTimeout(() => setToast(null), ms);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  }, []);

  const handleModeChange = useCallback((next: AppMode) => {
    setAppMode(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordHistory = useCallback(
    (
      title: string,
      content: string,
      source: 'montador' | 'humanizar' | 'biblioteca',
      draftSnapshot?: PromptDraft
    ) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const entry: HistoryItem = {
        id: `hist-${Date.now()}`,
        title: title.trim() || 'Prompt sem título',
        content: trimmed,
        words: trimmed.split(/\s+/).filter(Boolean).length,
        tokens: estimateTokens(trimmed),
        source,
        copiedAt: new Date().toISOString(),
        draftSnapshot: draftSnapshot ? { ...draftSnapshot } : undefined,
      };
      setHistoryItems((prev) => {
        const deduped = prev.filter((item) => item.content !== trimmed);
        return [entry, ...deduped].slice(0, 10);
      });
    },
    []
  );

  const handleClearHistory = useCallback(() => {
    setHistoryItems([]);
    showToast('Histórico recente limpo.');
  }, [showToast]);

  // Read deep-link hashes (#pilar-03, #lab-produto, #compartilhar=...)
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#pilar-')) {
        const indexStr = hash.slice('#pilar-'.length);
        const found = PILLARS.find((p) => p.index === indexStr);
        if (found) {
          setAppMode('guia');
          setSelectedPillar(found.id);
          window.setTimeout(() => scrollToSection('pilares'), 120);
        }
      } else if (hash.startsWith('#lab-')) {
        const idStr = hash.slice('#lab-'.length);
        const found = ANATOMY_SCENARIOS.find((s) => s.id === idStr);
        if (found) {
          setAppMode('guia');
          setSelectedScenario(found.id);
          window.setTimeout(() => scrollToSection('anatomia'), 120);
        }
      } else if (hash.startsWith('#compartilhar=')) {
        const shared = decodeDraftFromHash(hash);
        if (shared) {
          setGlobalModelType(shared.modelType);
          setDraft(shared);
          setAppMode('bancada');
          setWorkspaceTool('montador');
          showToast(`Prompt compartilhado “${shared.title}” aberto.`);
        }
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [scrollToSection, showToast]);

  const handleThemeChange = useCallback(
    (next: ThemePreference) => {
      setTheme(next);
      showToast(`Tema atualizado: ${THEME_LABELS[next]}.`);
    },
    [showToast]
  );

  const handleGlobalModelChange = useCallback(
    (next: ModelType) => {
      setGlobalModelType(next);
      setDraft((prev) => ({
        ...prev,
        modelType: next,
        updatedAt: new Date().toISOString(),
      }));
      showToast(
        `Preferência atualizada: ${MODEL_LABELS[next].short}.`
      );
    },
    [showToast]
  );

  const handleSelectPillar = useCallback((id: LayerKey, updateHash = false) => {
    setSelectedPillar(id);
    if (updateHash) {
      const found = PILLARS.find((p) => p.id === id);
      if (found) {
        window.history.replaceState(null, '', `#pilar-${found.index}`);
      }
    }
  }, []);

  const handleSelectScenario = useCallback(
    (id: string, updateHash = false) => {
      setSelectedScenario(id);
      if (updateHash) {
        window.history.replaceState(null, '', `#lab-${id}`);
      }
    },
    []
  );

  const handleReplaceDraftWithUndo = useCallback(
    (next: PromptDraft, message: string) => {
      const previous = draft;
      setDraft(next);
      if (next.modelType !== globalModelType) {
        setGlobalModelType(next.modelType);
      }
      const hadContent = Boolean(
        previous.objetivo.trim() ||
          previous.contexto.trim() ||
          previous.entrada.trim()
      );
      showToast(
        message,
        hadContent
          ? {
              label: 'Desfazer',
              onUndo: () => {
                setDraft(previous);
                setGlobalModelType(previous.modelType);
                setToast(null);
              },
            }
          : undefined
      );
    },
    [draft, globalModelType, showToast]
  );

  const openBuilder = useCallback(() => {
    if (appMode === 'bancada') {
      setWorkspaceTool('montador');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      scrollToSection('montador');
    }
  }, [appMode, scrollToSection]);

  const handleLoadDraft = useCallback(
    (next: Omit<PromptDraft, 'id' | 'updatedAt'>) => {
      const built: PromptDraft = {
        ...next,
        id: `draft-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      handleReplaceDraftWithUndo(
        built,
        `Estrutura “${next.title}” aberta no montador.`
      );
      openBuilder();
    },
    [handleReplaceDraftWithUndo, openBuilder]
  );

  const handleLoadSaved = useCallback(
    (item: PromptDraft) => {
      handleReplaceDraftWithUndo(
        { ...item },
        `Prompt “${item.title}” carregado.`
      );
      openBuilder();
    },
    [handleReplaceDraftWithUndo, openBuilder]
  );

  const handleSaveToLibrary = useCallback(
    (current: PromptDraft) => {
      const normalizedTitle = current.title.trim() || 'Prompt sem título';
      const entry: PromptDraft = {
        ...current,
        id: `saved-${Date.now()}`,
        title: normalizedTitle,
        updatedAt: new Date().toISOString(),
      };
      setSavedDrafts((prev) => [entry, ...prev].slice(0, 50));
      showToast(`“${normalizedTitle}” salvo na sua biblioteca.`);
    },
    [showToast]
  );

  const handleSaveTemplateAsMine = useCallback(
    (tpl: StarterTemplate) => {
      const entry: PromptDraft = {
        ...tpl,
        id: `saved-${Date.now()}`,
        title: `Meu: ${tpl.title}`,
        tags: [tpl.category],
        updatedAt: new Date().toISOString(),
      };
      setSavedDrafts((prev) => [entry, ...prev].slice(0, 50));
      showToast(`Modelo clonado para “Meus prompts”.`);
    },
    [showToast]
  );

  const handleDeleteSaved = useCallback(
    (id: string) => {
      const removed = savedDrafts.find((item) => item.id === id);
      if (!removed) return;
      const previous = savedDrafts;
      setSavedDrafts((prev) => prev.filter((item) => item.id !== id));
      showToast(`“${removed.title}” removido.`, {
        label: 'Desfazer',
        onUndo: () => {
          setSavedDrafts(previous);
          setToast(null);
        },
      });
    },
    [savedDrafts, showToast]
  );

  const handleDuplicateSaved = useCallback(
    (item: PromptDraft) => {
      const copy: PromptDraft = {
        ...item,
        id: `saved-${Date.now()}`,
        title: `${item.title} (cópia)`,
        updatedAt: new Date().toISOString(),
      };
      setSavedDrafts((prev) => [copy, ...prev].slice(0, 50));
      showToast(`Cópia criada: “${copy.title}”.`);
    },
    [showToast]
  );

  const handleRenameSaved = useCallback(
    (id: string, title: string) => {
      setSavedDrafts((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, title, updatedAt: new Date().toISOString() }
            : item
        )
      );
      showToast('Prompt renomeado.');
    },
    [showToast]
  );

  const handleImportSaved = useCallback(
    (incoming: PromptDraft[]) => {
      setSavedDrafts((prev) => [...incoming, ...prev].slice(0, 100));
      showToast(`${incoming.length} prompts importados para a biblioteca.`);
    },
    [showToast]
  );

  const handleQuickBackup = useCallback(() => {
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
    showToast('Backup rápido (.json) baixado.');
  }, [savedDrafts, showToast]);

  const handleTryPillar = useCallback(
    (pillarId: LayerKey) => {
      setFocusField(pillarId);
      scrollToSection('montador');
    },
    [scrollToSection]
  );

  const handleJumpToPillar = useCallback(
    (pillarId: LayerKey) => {
      handleSelectPillar(pillarId, true);
      scrollToSection('pilares');
    },
    [handleSelectPillar, scrollToSection]
  );

  return (
    <div
      id="topo"
      className="min-h-screen flex flex-col bg-[#F8F9FB] dark:bg-[#0A0F1C] text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
    >
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:bg-[#0F172A] focus:text-white dark:focus:bg-[#F1F5F9] dark:focus:text-[#0F172A] focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
      >
        Pular para o conteúdo
      </a>

      <Header
        mode={appMode}
        onModeChange={handleModeChange}
        workspaceTool={workspaceTool}
        onWorkspaceToolChange={setWorkspaceTool}
        activeSection={activeSection}
        modelType={globalModelType}
        onModelChange={handleGlobalModelChange}
        theme={theme}
        onThemeChange={handleThemeChange}
        onNavigate={scrollToSection}
        savedCount={savedDrafts.length}
      />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {appMode === 'bancada' ? (
          <div className="pb-12">
            <WorkspaceBar
              activeTool={workspaceTool}
              onSelectTool={setWorkspaceTool}
              onOpenGuide={() => handleModeChange('guia')}
              draft={draft}
              savedCount={savedDrafts.length}
              historyCount={historyItems.length}
            />

            {workspaceTool === 'montador' && (
              <PromptBuilder
                draft={draft}
                onChange={setDraft}
                onReplaceWithUndo={handleReplaceDraftWithUndo}
                onModelChange={handleGlobalModelChange}
                onSaveToLibrary={handleSaveToLibrary}
                onNotify={(msg) => showToast(msg)}
                onRecordHistory={handleRecordHistory}
                focusField={focusField}
                onClearFocus={() => setFocusField(null)}
                compact
              />
            )}

            {workspaceTool === 'humanizar' && (
              <HumanizerLab
                onSendToBuilder={handleLoadDraft}
                onNotify={(msg) => showToast(msg)}
                onRecordHistory={handleRecordHistory}
                compact
              />
            )}

            {workspaceTool === 'biblioteca' && (
              <LibrarySection
                globalModelType={globalModelType}
                savedDrafts={savedDrafts}
                historyItems={historyItems}
                onLoadTemplate={handleLoadDraft}
                onSaveTemplateAsMine={handleSaveTemplateAsMine}
                onLoadSaved={handleLoadSaved}
                onDeleteSaved={handleDeleteSaved}
                onDuplicateSaved={handleDuplicateSaved}
                onRenameSaved={handleRenameSaved}
                onImportSaved={handleImportSaved}
                onRecordHistory={handleRecordHistory}
                onClearHistory={handleClearHistory}
                onGoToBuilder={() => setWorkspaceTool('montador')}
                onNotify={(msg) => showToast(msg)}
                compact
              />
            )}
          </div>
        ) : (
          <>
            <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 md:pt-20 md:pb-20">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <p className="text-xs sm:text-sm text-[#526277] dark:text-[#94A3B8] mb-4 font-mono tabular-nums">
                    ~12 min de leitura · 3 ferramentas interativas · tudo roda no
                    navegador
                  </p>
                  <h1
                    className="font-display font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] leading-[1.08] text-balance mb-6"
                    style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)' }}
                  >
                    Peça com clareza. Receba algo que soa feito por gente.
                  </h1>
                  <p className="text-base md:text-lg text-[#334155] dark:text-[#CBD5E1] leading-relaxed max-w-[60ch] mb-8">
                    A fase dos truques de frase ficou para trás. Hoje, uma IA faz o
                    trabalho certo quando entende o contexto real, sabe onde parar e
                    recebe referências claras de tom.
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleModeChange('bancada')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA]"
                    >
                      Abrir bancada (app)
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('pilares')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1E293B] dark:text-[#F1F5F9] bg-[#E8EEF5] hover:bg-[#DCE5F0] dark:bg-[#162033] dark:hover:bg-[#1E2C45] border border-[#CFD8E6] dark:border-[#28364C] rounded-lg transition-colors cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA]"
                    >
                      Começar pelos sete pilares
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative w-full aspect-[4/3] lg:h-full lg:aspect-auto rounded-xl overflow-hidden border border-[#CFD8E6] dark:border-[#28364C] bg-[#E8EEF5] dark:bg-[#162033]">
                    {!heroImgFailed ? (
                      <img
                        src={heroArchitectureImg}
                        alt="Representação visual das sete camadas de um prompt preciso: objetivo, contexto, restrições, delimitadores, exemplos, formato de saída e verificação"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover dark:brightness-90 dark:contrast-105 transition"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFF6FF] to-[#E2E8F0] dark:from-[#162033] dark:to-[#0A0F1C]">
                        <p className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          Camadas de um prompt moderno
                        </p>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2 max-w-[240px]">
                          Objetivo · Contexto · Restrições · Delimitadores ·
                          Exemplos · Saída · Verificação
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14 pt-8 border-t border-[#CFD8E6] dark:border-[#28364C]">
                <button
                  type="button"
                  onClick={() => handleJumpToPillar('contexto')}
                  className="text-left p-4 rounded-xl bg-[#E8EEF5]/65 dark:bg-[#162033]/75 hover:bg-[#E8EEF5] dark:hover:bg-[#162033] border border-[#CFD8E6]/70 dark:border-[#28364C] transition-colors cursor-pointer"
                >
                  <p className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums mb-1.5">
                    01 → Pilar 02
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Contexto vale mais que adjetivo
                  </p>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                    Conte o que a IA não tem como saber. Corte elogios à persona.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToPillar('restricoes')}
                  className="text-left p-4 rounded-xl bg-[#E8EEF5]/65 dark:bg-[#162033]/75 hover:bg-[#E8EEF5] dark:hover:bg-[#162033] border border-[#CFD8E6]/70 dark:border-[#28364C] transition-colors cursor-pointer"
                >
                  <p className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums mb-1.5">
                    02 → Pilar 03
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Dê limites que dão para medir
                  </p>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                    Troque “seja breve” por número de palavras, formato e o que não
                    fazer.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToPillar('delimitadores')}
                  className="text-left p-4 rounded-xl bg-[#E8EEF5]/65 dark:bg-[#162033]/75 hover:bg-[#E8EEF5] dark:hover:bg-[#162033] border border-[#CFD8E6]/70 dark:border-[#28364C] transition-colors cursor-pointer"
                >
                  <p className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums mb-1.5">
                    03 → Pilar 04
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Separe ordem de texto colado
                  </p>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                    Tags XML ou títulos Markdown evitam que o modelo se perca no
                    meio.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('humanizar')}
                  className="text-left p-4 rounded-xl bg-[#E8EEF5]/65 dark:bg-[#162033]/75 hover:bg-[#E8EEF5] dark:hover:bg-[#162033] border border-[#CFD8E6]/70 dark:border-[#28364C] transition-colors cursor-pointer"
                >
                  <p className="font-mono text-xs text-[#526277] dark:text-[#94A3B8] tabular-nums mb-1.5">
                    04 → Seção 03
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Voz humana e revisão final
                  </p>
                  <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                    Varie o ritmo, ouça em voz alta e confira os fatos antes de
                    usar.
                  </p>
                </button>
              </div>
            </section>

            <PillarsSection
              selectedId={selectedPillar}
              onSelectPillar={handleSelectPillar}
              modelType={globalModelType}
              onModelChange={handleGlobalModelChange}
              onTryInBuilder={handleTryPillar}
            />
            <AnatomyLab
              scenarioId={selectedScenario}
              onSelectScenario={handleSelectScenario}
              modelType={globalModelType}
              onModelChange={handleGlobalModelChange}
              onLoadDraft={handleLoadDraft}
              onNotify={(msg) => showToast(msg)}
            />
            <HumanizerLab
              onSendToBuilder={handleLoadDraft}
              onNotify={(msg) => showToast(msg)}
              onRecordHistory={handleRecordHistory}
            />
            <PromptBuilder
              draft={draft}
              onChange={setDraft}
              onReplaceWithUndo={handleReplaceDraftWithUndo}
              onModelChange={handleGlobalModelChange}
              onSaveToLibrary={handleSaveToLibrary}
              onNotify={(msg) => showToast(msg)}
              onRecordHistory={handleRecordHistory}
              focusField={focusField}
              onClearFocus={() => setFocusField(null)}
            />
            <MythsAndContext
              modelType={globalModelType}
              onModelChange={handleGlobalModelChange}
            />
            <LibrarySection
              globalModelType={globalModelType}
              savedDrafts={savedDrafts}
              historyItems={historyItems}
              onLoadTemplate={handleLoadDraft}
              onSaveTemplateAsMine={handleSaveTemplateAsMine}
              onLoadSaved={handleLoadSaved}
              onDeleteSaved={handleDeleteSaved}
              onDuplicateSaved={handleDuplicateSaved}
              onRenameSaved={handleRenameSaved}
              onImportSaved={handleImportSaved}
              onRecordHistory={handleRecordHistory}
              onClearHistory={handleClearHistory}
              onGoToBuilder={() => scrollToSection('montador')}
              onNotify={(msg) => showToast(msg)}
            />

            <div className="bg-[#E8EEF5]/65 dark:bg-[#162033]/55 border-t border-[#CFD8E6] dark:border-[#28364C] transition-colors">
              <section
                aria-labelledby="glossario-titulo"
                className="max-w-[1200px] mx-auto px-6 py-16"
              >
                <div className="max-w-xl mb-8">
                  <h2
                    id="glossario-titulo"
                    className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    Glossário rápido
                  </h2>
                  <p className="text-sm text-[#334155] dark:text-[#CBD5E1] mt-1">
                    Tradução direta dos termos técnicos usados ao longo do guia.
                  </p>
                </div>
                <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                  {GLOSSARY.map((entry) => (
                    <div
                      key={entry.term}
                      className="border-t border-[#CFD8E6] dark:border-[#28364C] pt-3"
                    >
                      <dt className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {entry.term}{' '}
                        <span className="font-normal text-xs text-[#526277] dark:text-[#94A3B8]">
                          · {entry.short}
                        </span>
                      </dt>
                      <dd className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                        {entry.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-[#CFD8E6] dark:border-[#28364C] bg-[#E8EEF5] dark:bg-[#162033] transition-colors">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#526277] dark:text-[#94A3B8]">
          <div>
            <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Anatomia do Prompt
            </p>
            <p className="mt-0.5">
              Bancada local de engenharia de contexto e escrita natural ·
              nenhum dado sai do navegador
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {savedDrafts.length > 0 && (
              <button
                type="button"
                onClick={handleQuickBackup}
                className="inline-flex items-center gap-1.5 text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Backup rápido (.json)
              </button>
            )}
            <a
              href="https://github.com/Kainato/anatomia_prompt"
              target="_blank"
              rel="noreferrer"
              className="text-[#1D4ED8] dark:text-[#60A5FA] hover:underline font-medium"
            >
              Repositório e sugestões
            </a>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] dark:bg-[#1E293B] dark:border dark:border-[#334155] rounded-lg shadow-lg max-w-[calc(100vw-3rem)]"
        >
          <CheckCircle2
            className="w-4 h-4 text-[#34D399] shrink-0"
            aria-hidden="true"
          />
          <span>{toast.message}</span>
          {toast.onUndo && toast.undoLabel && (
            <button
              type="button"
              onClick={toast.onUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#E2E8F0] rounded transition-colors cursor-pointer shrink-0"
            >
              <Undo2 className="w-3 h-3" aria-hidden="true" />
              {toast.undoLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
