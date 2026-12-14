'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

import { CardWrapper } from '@/components/layout/page-header';
import { Filter } from 'lucide-react';
import { formatNumberFull, formatPercentage } from '@/lib/utils/formatters';
import {
  useFunnelChartBars,
  type TDadosFiltrados,
  type TDadosFiltradosNormalizados,
  type TFiltroProps,
  type TFunilProps,
  type TFunnelRow,
} from './useFunnelChartBars';

type FunnelChartWithBarsProps = {
  dadosFiltradosPorPeriodo: TDadosFiltrados[];
  title: string;
  hasFilter?: boolean;
};

interface StageBarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  background?: { width?: number };
  payload?: TFunnelRow;
  globalMaxValue?: number;
}

function CenteredFunnelCardShape({
  y = 0,
  width = 0,
  height = 0,
  background,
  payload,
  globalMaxValue = 1,
}: StageBarShapeProps) {
  const items = payload?.items ?? [];
  if (items.length === 0) return null;

  const totalWidth = background?.width ?? width;
  const gap = 4;
  const count = items.length;
  const slotWidth = (totalWidth - gap * (count - 1)) / count;
  const safeMax = globalMaxValue > 0 ? globalMaxValue : 1;
  const minReadableWidth = Math.min(slotWidth, 160);

  const cardWidths = items.map((item) => {
    const ratio = Math.max(0, Math.min(1, item.value / safeMax));
    const scaledRatio = Math.sqrt(ratio);
    const idealWidth = minReadableWidth + (totalWidth - minReadableWidth) * scaledRatio;
    return Math.min(slotWidth, idealWidth);
  });

  const centerX = totalWidth / 2;
  const mid = Math.floor(count / 2);
  const leftSideWidth =
    count % 2 === 0
      ? cardWidths.slice(0, mid).reduce((acc, w) => acc + w, 0) + (mid - 1) * gap + gap / 2
      : cardWidths.slice(0, mid).reduce((acc, w) => acc + w, 0) + mid * gap + cardWidths[mid] / 2;

  const groupStartX = centerX - leftSideWidth;

  return (
    <g>
      <defs>
        <linearGradient id='funnelCardGrad' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#00b8cf' stopOpacity={0.13} />
          <stop offset='100%' stopColor='#00b8cf' stopOpacity={0.06} />
        </linearGradient>
      </defs>

      {items.map((item, index) => {
        const cardWidth = cardWidths[index];
        const offsetX = cardWidths.slice(0, index).reduce((acc, w) => acc + w + gap, 0);
        const cardX = groupStartX + offsetX;

        return (
          <g key={`${payload?.ordemFunil}-${item.label}`}>
            <rect
              x={cardX}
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
              x={cardX + 18}
              y={y + 22}
              fill='#6c7685'
              fontSize={11}
              fontWeight={700}
              style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}
            >
              {item.label}
            </text>

            <text x={cardX + 18} y={y + 46} fill='#0b1f3a' fontSize={20} fontWeight={900}>
              {formatNumberFull(item.value)}
            </text>

            <text
              x={cardX + cardWidth - 18}
              y={y + 44}
              textAnchor='end'
              fill='#007791'
              fontSize={12}
              fontWeight={800}
            >
              {formatPercentage(item.percentualAnterior)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function FunnelChartBars({
  dadosFiltradosPorPeriodo,
  title,
  hasFilter = true,
}: FunnelChartWithBarsProps) {
  const { mounted, activeFilter, groupedRows, globalMaxValue, height, handleFilterClick } =
    useFunnelChartBars(dadosFiltradosPorPeriodo);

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

            <button
              type='button'
              onClick={() => handleFilterClick('Vender')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'Vender'
                  ? 'bg-[#0b1f3a] text-white'
                  : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
              }`}
            >
              Vender
            </button>
          </div>
        )}
      </div>

      <div style={{ height }} className='w-full select-none'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={groupedRows} layout='vertical' margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
            <XAxis type='number' hide domain={[0, 'dataMax']} />
            <YAxis type='category' dataKey='ordemFunil' hide />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as TFunnelRow;
                return (
                  <div className='rounded-xl border border-[#dfe6ee] bg-white px-3 py-2 shadow-sm text-xs'>
                    {row.items.map((item) => (
                      <div key={item.label} className='flex items-center justify-between gap-4 py-0.5'>
                        <span className='font-bold text-[#6c7685]'>{item.label}</span>
                        <span className='font-black text-[#0b1f3a]'>{formatNumberFull(item.value)}</span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            <Bar
              dataKey='maxValue'
              barSize={58}
              background={{ fill: 'transparent' }}
              shape={<CenteredFunnelCardShape globalMaxValue={globalMaxValue} />}
              isAnimationActive
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardWrapper>
  );
}
