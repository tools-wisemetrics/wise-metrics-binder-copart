'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { useFunnel } from '@/hooks/useFunnel';

import { PageContent, SectionTitle } from '@/components/layout/page-header';
import { FunnelChartWithBars } from '@/components/charts/funnel-chart-with-bars';
import { FilterDateRange } from '@/components/filters/filter-date-range';

type FunnelStageBar = {
  label: string;
  value: number;
  shareOfTop?: number;
  description?: string;
};

const funnelStages: FunnelStageBar[] = [
  {
    label: 'Impressões',
    value: 125000,
    description: 'Total de exibições em mídia paga',
  },
  {
    label: 'Cadastros',
    value: 4120,
    description: 'Leads cadastrados na plataforma',
  },
  {
    label: 'Habilitados',
    value: 1650,
    description: 'Usuários aptos para dar lances',
  },
  {
    label: 'Sessões',
    value: 39200,
    description: 'Usuários que chegaram ao site',
  },
  {
    label: 'Cliques',
    value: 48500,
    description: 'CTR médio das campanhas',
  },
  {
    label: 'Conversões',
    value: 800,
    description: 'Usuários que completaram a ação desejada',
  },
];

type EtapaTipoFunil = {
  ordemFunil: number;
  stepName: string;
  totalUsers: number;
};

type TipoFunil = {
  tpFunil: string;
  etapas: EtapaTipoFunil[];
};

interface DadosFiltrados {
  date: string; // "DD-MM-YYYY"
  funis: TipoFunil[];
}

// Converte "DD-MM-YYYY" -> 20260602 (número YYYYMMDD, sem fuso horário)
function ddMmYyyyToNumber(dateStr: string): number {
  const [day, month, year] = dateStr.split('-').map(Number);
  return year * 10000 + month * 100 + day;
}

function filtrarFunilPorPeriodo(
  dados: DadosFiltrados[],
  dataInicial?: string,
  dataFinal?: string,
): DadosFiltrados[] {
  const inicio = dataInicial ? ddMmYyyyToNumber(dataInicial) : -Infinity;
  const fim = dataFinal ? ddMmYyyyToNumber(dataFinal) : Infinity;

  return dados.filter((item) => {
    const atual = ddMmYyyyToNumber(item.date);
    return atual >= inicio && atual <= fim;
  });
}

function sortFunnelStagesDesc(stages: FunnelStageBar[]): FunnelStageBar[] {
  return [...stages].sort((a, b) => b.value - a.value);
}

const Funnel = () => {
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [startDate, setStartDate] = useState('01/08/2026');
  const [endDate, setEndDate] = useState('31/08/2026');

  const sortedFunnelStages = sortFunnelStagesDesc(funnelStages);

  const { rawSnapshot } = useFunnel();

  const sortedFunnelStages02 = filtrarFunilPorPeriodo(rawSnapshot, '01-06-2026', '05-06-2026');

  useEffect(() => {
    console.log('Pacing loaded   ==========> ', sortedFunnelStages02);
  }, []);

  useEffect(() => {
    const selectedYear = localStorage.getItem('selectedYear');
    if (selectedYear) {
      console.log('Selected year from localStorage:', selectedYear);
    }
  }, []);

  return (
    <>
      <FilterDateRange
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
      />
      <PageContent>
        <div className='flex items-center justify-between mb-8'>
          <div>
            <h2 className='text-xl font-black tracking-tight text-[#0b1f3a] border-b-2 border-[#00b8cf]'>
              Funil Leilão
            </h2>
          </div>
          <div className='bg-[#e8f8ef] px-3 py-1.5 rounded-xl border border-[#00a85a]/30 flex items-center gap-2'>
            <CheckCircle2 className='w-5 h-5 text-[#007342]' />
            <span className='font-semibold text-[#007342] mt-0.5'>Ano de {selectedYear}</span>
          </div>
        </div>

        <div className='mb-12'></div>

        <FunnelChartWithBars
          sortedFunnelStages02={sortedFunnelStages02}
          title='Funil Leilão'
          hasFilter={true}
        />
      </PageContent>
    </>
  );
};
export default Funnel;
