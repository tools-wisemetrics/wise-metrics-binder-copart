'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { CardWrapper } from '@/components/layout/page-header';
import { Filter } from 'lucide-react';

import { formatNumberFull, formatPercentage } from '@/lib/utils/formatters';

const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

export type TipoFunilFiltro = 'Select Comprar' | 'Leilão Comprar' | 'Vender';

export type TFunilProps = {
  ordemFunil: number;
  stepName: string;
  totalUsers: number;
};

export type TFiltroProps = {
  tpFunil: TipoFunilFiltro | string;
  etapas: TFunilProps[];
};

export interface TDadosFiltrados {
  date: string;
  funis: TFiltroProps[];
}

export interface TDadosFiltradosNormalizados {
  label: string;
  value: number;
  shareOfTop: number;
  description?: string;
}

type FunnelChartWithBarsProps = {
  sortedFunnelStages02: TDadosFiltrados[];
  title: string;
  hasFilter?: boolean;
};

interface StageBarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  background?: { width?: number };
  payload?: TDadosFiltradosNormalizados;
}

function CenteredFunnelCardShape({ y = 0, width = 0, height = 0, background, payload }: StageBarShapeProps) {
  const totalWidth = background?.width ?? width;
  const cardWidth = Math.max(width, totalWidth * 0.3);
  const centeredX = (totalWidth - cardWidth) / 2;

  return (
    <g>
      <defs>
        <linearGradient id='funnelCardGrad' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#00b8cf' stopOpacity={0.13} />
          <stop offset='100%' stopColor='#00b8cf' stopOpacity={0.06} />
        </linearGradient>
      </defs>
      <rect
        x={centeredX}
        y={y}
        width={cardWidth}
        height={height}
        rx={12}
        ry={12}
        fill='url(#funnelCardGrad)'
        stroke='#00b8cf'
        strokeOpacity={0.35}
        strokeWidth={1.5}
      />

      <text
        x={centeredX + 18}
        y={y + 22}
        fill='#6c7685'
        fontSize={11}
        fontWeight={700}
        style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}
      >
        {payload?.label}
      </text>

      <text x={centeredX + 18} y={y + 46} fill='#0b1f3a' fontSize={20} fontWeight={900}>
        {formatNumberFull(payload?.value ?? 0)}
      </text>

      <text
        x={centeredX + cardWidth - 18}
        y={y + 44}
        textAnchor='end'
        fill='#007791'
        fontSize={12}
        fontWeight={800}
      >
        {formatPercentage(payload?.shareOfTop ?? 0)}
      </text>
    </g>
  );
}

export function FunnelChartWithBars({
  sortedFunnelStages02,
  title,
  hasFilter = true,
}: FunnelChartWithBarsProps) {
  const mounted = useSyncExternalStore(subscribeToMount, getMountedSnapshot, getServerSnapshot);
  const [activeFilter, setInternalFilter] = useState<TipoFunilFiltro>('Select Comprar');

  const [filteredData, setFilteredData] = useState<TDadosFiltradosNormalizados[] | []>([]);

  const height = Math.max(filteredData.length * 76, 160);

  const handleFilterClick = (filter: TipoFunilFiltro) => {
    setInternalFilter(filter);
  };

  const filtrarPorTipoFunil = (dados: TDadosFiltrados[], activeFilter: TipoFunilFiltro) => {
    return dados
      .map((dia) => {
        const etapasDoFiltro = dia.funis.filter((funil) => funil.tpFunil === activeFilter);

        return {
          data: etapasDoFiltro,
        };
      })
      .filter((item) => item.data.length > 0)
      .flatMap((item) => item.data);
  };

  const somarPorStepName = (etapas: TFunilProps[]): TFunilProps[] => {
    const mapa = new Map();

    for (const etapa of etapas) {
      const atual = mapa.get(etapa.stepName);

      if (atual) {
        atual.totalUsers += etapa.totalUsers;
      } else {
        mapa.set(etapa.stepName, {
          stepName: etapa.stepName,
          totalUsers: etapa.totalUsers,
          ordemFunil: etapa.ordemFunil,
        });
      }
    }

    return Array.from(mapa.values()).sort((a, b) => a.ordemFunil - b.ordemFunil);
  };

  const normalizarDados = (totalFilteredData: TFunilProps[]): TDadosFiltradosNormalizados[] => {
    return totalFilteredData.map((item) => ({
      label: item.stepName,
      value: item.totalUsers,
      shareOfTop: item.ordemFunil,
      description: item.stepName,
    }));
  };

  useEffect(() => {
    const dadosFiltrados = filtrarPorTipoFunil(sortedFunnelStages02, activeFilter);
    const dadosFiltradosSomados = somarPorStepName(dadosFiltrados.flatMap((item) => item.etapas ?? []));
    const dadosFiltradosNormalizados = normalizarDados(dadosFiltradosSomados);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredData(dadosFiltradosNormalizados);

    console.log('DADOS FILTRADOS   ==> ', dadosFiltrados);
    console.log('DADOS SOMADOS  ==>', dadosFiltradosSomados);
    console.log('DADOS NORMALIZADOS  ==>', dadosFiltradosNormalizados);
  }, [activeFilter]);

  if (!mounted) {
    return (
      <CardWrapper>
        <div style={{ height }} className='w-full rounded-xl bg-[#f4f7fb] animate-pulse' />
      </CardWrapper>
    );
  }

  return (
    <CardWrapper>
      <div className='flex flex-wrap items-center justify-between gap-4 mb-4 pb-3 border-b border-[#dfe6ee]'>
        <div>
          <div className='flex items-center gap-2'>
            <Filter className='w-4 h-4 text-[#00b8cf]' />
            <h3 className='text-sm font-black text-[#0b1f3a]'>{title}</h3>
          </div>
        </div>

        {/* Texto + 2 botões alinhados à direita */}
        {hasFilter && (
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-xs font-bold text-[#6c7685] mr-1'>Selecione o filtro</span>

            <button
              type='button'
              onClick={() => handleFilterClick('Select Comprar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'Select Comprar'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
              }`}
            >
              Select Comprar
            </button>

            <button
              type='button'
              onClick={() => handleFilterClick('Leilão Comprar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'Leilão Comprar'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
              }`}
            >
              Leilão Comprar
            </button>
          </div>
        )}
      </div>

      <div style={{ height }} className='w-full select-none'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={filteredData} layout='vertical' margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
            <XAxis type='number' hide domain={[0, 'dataMax']} />
            <YAxis type='category' dataKey='label' hide />
            <Tooltip cursor={false} formatter={(val) => [formatNumberFull(Number(val ?? 0)), 'Volume']} />
            <Bar
              dataKey='value'
              barSize={58}
              background={{ fill: 'transparent' }}
              shape={<CenteredFunnelCardShape />}
              isAnimationActive
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardWrapper>
  );
}
