import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { PillarsSection } from './components/PillarsSection';
import { AnatomyLab } from './components/AnatomyLab';
import { HumanizerLab } from './components/HumanizerLab';
import { PromptBuilder } from './components/PromptBuilder';
import { MythsAndContext } from './components/MythsAndContext';
import { LibrarySection } from './components/LibrarySection';
import {
  LayerKey,
  PromptDraft,
  STARTER_TEMPLATES,
} from './data/promptStudyData';
import heroArchitectureImg from './assets/images/hero_prompt_architecture_1798655113104.jpg';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const STORAGE_KEY = 'anatomia-do-prompt:saved-v1';

const INITIAL_DRAFT: PromptDraft = {
  ...STARTER_TEMPLATES[0],
  id: 'initial-draft',
  updatedAt: new Date().toISOString(),
};

function loadSavedDrafts(): PromptDraft[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [draft, setDraft] = useState<PromptDraft>(INITIAL_DRAFT);
  const [savedDrafts, setSavedDrafts] = useState<PromptDraft[]>(() =>
    loadSavedDrafts()
  );
  const [focusField, setFocusField] = useState<LayerKey | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDrafts));
    } catch {
      // Ignore storage quota errors in restricted contexts
    }
  }, [savedDrafts]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleLoadDraft = useCallback(
    (next: Omit<PromptDraft, 'id' | 'updatedAt'>) => {
      setDraft({
        ...next,
        id: `draft-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Estrutura “${next.title}” aberta no montador.`);
      scrollToSection('montador');
    },
    [scrollToSection, showToast]
  );

  const handleLoadSaved = useCallback(
    (item: PromptDraft) => {
      setDraft({ ...item });
      showToast(`Prompt “${item.title}” carregado.`);
      scrollToSection('montador');
    },
    [scrollToSection, showToast]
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
      setSavedDrafts((prev) => [entry, ...prev].slice(0, 30));
      showToast(`“${normalizedTitle}” salvo na sua biblioteca.`);
    },
    [showToast]
  );

  const handleDeleteSaved = useCallback(
    (id: string) => {
      setSavedDrafts((prev) => prev.filter((item) => item.id !== id));
      showToast('Prompt removido da biblioteca.');
    },
    [showToast]
  );

  const handleTryPillar = useCallback(
    (pillarId: LayerKey) => {
      setFocusField(pillarId);
      scrollToSection('montador');
    },
    [scrollToSection]
  );

  return (
    <div id="topo" className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <Header onNavigate={scrollToSection} />

      <main>
        <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 md:pt-20 md:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#1D4ED8] mb-4">
                Guia prático · Prompts e voz humana
              </p>
              <h1
                className="font-display font-semibold tracking-tight text-[#0F172A] leading-[1.08] text-balance mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)' }}
              >
                Peça com clareza. Receba algo que soa feito por gente.
              </h1>
              <p className="text-base md:text-lg text-[#475569] leading-relaxed max-w-[60ch] mb-8">
                A fase dos truques de frase ficou para trás. Hoje, uma IA faz o
                trabalho certo quando entende o contexto real, sabe onde parar e
                recebe referências claras de tom. Aqui você estuda os pilares,
                testa o ritmo do texto e monta prompts prontos para uso.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('montador')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  Abrir montador de prompts
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('humanizar')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:border-[#CBD5E1] rounded-lg transition-colors cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  Testar humanizador de texto
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative w-full aspect-[4/3] lg:h-full lg:aspect-auto rounded-xl overflow-hidden border border-[#E2E6EC] bg-[#EEF2F7]">
                {!heroImgFailed ? (
                  <img
                    src={heroArchitectureImg}
                    alt="Diagrama arquitetural em camadas translúcidas representando as partes estruturadas de um prompt preciso"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFF6FF] to-[#E2E8F0]">
                    <p className="font-display text-lg font-semibold text-[#0F172A]">
                      Camadas de um prompt moderno
                    </p>
                    <p className="text-xs text-[#475569] mt-2 max-w-[240px]">
                      Objetivo · Contexto · Restrições · Delimitadores ·
                      Exemplos · Saída · Verificação
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14 pt-8 border-t border-[#E2E6EC]">
            <div>
              <p className="font-mono text-xs text-[#64748B] tabular-nums mb-1">
                01
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                Contexto vale mais que adjetivo
              </p>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                Conte o que a IA não tem como saber. Corte elogios à persona.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#64748B] tabular-nums mb-1">
                02
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                Dê limites que dão para medir
              </p>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                Troque “seja breve” por número de palavras, formato e o que não fazer.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#64748B] tabular-nums mb-1">
                03
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                Separe ordem de texto colado
              </p>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                Tags XML ou títulos Markdown evitam que o modelo se perca no meio.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#64748B] tabular-nums mb-1">
                04
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                Voz humana e revisão final
              </p>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                Varie o ritmo, ouça em voz alta e confira os fatos antes de usar.
              </p>
            </div>
          </div>
        </section>

        <PillarsSection onTryInBuilder={handleTryPillar} />
        <AnatomyLab
          onLoadDraft={handleLoadDraft}
          onNotify={showToast}
        />
        <HumanizerLab
          onSendToBuilder={handleLoadDraft}
          onNotify={showToast}
        />
        <PromptBuilder
          draft={draft}
          onChange={setDraft}
          onSaveToLibrary={handleSaveToLibrary}
          onNotify={showToast}
          focusField={focusField}
          onClearFocus={() => setFocusField(null)}
        />
        <MythsAndContext />
        <LibrarySection
          savedDrafts={savedDrafts}
          onLoadTemplate={handleLoadDraft}
          onLoadSaved={handleLoadSaved}
          onDeleteSaved={handleDeleteSaved}
          onNotify={showToast}
        />
      </main>

      <footer className="border-t border-[#E2E6EC] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <p className="font-display text-sm font-semibold text-[#0F172A]">
            Anatomia do Prompt
          </p>
          <p>
            Referência prática de engenharia de contexto · Prompts salvos apenas
            no seu navegador.
          </p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-lg shadow-lg"
        >
          <CheckCircle2
            className="w-4 h-4 text-[#34D399] shrink-0"
            aria-hidden="true"
          />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
