import { useState, useEffect } from 'react';
import { Layers, Tractor, DollarSign, Users } from 'lucide-react';
import { api } from '../services/api';
import { StaggerContainer, StaggerItem } from './MotionPrimitives';

export default function MetricsGrid() {
  const [data, setData] = useState({
    animais: 0,
    maquinas: 0,
    funcionarios: 0,
    talhoes: 0,
    financeiro: {
      totalEntradas: 0,
      totalSaidas: 0,
      saldoLiquido: 0
    }
  });

  useEffect(() => {
    async function loadMetricas() {
      try {
        const res = await api.dashboard.getMetricas();
        if (res) {
          setData(res);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadMetricas();
  }, []);

  const totalAnimais = Number(data.animais || 0);
  const totalMaquinas = Number(data.maquinas || 0);
  const totalFuncionarios = Number(data.funcionarios ?? data.totalFuncionarios ?? 0);
  const saldoLiquido = Number(data.financeiro?.saldoLiquido || 0);

  const metrics = [
    {
      id: 'rebanho',
      label: 'Total do Rebanho',
      value: String(totalAnimais),
      unit: 'cabeças',
      subtext: totalAnimais > 0 ? `${totalAnimais} animais ativos no rebanho` : 'Nenhum animal cadastrado',
      icon: Layers,
      activeDot: totalAnimais > 0,
      leafSrc: '/assets/skeuo/leaf-single-dew.svg',
      leafClass: '-bottom-2.5 -right-2 w-12 h-11'
    },
    {
      id: 'maquinas',
      label: 'Máquinas Cadastradas',
      value: String(totalMaquinas),
      unit: 'unidades',
      subtext: totalMaquinas > 0 ? `${totalMaquinas} equipamentos no pátio` : 'Nenhuma máquina cadastrada',
      icon: Tractor,
      activeDot: totalMaquinas > 0
    },
    {
      id: 'financeiro',
      label: 'Fluxo Financeiro',
      value: `R$ ${saldoLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      unit: saldoLiquido >= 0 ? 'saldo' : 'déficit',
      subtext: (data.financeiro?.totalEntradas > 0 || data.financeiro?.totalSaidas > 0)
        ? 'Balanço consolidado'
        : 'Nenhuma movimentação lançada',
      icon: DollarSign,
      isCurrency: true,
      isNegative: saldoLiquido < 0,
      activeDot: data.financeiro?.totalEntradas > 0 || data.financeiro?.totalSaidas > 0
    },
    {
      id: 'equipe',
      label: 'Equipe em Campo',
      value: String(totalFuncionarios),
      unit: 'colaboradores',
      subtext: totalFuncionarios > 0 ? `${totalFuncionarios} colaboradores ativos` : 'Nenhum colaborador cadastrado',
      icon: Users,
      activeDot: totalFuncionarios > 0,
      leafSrc: '/assets/skeuo/leaf-bud-accent.svg',
      leafClass: '-bottom-2 -right-1.5 w-10 h-9'
    }
  ];

  return (
    <StaggerContainer as="section" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
      {metrics.map((m) => {
        const Icon = m.icon;

        return (
          <StaggerItem key={m.id} className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
            {m.leafSrc && (
              <img
                src={m.leafSrc}
                alt=""
                aria-hidden="true"
                className={`leaf-shadow absolute pointer-events-none select-none z-20 ${m.leafClass}`}
              />
            )}

            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                  {m.label}
                </span>
                <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                  <span
                    className={`font-wf-heading font-bold leading-[1.1] tabular-nums text-emboss-light whitespace-nowrap ${
                      m.isCurrency
                        ? 'text-[17.5px] xl:text-[18.5px] tracking-tight'
                        : 'text-[26px]'
                    } ${m.isNegative ? 'text-wf-danger' : 'text-wf-text-primary'}`}
                  >
                    {m.value}
                  </span>
                  <span
                    className={`whitespace-nowrap ${
                      m.isCurrency
                        ? 'text-[10.5px] font-bold'
                        : 'text-[12px]'
                    } ${m.isNegative ? 'text-wf-danger' : 'text-wf-text-secondary'}`}
                  >
                    {m.unit}
                  </span>
                </div>
              </div>

              <div className="skeuo-icon-capsule" aria-hidden="true">
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div
              className={`flex items-center gap-1.5 relative z-10 ${
                m.leafSrc ? 'pr-6' : ''
              }`}
            >
              <span
                className={
                  m.isNegative
                    ? 'led-danger'
                    : m.activeDot
                    ? 'led-online'
                    : 'led-muted'
                }
              />
              <span
                className={`text-[10px] font-bold truncate ${
                  m.isNegative
                    ? 'text-wf-danger'
                    : m.activeDot
                    ? 'text-wf-emerald-gel-dark'
                    : 'text-wf-text-secondary'
                }`}
              >
                {m.subtext}
              </span>
            </div>
            </article>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
