export interface RoboticHit {
  phrase: string;
  suggestion: string;
  directReplacement?: string;
  count: number;
}

export interface SentenceMetric {
  text: string;
  words: number;
}

export interface HumanizerReport {
  sentences: SentenceMetric[];
  wordCount: number;
  estimatedTokens: number;
  avgWords: number;
  minWords: number;
  maxWords: number;
  variationSpread: number;
  score: number;
  rhythmLabel: string;
  rhythmStatus: 'natural' | 'attention' | 'robotic';
  nextTierHint: string;
  hits: RoboticHit[];
  totalHits: number;
  uniqueHits: number;
  safeFixCount: number;
  advice: string[];
}

export const ROBOTIC_PATTERNS: {
  pattern: RegExp;
  phrase: string;
  suggestion: string;
  directReplacement?: string;
}[] = [
  {
    pattern: /\balém disso,?\s*/gi,
    phrase: 'além disso',
    suggestion: 'Corte ou inicie a frase direto com o fato novo.',
    directReplacement: '',
  },
  {
    pattern: /\badicionalmente,?\s*/gi,
    phrase: 'adicionalmente',
    suggestion: 'Troque por “também” ou separe em uma frase curta.',
    directReplacement: 'Também ',
  },
  {
    pattern: /\bno entanto\b/gi,
    phrase: 'no entanto',
    suggestion: 'Prefira “mas” ou “só que” em textos conversacionais.',
    directReplacement: 'mas',
  },
  {
    pattern: /\bem conclusão,?\s*/gi,
    phrase: 'em conclusão',
    suggestion: 'Retire o anúncio; apenas diga a conclusão.',
    directReplacement: '',
  },
  {
    pattern: /\bem suma,?\s*/gi,
    phrase: 'em suma',
    suggestion: 'Vá direto ao resumo em uma frase simples.',
    directReplacement: '',
  },
  {
    pattern: /\bvale ressaltar que\s*/gi,
    phrase: 'vale ressaltar',
    suggestion: 'Remova o enchimento e diga logo o que importa.',
    directReplacement: '',
  },
  {
    pattern: /\bé importante destacar que\s*/gi,
    phrase: 'é importante destacar',
    suggestion: 'Mostre a importância pelo dado, não pelo aviso.',
    directReplacement: '',
  },
  {
    pattern: /\bnesse contexto,?\s*/gi,
    phrase: 'nesse contexto',
    suggestion: 'Corte ou aponte o contexto real (“com o novo prazo”).',
    directReplacement: '',
  },
  {
    pattern: /\bno cenário atual,?\s*/gi,
    phrase: 'no cenário atual',
    suggestion: 'Seja específico: diga a data, mercado ou situação real.',
    directReplacement: 'Hoje, ',
  },
  {
    pattern: /\bportanto\b/gi,
    phrase: 'portanto',
    suggestion: 'Em excesso soa engessado; alterne com “por isso”.',
    directReplacement: 'por isso',
  },
  {
    pattern: /\bdessa forma\b/gi,
    phrase: 'dessa forma',
    suggestion: 'Use “assim” ou comece direto pela consequência.',
    directReplacement: 'assim',
  },
  {
    pattern: /\bcomprometid[oa]s? com a excelência\b/gi,
    phrase: 'comprometidos com a excelência',
    suggestion: 'Troque por uma ação ou prova concreta.',
  },
  {
    pattern: /\bjornada\b/gi,
    phrase: 'jornada',
    suggestion: 'Prefira “processo”, “uso” ou “trabalho”.',
    directReplacement: 'experiência',
  },
  {
    pattern: /\brevolucionári[oa]\b/gi,
    phrase: 'revolucionário',
    suggestion: 'Descreva o ganho real em vez do adjetivo.',
  },
  {
    pattern: /\binovador(a|es|as)?\b/gi,
    phrase: 'inovador',
    suggestion: 'Mostre o que mudou na prática para quem lê.',
  },
  {
    pattern: /\balavancar\b/gi,
    phrase: 'alavancar',
    suggestion: 'Use “aumentar”, “melhorar” ou “acelerar”.',
    directReplacement: 'aumentar',
  },
  {
    pattern: /\bpotencializar\b/gi,
    phrase: 'potencializar',
    suggestion: 'Diga exatamente o que sobe ou fica mais rápido.',
    directReplacement: 'melhorar',
  },
  {
    pattern: /\botimizar\b/gi,
    phrase: 'otimizar',
    suggestion: 'Diga se reduz tempo, custo ou erro.',
    directReplacement: 'reduzir',
  },
  {
    pattern: /\bfuncionalidade robusta\b/gi,
    phrase: 'funcionalidade robusta',
    suggestion: 'Explique o que ela aguenta ou evita.',
  },
  {
    pattern: /\bsem dúvida\b/gi,
    phrase: 'sem dúvida',
    suggestion: 'Corte a ênfase vazia e deixe o argumento falar.',
    directReplacement: '',
  },
];

