'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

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
  ordemFunil: number;
  percentualAnterior: number;
  description?: string;
}

export interface TFunnelRow {
  ordemFunil: number;
  maxValue: number;
  items: TDadosFiltradosNormalizados[];
}

function filtrarPorTipoFunil(dados: TDadosFiltrados[], activeFilter: TipoFunilFiltro) {
  return dados
    .map((dia) => ({
      data: dia.funis.filter((funil) => funil.tpFunil === activeFilter),
    }))
    .filter((item) => item.data.length > 0)
    .flatMap((item) => item.data);
}

function somarPorStepName(etapas: TFunilProps[]): TFunilProps[] {
  const mapa = new Map<string, TFunilProps>();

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
}

function normalizarDados(totalFilteredData: TFunilProps[]): TDadosFiltradosNormalizados[] {
  return totalFilteredData.map((item) => ({
    label: item.stepName,
    value: item.totalUsers,
    ordemFunil: item.ordemFunil,
    percentualAnterior: 0,
    description: item.stepName,
  }));
}

function calcularPorcentagemEmRelacaoAoAnterior(
  etapas: TDadosFiltradosNormalizados[],
): TDadosFiltradosNormalizados[] {
  if (!etapas || etapas.length === 0) return [];

  const totaisPorOrdem = new Map<number, number>();
  for (const etapa of etapas) {
    const somaAtual = totaisPorOrdem.get(etapa.ordemFunil) ?? 0;
    totaisPorOrdem.set(etapa.ordemFunil, somaAtual + etapa.value);
  }

  const ordensUnicas = Array.from(totaisPorOrdem.keys()).sort((a, b) => a - b);
  const primeiraOrdem = ordensUnicas[0];

  return etapas.map((etapa) => {
    if (etapa.ordemFunil === primeiraOrdem) {
      return {
        ...etapa,
        percentualAnterior: 100,
      };
    }

    const indiceOrdemAtual = ordensUnicas.indexOf(etapa.ordemFunil);
    const ordemAnterior = indiceOrdemAtual > 0 ? ordensUnicas[indiceOrdemAtual - 1] : undefined;
    const totalOrdemAnterior = ordemAnterior !== undefined ? (totaisPorOrdem.get(ordemAnterior) ?? 0) : 0;

    const percentualAnterior = totalOrdemAnterior > 0 ? (etapa.value / totalOrdemAnterior) * 100 : 0;

    return {
      ...etapa,
      percentualAnterior,
    };
  });
}

function agruparPorOrdemFunil(itens: TDadosFiltradosNormalizados[]): TFunnelRow[] {
  const mapa = new Map<number, TDadosFiltradosNormalizados[]>();

  for (const item of itens) {
    const grupo = mapa.get(item.ordemFunil);
    if (grupo) {
      grupo.push(item);
    } else {
      mapa.set(item.ordemFunil, [item]);
    }
  }

  return Array.from(mapa.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([ordemFunil, items]) => ({
      ordemFunil,
      maxValue: Math.max(...items.map((i) => i.value), 0),
      items,
    }));
}

export function useFunnelChartBars(dadosFiltradosPorPeriodo: TDadosFiltrados[]) {
  const mounted = useSyncExternalStore(subscribeToMount, getMountedSnapshot, getServerSnapshot);
  const [activeFilter, setActiveFilter] = useState<TipoFunilFiltro>('Select Comprar');

  const filteredData = useMemo(() => {
    const dadosFiltrados = filtrarPorTipoFunil(dadosFiltradosPorPeriodo, activeFilter);
    const dadosFiltradosSomados = somarPorStepName(dadosFiltrados.flatMap((item) => item.etapas ?? []));
    const dadosFiltradosNormalizados = normalizarDados(dadosFiltradosSomados);
    return calcularPorcentagemEmRelacaoAoAnterior(dadosFiltradosNormalizados);
  }, [dadosFiltradosPorPeriodo, activeFilter]);

  const groupedRows = useMemo(() => agruparPorOrdemFunil(filteredData), [filteredData]);

  const globalMaxValue = useMemo(
    () => Math.max(...filteredData.map((item) => item.value), 1),
    [filteredData],
  );

  const height = Math.max(groupedRows.length * 76, 160);

  const handleFilterClick = (filter: TipoFunilFiltro) => {
    setActiveFilter(filter);
  };

  useEffect(() => {
    localStorage.setItem('selectedFilter_FUNNEL', activeFilter);
    window.dispatchEvent(new Event('selectedFilter_FUNNEL_change'));
  }, [activeFilter]);

  return {
    mounted,
    activeFilter,
    groupedRows,
    globalMaxValue,
    height,
    handleFilterClick,
  };
}
