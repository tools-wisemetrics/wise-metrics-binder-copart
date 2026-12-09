'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { CardWrapper } from '@/components/layout/page-header';
import { Filter } from 'lucide-react';

import { formatNumberFull, formatPercentage } from '@/lib/utils/formatters';

const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

type FunnelStageBar = {
  label: string;
  value: number;
  shareOfTop?: number;
  description?: string;
};

type FunnelChartWithBarsProps = {
  stages: FunnelStageBar[];
  title: string;
  hasFilter?: boolean;
};

interface StageBarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  background?: { width?: number };
  payload?: FunnelStageBar;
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

export function FunnelChartWithBars({ stages, title, hasFilter = true }: FunnelChartWithBarsProps) {
  const mounted = useSyncExternalStore(subscribeToMount, getMountedSnapshot, getServerSnapshot);
  const [activeFilter, setInternalFilter] = useState('opcao1');

  const chartData = useMemo<FunnelStageBar[]>(() => {
    if (!stages || stages.length === 0) return [];
    const topValue = stages[0]?.value > 0 ? stages[0].value : 1;

    return stages.map((stage) => ({
      ...stage,
      shareOfTop: (stage.value / topValue) * 100,
    }));
  }, [stages]);

  const height = Math.max(chartData.length * 76, 160);

  if (!mounted) {
    return (
      <CardWrapper>
        <div style={{ height }} className='w-full rounded-xl bg-[#f4f7fb] animate-pulse' />
      </CardWrapper>
    );
  }

  const handleFilterClick = (filter: string) => {
    setInternalFilter(filter);
  };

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
              onClick={() => handleFilterClick('opcao1')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'opcao1'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
              }`}
            >
              Filtro 1
            </button>

            <button
              type='button'
              onClick={() => handleFilterClick('opcao2')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'opcao2'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
              }`}
            >
              Filtro 2
            </button>
          </div>
        )}
      </div>

      <div style={{ height }} className='w-full select-none'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={chartData} layout='vertical' margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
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