export const HUMANIZER_RULE_BLOCK_XML = `<estilo_humano>
Escreva como uma pessoa atenta e direta, não como um texto padrão de IA.
- Comece pela ideia principal logo na primeira frase.
- Varie o tamanho das frases: alterne frases curtas e diretas com frases explicativas.
- Use voz ativa e palavras do dia a dia no lugar de jargão corporativo.
- Evite conectores repetitivos ("além disso", "adicionalmente", "em conclusão", "vale ressaltar", "nesse contexto").
- Preserve todos os fatos e não invente dados, números ou exemplos.
</estilo_humano>`;

export const HUMANIZER_RULE_BLOCK_MD = `## Estilo humano e natural
Escreva como uma pessoa atenta e direta, não como um texto padrão de IA.
- Comece pela ideia principal logo na primeira frase.
- Varie o tamanho das frases: alterne frases curtas e diretas com frases explicativas.
- Use voz ativa e palavras do dia a dia no lugar de jargão corporativo.
- Evite conectores repetitivos ("além disso", "adicionalmente", "em conclusão", "vale ressaltar", "nesse contexto").
- Preserve todos os fatos e não invente dados, números ou exemplos.`;

export interface HumanizerSample {
  id: string;
  label: string;
  robotic: string;
  humanized: string;
  whyItWorks: string;
}

export const HUMANIZER_SAMPLES: HumanizerSample[] = [
  {
    id: 'email',
    label: 'E-mail de equipe',
    robotic:
      'Nesse contexto, é importante destacar que nossa reunião semanal passará a ocorrer às quintas-feiras às 10h. Além disso, vale ressaltar que o objetivo dessa mudança é otimizar o tempo da equipe e alavancar nossa produtividade. Adicionalmente, o envio prévio da pauta continua sendo recomendado para potencializar os resultados. Em conclusão, agradecemos a compreensão de todos nessa jornada.',
    humanized:
      'Nossa reunião semanal vai mudar para quinta-feira, às 10h. A ideia é simples: liberar as manhãs de terça para trabalho focado. Se você tiver algum ponto para discutir, mande no canal até quarta às 17h para a gente ir direto ao assunto. Qualquer conflito de agenda, me avise ainda hoje.',
    whyItWorks:
      'Começa pela mudança já na primeira frase, varia entre frases de 8 a 21 palavras e troca “otimizar produtividade” por um motivo real.',
  },
  {
    id: 'produto',
    label: 'Aviso de produto',
    robotic:
      'No cenário atual, estamos comprometidos com a excelência em entregar uma funcionalidade robusta de exportação de relatórios. Além disso, essa melhoria inovadora foi desenvolvida para otimizar seu fluxo diário de trabalho. Dessa forma, os usuários podem extrair dados com mais facilidade e alavancar sua tomada de decisão. Em suma, essa novidade transforma sua jornada na plataforma.',
    humanized:
      'Agora você pode exportar relatórios em CSV direto da tela de resultados. O arquivo já sai com os filtros ativos e com acentos corrigidos para abrir no Excel sem erro. Nada muda no resto do painel. Teste no próximo fechamento e me diga se sentiu falta de alguma coluna.',
    whyItWorks:
      'Troca promessas vazias por detalhes concretos que o leitor reconhece na hora (CSV, filtros ativos, Excel sem erro).',
  },
  {
    id: 'comunicado',
    label: 'Comunicado ao cliente',
    robotic:
      'É importante destacar que, em razão de manutenções programadas, o sistema ficará indisponível neste domingo. Adicionalmente, vale ressaltar que essa ação visa potencializar a estabilidade e oferecer uma experiência revolucionária. No entanto, nossos canais de atendimento permanecerão disponíveis. Em conclusão, contamos com a sua compreensão.',
    humanized:
      'Neste domingo (05), o painel fica fora do ar das 6h às 7h30 para atualização do banco de dados. Seus dados e links de pagamento seguem seguros. Quando voltar, a busca de faturas antigas deve ficar bem mais rápida. Precisando de ajuda urgente nesse horário, responda este e-mail.',
    whyItWorks:
      'Entrega data, duração e impacto primeiro, mantém tom calmo e oferece um canal claro em vez de despedida genérica.',
  },
];

function normalizeSentenceSpacing(raw: string): string {
  return raw
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/(^|[.!?]\s+)([a-zà-ú])/g, (_, prefix: string, ch: string) => {
      return prefix + ch.toUpperCase();
    })
    .replace(/,\s*,/g, ',')
    .trim();
}

export function applyDirectReplacement(text: string, phrase: string): string {
  const item = ROBOTIC_PATTERNS.find((p) => p.phrase === phrase);
  if (!item || item.directReplacement === undefined) return text;
  const regex = new RegExp(item.pattern.source, 'i');
  return normalizeSentenceSpacing(text.replace(regex, item.directReplacement));
}

