'use client';

import { useEffect, useMemo, useState } from 'react';
import type { TDadosFiltrados, TipoFunilFiltro } from '../Funnel-Chart-Bars/useFunnelChartBars';

export type { TDadosFiltrados, TipoFunilFiltro };

export type LineChartDataset = {
  label: string;
  data: number[];
  color: string;
  fill?: boolean;
  yAxisID?: 'y' | 'y1';
};

const LINE_COLORS = ['#00b8cf', '#6d4aff', '#153a73', '#00a85a', '#c77a00'];

const MONTHS_SHORT_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function ddMmYyyyToNumber(dateStr: string): number {
  const [day, month, year] = dateStr.split(/[-/]/).map(Number);
  if (!day || !month || !year) return 0;
  return year * 10000 + month * 100 + day;
}

function formatAxisDateLabel(dateStr: string): string {
  const [day, month] = dateStr.split(/[-/]/);
  const monthIdx = Number(month) - 1;
  const monthLabel = MONTHS_SHORT_PT[monthIdx] ?? month;
  return `${day} ${monthLabel}`;
}

const STORAGE_KEY = 'selectedFilter_FUNNEL';
const FILTER_CHANGE_EVENT = 'selectedFilter_FUNNEL_change';
const VALID_FILTERS: TipoFunilFiltro[] = ['Select Comprar', 'Leilão Comprar', 'Vender'];

function isValidFilter(value: string | null): value is TipoFunilFiltro {
  return value !== null && VALID_FILTERS.includes(value as TipoFunilFiltro);
}

export function useLineChart(
  dadosFiltradosPorPeriodo: TDadosFiltrados[],
  defaultFilter: TipoFunilFiltro = 'Select Comprar',
) {
  const [activeFilter, setActiveFilter] = useState<TipoFunilFiltro>(defaultFilter);

  useEffect(() => {
    const syncFromStorage = () => {
      const savedFilter = localStorage.getItem(STORAGE_KEY);
      if (isValidFilter(savedFilter)) {
        setActiveFilter(savedFilter);
      }
    };

    syncFromStorage();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(FILTER_CHANGE_EVENT, syncFromStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(FILTER_CHANGE_EVENT, syncFromStorage);
    };
  }, []);

  const { labels, datasets } = useMemo(() => {
    if (!dadosFiltradosPorPeriodo || dadosFiltradosPorPeriodo.length === 0) {
      return { labels: [] as string[], datasets: [] as LineChartDataset[] };
    }

    const diasOrdenados = [...dadosFiltradosPorPeriodo].sort(
      (a, b) => ddMmYyyyToNumber(a.date) - ddMmYyyyToNumber(b.date),
    );

    let maxOrdemFunil = -Infinity;
    for (const dia of diasOrdenados) {
      const funilSelecionado = dia.funis.find((f) => f.tpFunil === activeFilter);
      if (!funilSelecionado) continue;

      for (const etapa of funilSelecionado.etapas) {
        if (etapa.ordemFunil > maxOrdemFunil) {
          maxOrdemFunil = etapa.ordemFunil;
        }
      }
    }

    if (maxOrdemFunil === -Infinity) {
      return { labels: [] as string[], datasets: [] as LineChartDataset[] };
    }

    const stepNamesSet = new Set<string>();
    for (const dia of diasOrdenados) {
      const funilSelecionado = dia.funis.find((f) => f.tpFunil === activeFilter);
      if (!funilSelecionado) continue;

      for (const etapa of funilSelecionado.etapas) {
        if (etapa.ordemFunil === maxOrdemFunil) {
          stepNamesSet.add(etapa.stepName);
        }
      }
    }

    const stepsMaiorOrdem = Array.from(stepNamesSet);
    const xLabels = diasOrdenados.map((dia) => formatAxisDateLabel(dia.date));

    const lineDatasets: LineChartDataset[] = stepsMaiorOrdem.map((stepName, index) => {
      const data = diasOrdenados.map((dia) => {
        const funilSelecionado = dia.funis.find((f) => f.tpFunil === activeFilter);
        if (!funilSelecionado) return 0;

        return funilSelecionado.etapas
          .filter((etapa) => etapa.ordemFunil === maxOrdemFunil && etapa.stepName === stepName)
          .reduce((acc, etapa) => acc + etapa.totalUsers, 0);
      });

      return {
        label: stepName,
        data,
        color: LINE_COLORS[index % LINE_COLORS.length],
        fill: index === 0,
        yAxisID: 'y',
      };
    });

    return { labels: xLabels, datasets: lineDatasets };
  }, [dadosFiltradosPorPeriodo, activeFilter]);

  const handleFilterClick = (filter: TipoFunilFiltro) => {
    setActiveFilter(filter);
    localStorage.setItem(STORAGE_KEY, filter);
    window.dispatchEvent(new Event(FILTER_CHANGE_EVENT));
  };

  return {
    activeFilter,
    labels,
    datasets,
    handleFilterClick,
  };
}
