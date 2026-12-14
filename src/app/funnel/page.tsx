'use client';
import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { PageContent, SectionTitle } from '@/components/layout/page-header';
import { FilterDateRange } from '@/components/filters/filter-date-range';
import { FunnelChartBars } from './components/Funnel-Chart-Bars/view';
import { FunnelLineChart } from './components/Line-Chart/view';
import snapshotJson from '../../lib/data/raw-snapshot.json';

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
  const [day, month, year] = dateStr.split(/[-/]/).map(Number);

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

const Funnel = () => {
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [startDate, setStartDate] = useState('01/12/2026');
  const [endDate, setEndDate] = useState('31/12/2026');

  const rawSnapshot = snapshotJson.funil_ga4;

  const dataFilteredByPeriod = useMemo(
    () => filtrarFunilPorPeriodo(rawSnapshot, startDate, endDate),
    [rawSnapshot, startDate, endDate],
  );

  useEffect(() => {
    const selectedYear = localStorage.getItem('selectedYear');
    if (selectedYear) {
      console.log('YEAR STORAGE   ==> ', selectedYear);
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

        <div className='grid grid-cols-2 gap-6'>
          <FunnelChartBars
            dadosFiltradosPorPeriodo={dataFilteredByPeriod}
            title='Funil Leilão'
            hasFilter={true}
          />

          <FunnelLineChart
            dadosFiltradosPorPeriodo={dataFilteredByPeriod}
            title='Evolução Diária'
            hasFilter={false}
          />
        </div>
      </PageContent>
    </>
  );
};
export default Funnel;
