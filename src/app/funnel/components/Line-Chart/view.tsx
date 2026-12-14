'use client';

import { TrendingUp } from 'lucide-react';
import { CardWrapper } from '@/components/layout/page-header';
import { LineChart } from '@/components/charts/line-chart';
import { useLineChart, type TDadosFiltrados, type TipoFunilFiltro } from './useLineChart';

type FunnelLineChartProps = {
  dadosFiltradosPorPeriodo: TDadosFiltrados[];
  title?: string;
  hasFilter?: boolean;
  defaultFilter?: TipoFunilFiltro;
  height?: number;
};

const FILTER_OPTIONS: TipoFunilFiltro[] = ['Select Comprar', 'Leilão Comprar', 'Vender'];

export function FunnelLineChart({
  dadosFiltradosPorPeriodo,
  title = 'Evolução Diária',
  hasFilter = true,
  defaultFilter = 'Select Comprar',
  height = 300,
}: FunnelLineChartProps) {
  const { activeFilter, labels, datasets, handleFilterClick } = useLineChart(
    dadosFiltradosPorPeriodo,
    defaultFilter,
  );

  return (
    <CardWrapper>
      <div className='flex flex-wrap items-center justify-between gap-4 mb-4 pb-3 border-b border-[#dfe6ee]'>
        <div className='flex items-center gap-2'>
          <TrendingUp className='w-4 h-4 text-[#00b8cf]' />
          <h3 className='text-sm font-black text-[#0b1f3a]'>{title}</h3>
        </div>

        {hasFilter && (
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-xs font-bold text-[#6c7685] mr-1'>Selecione o filtro</span>
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option}
                type='button'
                onClick={() => handleFilterClick(option)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeFilter === option
                    ? 'bg-[#0b1f3a] text-white'
                    : 'bg-[#f4f7fb] text-[#4a6080] border border-[#dfe6ee] hover:border-[#00b8cf]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      {labels.length === 0 || datasets.length === 0 ? (
        <div
          style={{ height }}
          className='flex items-center justify-center rounded-xl bg-[#f4f7fb] text-sm font-semibold text-[#6c7685]'
        >
          Sem dados para o período e filtro selecionados.
        </div>
      ) : (
        <LineChart
          labels={labels}
          datasets={datasets}
          yLabel='Usuários (totalUsers)'
          valueFormatter='compact'
          height={height}
        />
      )}
    </CardWrapper>
  );
}
