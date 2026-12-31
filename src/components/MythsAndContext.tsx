import React, { useMemo, useState } from 'react';
import {
  MYTHS,
  MODEL_LABELS,
  MODEL_MATRIX,
  ModelType,
} from '../data/promptStudyData';

interface MythsAndContextProps {
  modelType: ModelType;
  onModelChange: (next: ModelType) => void;
}

export const MythsAndContext: React.FC<MythsAndContextProps> = ({
  modelType,
  onModelChange,
}) => {
  const [noiseLevel, setNoiseLevel] = useState<number>(35);

  const curveData = useMemo(() => {
    const n = noiseLevel / 100;
    const middleDip = 88 - n * 58;
    const startScore = 96 - n * 10;
    const endScore = 94 - n * 8;
    const midLeft = Math.round(startScore - (startScore - middleDip) * 0.55);
    const midRight = Math.round(endScore - (endScore - middleDip) * 0.52);

    const points = [
      { x: 40, y: startScore, label: 'Início' },
      { x: 150, y: midLeft, label: '25%' },
      { x: 260, y: middleDip, label: 'Meio' },
      { x: 370, y: midRight, label: '75%' },
      { x: 480, y: endScore, label: 'Fim' },
    ];

    const toSvgY = (score: number) => 190 - (score / 100) * 155;
    const pathD = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${toSvgY(p.y).toFixed(1)}`)
      .join(' ');

    const areaD = `${pathD} L 480 190 L 40 190 Z`;

    return {
      points,
      toSvgY,
      pathD,
      areaD,
      middleScore: Math.round(middleDip),
      startScore: Math.round(startScore),
      endScore: Math.round(endScore),
      riskLabel:
        noiseLevel <= 25
          ? 'Contexto curado — atenção preservada'
          : noiseLevel <= 60
            ? 'Ruído moderado — regras no meio perdem força'
            : 'Janela saturada — alto risco de instrução ignorada',
    };
  }, [noiseLevel]);

  const orderedModels: ModelType[] = [
    modelType,
    ...(['padrao', 'raciocinio', 'agente'] as ModelType[]).filter(
      (m) => m !== modelType
    ),
  ];

  return (
    <section
      id="o-que-mudou"
      className="max-w-[1200px] mx-auto px-6 py-20 border-t border-[#E2E6EC] scroll-mt-20"
    >
      <div className="max-w-2xl mb-12">
        <p className="text-sm font-medium text-[#1D4ED8] mb-2">
          05. O que mudou na prática
        </p>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#0F172A] text-balance">
          Velhos truques que já atrapalham mais do que ajudam
        </h2>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start mb-16">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Efeito “perdido no meio” da janela de contexto
            </h3>
            <span className="font-mono text-xs text-[#64748B] tabular-nums">
              Valores ilustrativos
            </span>
          </div>
          <p className="text-sm text-[#475569] leading-relaxed mb-6">
            Mesmo com janelas grandes, excesso de texto irrelevante reduz a
            atenção às instruções escondidas no centro do prompt. Ajuste o
            volume de ruído para visualizar onde colocar regras críticas.
          </p>

          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <label
                htmlFor="noise-slider"
                className="font-medium text-[#0F172A]"
              >
                Volume de contexto irrelevante / ruído
              </label>
              <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
                {noiseLevel}%
              </span>
            </div>
            <input
              id="noise-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={noiseLevel}
              aria-valuetext={`${noiseLevel}% de ruído — ${curveData.riskLabel}`}
              onChange={(e) => setNoiseLevel(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
            <div className="flex justify-between text-xs text-[#64748B] mt-1">
              <span>0% (só o essencial)</span>
              <span>50% (histórico misturado)</span>
              <span>100% (tudo colado sem curadoria)</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 520 220"
              className="w-full h-auto max-w-full"
              role="img"
              aria-label="Curva ilustrativa mostrando perda de atenção no meio do prompt quando há muito texto irrelevante"
            >
              {[25, 50, 75, 100].map((tick) => {
                const y = curveData.toSvgY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1="40"
                      y1={y}
                      x2="480"
                      y2={y}
                      stroke="#E2E6EC"
                      strokeDasharray={tick === 50 ? '4 4' : undefined}
                    />
                    <text
                      x="32"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#64748B] text-[10px] font-mono"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              <path d={curveData.areaD} fill="#1D4ED8" fillOpacity="0.08" />
              <path
                d={curveData.pathD}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {curveData.points.map((p, i) => {
                const cy = curveData.toSvgY(p.y);
                const isMid = i === 2;
                return (
                  <g key={p.label}>
                    <circle
                      cx={p.x}
                      cy={cy}
                      r={isMid ? 5.5 : 4}
                      fill={isMid && noiseLevel > 60 ? '#BE123C' : '#1D4ED8'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={cy - 10}
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-semibold ${
                        isMid && noiseLevel > 60
                          ? 'fill-[#BE123C]'
                          : 'fill-[#0F172A]'
                      }`}
                    >
                      {Math.round(p.y)}%
                    </text>
                    <text
                      x={p.x}
                      y="210"
                      textAnchor="middle"
                      className="fill-[#64748B] text-[11px]"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            className="mt-4 pt-4 border-t border-[#E2E6EC] flex flex-wrap items-center justify-between gap-2 text-xs"
            aria-live="polite"
          >
            <span
              className={`font-semibold ${
                noiseLevel <= 25
                  ? 'text-[#047857]'
                  : noiseLevel <= 60
                    ? 'text-[#B45309]'
                    : 'text-[#BE123C]'
              }`}
            >
              {curveData.riskLabel}
            </span>
            <span className="text-[#64748B] font-mono tabular-nums">
              Ilustrativo: Início {curveData.startScore}% · Meio{' '}
              {curveData.middleScore}% · Fim {curveData.endScore}%
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
          <div>
            <h3 className="text-xl font-semibold text-[#0F172A] mb-3">
              Regra prática de posicionamento
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed mb-5">
              Em prompts extensos com documentos ou código, a ordem das
              informações ajuda o modelo a obedecer às suas restrições:
            </p>
            <ol className="space-y-4 text-sm">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                  01
                </span>
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Início: objetivo e regras invioláveis
                  </p>
                  <p className="text-[#64748B] text-xs mt-0.5 leading-relaxed">
                    Dá ao modelo o quadro mental certo antes de ler os dados.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                  02
                </span>
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Meio: dados brutos em tags delimitadas
                  </p>
                  <p className="text-[#64748B] text-xs mt-0.5 leading-relaxed">
                    Separe cada fonte em blocos distintos e corte trechos sem
                    relação com a pergunta.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                  03
                </span>
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Fim: contrato de saída e verificação
                  </p>
                  <p className="text-[#64748B] text-xs mt-0.5 leading-relaxed">
                    Relembre formato exato, limite de tamanho e o que fazer se
                    faltar informação.
                  </p>
                </div>
              </li>
            </ol>
          </div>
          <p className="text-xs text-[#64748B] pt-4 border-t border-[#E2E6EC] leading-relaxed">
            Dica para conversas longas: quando um chat acumula tentativas
            erradas, abra uma nova sessão resumindo só o estado correto e as
            decisões já validadas.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {MYTHS.map((item) => (
          <article
            key={item.id}
            className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col gap-3"
          >
            <p className="text-xs text-[#64748B] font-mono tabular-nums">
              Mito · {item.eraOld}
            </p>
            <h3 className="text-lg font-semibold text-[#0F172A] leading-snug">
              {item.myth}
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed flex-1">
              {item.reality}
            </p>
            <div className="pt-3 border-t border-[#E2E6EC] space-y-2 text-xs">
              <p className="text-[#64748B]">
                <strong className="text-[#0F172A] font-medium">
                  Ainda vale?{' '}
                </strong>
                {item.whenStillApplies}
              </p>
              <p className="text-[#1E40AF]">
                <strong className="font-semibold">Faça em vez disso: </strong>
                {item.recommendation}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E2E6EC] flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Resumo comparativo por tipo de modelo
            </h3>
            <p className="text-sm text-[#475569] mt-1">
              A coluna destacada acompanha o modelo selecionado no topo da
              página.
            </p>
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EC] bg-[#FAFBFC] text-xs text-[#475569]">
                <th className="py-3.5 px-6 font-semibold">Dimensão</th>
                {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                  (col) => {
                    const isSelected = modelType === col;
                    return (
                      <th
                        key={col}
                        className={`py-3.5 px-6 font-semibold ${
                          isSelected
                            ? 'bg-[#EFF6FF] text-[#1E40AF]'
                            : 'text-[#475569]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onModelChange(col)}
                          className="cursor-pointer hover:underline text-left"
                        >
                          {MODEL_LABELS[col].name}
                          {isSelected ? ' (selecionado)' : ''}
                        </button>
                      </th>
                    );
                  }
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC]">
              {MODEL_MATRIX.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="py-4 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                    {row.dimension}
                  </td>
                  {(['padrao', 'raciocinio', 'agente'] as ModelType[]).map(
                    (col) => {
                      const isSelected = modelType === col;
                      return (
                        <td
                          key={col}
                          className={`py-4 px-6 leading-relaxed ${
                            isSelected
                              ? 'bg-[#EFF6FF]/60 text-[#0F172A] font-medium'
                              : 'text-[#475569]'
                          }`}
                        >
                          {row[col]}
                        </td>
                      );
                    }
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-[#E2E6EC]">
          {orderedModels.map((m) => {
            const isSelected = modelType === m;
            return (
              <div
                key={m}
                className={`p-5 ${isSelected ? 'bg-[#EFF6FF]/40' : 'bg-white'}`}
              >
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h4 className="font-sans text-base font-semibold text-[#0F172A]">
                    {MODEL_LABELS[m].name}
                  </h4>
                  {isSelected && (
                    <span className="text-xs font-medium text-[#1D4ED8]">
                      Selecionado
                    </span>
                  )}
                </div>
                <dl className="space-y-3 text-xs">
                  {MODEL_MATRIX.map((row) => (
                    <div key={row.dimension}>
                      <dt className="font-semibold text-[#0F172A]">
                        {row.dimension}
                      </dt>
                      <dd className="text-[#475569] mt-0.5 leading-relaxed">
                        {row[m]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