export function applyAllSafeReplacements(text: string): {
  text: string;
  appliedCount: number;
} {
  let next = text;
  let appliedCount = 0;
  for (const item of ROBOTIC_PATTERNS) {
    if (item.directReplacement === undefined) continue;
    const regex = new RegExp(item.pattern.source, 'gi');
    const matches = next.match(regex);
    if (matches && matches.length > 0) {
      appliedCount += matches.length;
      next = next.replace(regex, item.directReplacement);
    }
  }
  return {
    text: normalizeSentenceSpacing(next),
    appliedCount,
  };
}

export function analyzeHumanTone(text: string): HumanizerReport {
  const cleaned = text.trim();
  if (!cleaned) {
    return {
      sentences: [],
      wordCount: 0,
      estimatedTokens: 0,
      avgWords: 0,
      minWords: 0,
      maxWords: 0,
      variationSpread: 0,
      score: 0,
      rhythmLabel: 'Aguardando texto',
      rhythmStatus: 'natural',
      nextTierHint: 'Cole um rascunho para ver a nota de 0 a 100.',
      hits: [],
      totalHits: 0,
      uniqueHits: 0,
      safeFixCount: 0,
      advice: [],
    };
  }

  const rawSentences = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const sentences: SentenceMetric[] = rawSentences.map((s) => ({
    text: s,
    words: s.split(/\s+/).filter(Boolean).length,
  }));

  const lengths = sentences.map((s) => s.words);
  const wordCount = lengths.reduce((sum, n) => sum + n, 0);
  const avgWords = sentences.length > 0 ? wordCount / sentences.length : 0;
  const minWords = lengths.length > 0 ? Math.min(...lengths) : 0;
  const maxWords = lengths.length > 0 ? Math.max(...lengths) : 0;
  const variationSpread = maxWords - minWords;

  const hits: RoboticHit[] = [];
  for (const item of ROBOTIC_PATTERNS) {
    const regex = new RegExp(item.pattern.source, 'gi');
    const matches = cleaned.match(regex);
    if (matches && matches.length > 0) {
      hits.push({
        phrase: item.phrase,
        suggestion: item.suggestion,
        directReplacement: item.directReplacement,
        count: matches.length,
      });
    }
  }
  const totalHits = hits.reduce((sum, h) => sum + h.count, 0);
  const uniqueHits = hits.length;
  const safeFixCount = hits.reduce(
    (sum, h) => sum + (h.directReplacement !== undefined ? h.count : 0),
    0
  );
  const estimatedTokens = Math.max(1, Math.round(cleaned.length / 4));

  const variance =
    lengths.length > 1
      ? lengths.reduce((sum, n) => sum + Math.pow(n - avgWords, 2), 0) /
        lengths.length
      : 0;
  const stdDev = Math.sqrt(variance);

  // Transparent rule-based score (0-100):
  // starts at 100, deducts for robotic phrases, low rhythm variation, and very long average sentences.
  let score = 100;
  score -= Math.min(55, totalHits * 11);
  if (sentences.length >= 3) {
    if (stdDev < 2.5) score -= 22;
    else if (stdDev < 4.0) score -= 12;
  }
  if (avgWords > 26) score -= 15;
  else if (avgWords > 22) score -= 8;
  score = Math.max(0, Math.min(100, Math.round(score)));

  let rhythmStatus: 'natural' | 'attention' | 'robotic' = 'natural';
  let rhythmLabel = 'Soa natural';
  let nextTierHint = 'Ótimo ritmo. Faça um último teste lendo em voz alta.';

  if (score < 50) {
    rhythmStatus = 'robotic';
    rhythmLabel = 'Soa robótico';
    nextTierHint = `Faltam ${50 - score} pontos para sair da faixa robótica: corte os clichês marcados e varie o tamanho das frases.`;
  } else if (score < 75) {
    rhythmStatus = 'attention';
    rhythmLabel = 'Precisa de ajuste fino';
    nextTierHint = `Faltam ${75 - score} pontos para a faixa natural (75–100): troque os conectores marcados e quebre frases longas.`;
  }

  const advice: string[] = [];
  if (sentences.length >= 3 && stdDev < 3.5) {
    advice.push(
      'As frases têm quase o mesmo comprimento. Quebre uma frase longa em duas curtas para criar respiro.'
    );
  }
  if (avgWords > 24) {
    advice.push(
      'A média de palavras por frase está alta. Traga a ideia principal para uma frase de até 14 palavras.'
    );
  }
  if (totalHits > 0) {
    advice.push(
      'Há expressões típicas de texto automático. Clique nos termos destacados para aplicar uma troca direta.'
    );
  }
  if (advice.length === 0 && sentences.length > 0) {
    advice.push(
      'O ritmo está natural e sem clichês óbvios. Leia em voz alta para confirmar as pausas.'
    );
  }

  return {
    sentences,
    wordCount,
    estimatedTokens,
    avgWords: Math.round(avgWords * 10) / 10,
    minWords,
    maxWords,
    variationSpread,
    score,
    rhythmLabel,
    rhythmStatus,
    nextTierHint,
    hits,
    totalHits,
    uniqueHits,
    safeFixCount,
    advice,
  };
}
