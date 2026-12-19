import { useEffect, useState } from 'react';
import {
  Layers,
  Truck,
  TrendingUp,
  Users,
  Wheat,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  X,
  AlertTriangle,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';
import { ModalMotion, StaggerContainer, StaggerItem } from './MotionPrimitives';

export default function ModulesGrid({ onNavigateModule }) {
  const [metricas, setMetricas] = useState({
    animais: 0,
    maquinas: 0,
    funcionarios: 0,
    talhoes: 0,
    financeiro: { totalEntradas: 0, totalSaidas: 0, saldoLiquido: 0 }
  });
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [metricasRes, animaisRes, maquinasRes] = await Promise.all([
        api.dashboard.getMetricas().catch(() => null),
        api.animais.getAll().catch(() => []),
        api.maquinas.getAll().catch(() => [])
      ]);

      const metricasCarregadas = metricasRes || {
        animais: Array.isArray(animaisRes) ? animaisRes.length : 0,
        maquinas: Array.isArray(maquinasRes) ? maquinasRes.length : 0,
        funcionarios: 0,
        talhoes: 0,
        financeiro: { totalEntradas: 0, totalSaidas: 0, saldoLiquido: 0 }
      };

      setMetricas(metricasCarregadas);

      const listaAlertas = [];
      const saldo = metricasCarregadas.financeiro?.saldoLiquido || 0;
      if (saldo < 0) {
        listaAlertas.push({
          id: 'fin_negativo',
          modulo: 'financeiro',
          titulo: 'Fluxo de Caixa em Déficit',
          descricao: `Saldo operacional acumulado está negativo em R$ ${Math.abs(saldo).toLocaleString('pt-BR')}.`,
          severidade: 'critico',
          acaoTexto: 'Ir para Financeiro'
        });
      }

      if (Array.isArray(maquinasRes)) {
        const maquinasManutencao = maquinasRes.filter((m) => {
          const st = String(m.status || '').toLowerCase();
          return st.includes('manuten') || st.includes('revis') || st.includes('quebr');
        });
        if (maquinasManutencao.length > 0) {
          listaAlertas.push({
            id: 'maq_manut',
            modulo: 'maquinas',
            titulo: 'Equipamentos em Manutenção',
            descricao: `${maquinasManutencao.length} máquina(s) com status de revisão ou reparo operacional.`,
            severidade: 'medio',
            acaoTexto: 'Ver Maquinários'
          });
        }
      }

      if (Array.isArray(animaisRes)) {
        const animaisAtencao = animaisRes.filter((a) => {
          const st = String(a.status || '').toLowerCase();
          return st.includes('trat') || st.includes('quarent') || st.includes('enferm') || st.includes('isol');
        });
        if (animaisAtencao.length > 0) {
          listaAlertas.push({
            id: 'ani_tratamento',
            modulo: 'animais',
            titulo: 'Animais em Tratamento Veterinário',
            descricao: `${animaisAtencao.length} cabeça(s) em quarentena ou sob cuidados médicos.`,
            severidade: 'medio',
            acaoTexto: 'Ver Rebanho'
          });
        }
      }

      if (metricasCarregadas.animais === 0) {
        listaAlertas.push({
          id: 'ani_zerado',
          modulo: 'animais',
          titulo: 'Rebanho Bovino Não Iniciado',
          descricao: 'Nenhum animal cadastrado no sistema para rastreamento e controle zootécnico.',
          severidade: 'baixo',
          acaoTexto: 'Cadastrar Animal'
        });
      }

      if (metricasCarregadas.talhoes === 0) {
        listaAlertas.push({
          id: 'safra_zerada',
          modulo: 'safra',
          titulo: 'Talhões Sem Cultivo Cadastrado',
          descricao: 'Nenhum lote agrícola registrado para estimativas de produtividade e colheita.',
          severidade: 'baixo',
          acaoTexto: 'Cadastrar Talhão'
        });
      }

      if (metricasCarregadas.funcionarios === 0) {
        listaAlertas.push({
          id: 'func_zerado',
          modulo: 'equipe',
          titulo: 'Equipe da Fazenda Não Registrada',
          descricao: 'Cadastre os operadores e colaboradores para controle de quadro de pessoal.',
          severidade: 'baixo',
          acaoTexto: 'Cadastrar Equipe'
        });
      }

      setAlertas(listaAlertas);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handleClickAlerta = () => {
    setModalAberto(true);
  };

  const handleResolverAlerta = (moduloAlvo) => {
    setModalAberto(false);
    if (onNavigateModule) {
      onNavigateModule(moduloAlvo);
    }
  };

  const temAlertasCriticos = alertas.some((a) => a.severidade === 'critico');

  const modules = [
    {
      id: 'animais',
      tag: 'PECUÁRIA',
      title: 'Cadastro e Rastreabilidade',
      description: metricas.animais > 0
        ? `Acompanhamento individual de ${metricas.animais} bovinos com código de brinco, vacinas e pesagens.`
        : 'Controle por código de brinco, pesagens periódicas, vacinas e lotes de corte/leite.',
      footerInfo: `${metricas.animais} ${metricas.animais === 1 ? 'animal cadastrado' : 'animais cadastrados'}`,
      actionText: 'Acessar',
      icon: Layers
    },
    {
      id: 'maquinas',
      tag: 'FROTA & EQUIPAMENTOS',
      title: 'Tratores e Implementos',
      description: metricas.maquinas > 0
        ? `Monitoramento de horímetro, manutenções e revisões de ${metricas.maquinas} máquinas ativas.`
        : 'Acompanhamento de horímetro, trocas de óleo e revisões programadas de maquinários.',
      footerInfo: `${metricas.maquinas} ${metricas.maquinas === 1 ? 'unidade registrada' : 'unidades registradas'}`,
      actionText: 'Gerenciar',
      icon: Truck
    },
    {
      id: 'financeiro',
      tag: 'FLUXO DE CAIXA',
      title: 'Vendas e Aquisições',
      description: (metricas.financeiro.totalEntradas > 0 || metricas.financeiro.totalSaidas > 0)
        ? `Faturamento de R$ ${metricas.financeiro.totalEntradas.toLocaleString('pt-BR')} e R$ ${metricas.financeiro.totalSaidas.toLocaleString('pt-BR')} em custos.`
        : 'Registro simplificado de entradas comerciais e compras de insumos/ração.',
      footerInfo: `Saldo: ${metricas.financeiro.saldoLiquido >= 0 ? '+' : ''}R$ ${metricas.financeiro.saldoLiquido.toLocaleString('pt-BR')}`,
      actionText: 'Extrato',
      icon: TrendingUp
    },
    {
      id: 'equipe',
      tag: 'RECURSOS HUMANOS',
      title: 'Equipe da Propriedade',
      description: metricas.funcionarios > 0
        ? `Organização de ${metricas.funcionarios} operadores, vaqueiros e permissões de acesso.`
        : 'Organização dos operadores de máquinas, vaqueiros e permissões de acesso.',
      footerInfo: `${metricas.funcionarios} ${metricas.funcionarios === 1 ? 'funcionário cadastrado' : 'funcionários cadastrados'}`,
      actionText: 'Visualizar',
      icon: Users
    },
    {
      id: 'safra',
      tag: 'LAVOURA & PASTAGEM',
      title: 'Áreas Plantadas e Colheita',
      description: metricas.talhoes > 0
        ? `Mapeamento de ${metricas.talhoes} talhões agrícolas com previsão e produtividade calculada.`
        : 'Mapeamento de talhões, culturas de milho/soja e cálculo de produtividade por hectare.',
      footerInfo: `${metricas.talhoes} ${metricas.talhoes === 1 ? 'talhão em plantio ativo' : 'talhões em plantio ativo'}`,
      actionText: 'Talhões',
      icon: Wheat
    },
    {
      id: 'alertas',
      tag: temAlertasCriticos ? 'ATENÇÃO NECESSÁRIA' : (alertas.length > 0 ? 'PENDÊNCIAS ATIVAS' : 'SISTEMA EM DIA'),
      isSpecial: true,
      title: 'Alertas do Sistema',
      description: alertas.length > 0
        ? `${alertas[0].descricao} ${alertas.length > 1 ? `E mais ${alertas.length - 1} pendência(s) registrada(s).` : ''}`
        : 'Todas as operações agropecuárias, manutenções e balanços financeiros estão operando normalmente.',
      footerInfo: alertas.length > 0
        ? `${alertas.length} ${alertas.length === 1 ? 'pendência' : 'pendências'}`
        : 'Nenhuma pendência crítica',
      actionText: alertas.length > 0 ? 'Revisar' : 'Abrir central',
      icon: AlertCircle
    }
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="led-online" />
          <h3 className="text-[11px] font-bold text-wf-text-primary uppercase tracking-[0.06em] text-emboss-light">
            Ações e Módulos Centrais
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={carregarDados}
            disabled={loading}
            className="btn-metallic px-3 h-8 text-[11px]"
            title="Atualizar dados dos módulos"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-wf-emerald-gel' : 'text-wf-text-secondary'}`} />
            <span className="hidden sm:inline">Atualizar</span>
          </button>
          <span className="text-xs text-wf-text-secondary text-emboss-light">
            6 áreas integradas via MER
          </span>
        </div>
      </div>

      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {modules.map((item) => {
          const Icon = item.icon;

          if (item.isSpecial) {
            const cardVariant = temAlertasCriticos
              ? 'skeuo-card--danger'
              : 'skeuo-card--highlighted';

            return (
              <StaggerItem key={item.id} className="h-full">
                <div
                  onClick={handleClickAlerta}
                  className={`skeuo-card skeuo-card--interactive ${cardVariant} h-full p-6 flex flex-col justify-between group cursor-pointer`}
                >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={
                        temAlertasCriticos
                          ? 'skeuo-badge skeuo-badge--danger text-[10px]'
                          : alertas.length > 0
                          ? 'skeuo-badge skeuo-badge--warning text-[10px]'
                          : 'skeuo-badge skeuo-badge--online text-[10px]'
                      }
                    >
                      <span
                        className={
                          temAlertasCriticos
                            ? 'led-danger'
                            : alertas.length > 0
                            ? 'led-warning'
                            : 'led-online'
                        }
                      />
                      <span>{item.tag}</span>
                    </span>
                    <div className="skeuo-icon-capsule">
                      <Icon
                        className={`w-4 h-4 ${
                          temAlertasCriticos
                            ? 'text-wf-danger'
                            : alertas.length > 0
                            ? 'text-wf-warning-amber'
                            : 'text-wf-emerald-gel'
                        }`}
                      />
                    </div>
                  </div>
                  <h4 className="font-wf-heading text-base font-bold text-wf-text-primary group-hover:text-wf-emerald-gel transition-colors text-emboss-light">
                    {item.title}
                  </h4>
                  <p className="text-xs text-wf-text-secondary mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 relative z-10 flex flex-col gap-3">
                  <div className="skeuo-groove-divider" />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        temAlertasCriticos ? 'text-wf-danger' : 'text-wf-emerald-gel-dark'
                      }`}
                    >
                      {item.footerInfo}
                    </span>
                    <span className="text-xs font-bold text-wf-emerald-gel-dark group-hover:translate-x-1 transition-transform duration-150 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{item.actionText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                </div>
              </StaggerItem>
            );
          }

          return (
            <StaggerItem key={item.id} className="h-full">
              <div
                onClick={() => onNavigateModule && onNavigateModule(item.id)}
                className="skeuo-card skeuo-card--interactive h-full p-6 flex flex-col justify-between group cursor-pointer"
              >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="skeuo-badge skeuo-badge--category">
                    {item.tag}
                  </span>
                  <div className="skeuo-icon-capsule group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-wf-heading text-base font-bold text-wf-text-primary group-hover:text-wf-emerald-gel transition-colors text-emboss-light">
                  {item.title}
                </h4>
                <p className="text-xs text-wf-text-secondary mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 mt-4 relative z-10 flex flex-col gap-3">
                <div className="skeuo-groove-divider" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-wf-text-secondary">
                    {item.footerInfo}
                  </span>
                  <span className="text-xs font-bold text-wf-emerald-gel-dark group-hover:translate-x-1 transition-transform duration-150 inline-flex items-center gap-1">
                    <span>{item.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      <ModalMotion
        isOpen={modalAberto}
        onClose={() => setModalAberto(false)}
        closeOnBackdrop={false}
        maxWidthClass="max-w-lg"
        panelClassName="max-h-[90vh]"
      >
            <div className="skeuo-popover-header px-6 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="skeuo-icon-capsule skeuo-icon-capsule--warning">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                    Central de Alertas &amp; Pendências
                  </h3>
                  <p className="text-xs text-wf-text-secondary">
                    Diagnóstico operacional em tempo real da propriedade
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="btn-metallic w-8 h-8 p-0"
              >
                <X className="w-4 h-4 text-wf-text-primary" />
              </button>
            </div>

            <div className="skeuo-popover-list skeuo-scrollbar p-6 space-y-3 max-h-[60vh] overflow-y-auto flex-1">
              {alertas.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center">
                  <div className="skeuo-icon-capsule mb-2">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-wf-heading text-sm font-bold text-wf-text-primary">
                    Tudo em conformidade!
                  </h4>
                  <p className="text-xs text-wf-text-secondary max-w-xs mt-1">
                    Não existem pendências críticas registradas no momento. Todos os setores estão operando normalmente.
                  </p>
                </div>
              ) : (
                alertas.map((alerta) => (
                  <div
                    key={alerta.id}
                    className="skeuo-slot p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={
                            alerta.severidade === 'critico'
                              ? 'skeuo-badge skeuo-badge--danger text-[10px]'
                              : alerta.severidade === 'medio'
                              ? 'skeuo-badge skeuo-badge--warning text-[10px]'
                              : 'skeuo-badge skeuo-badge--category text-[10px]'
                          }
                        >
                          {alerta.severidade === 'critico'
                            ? 'Crítico'
                            : alerta.severidade === 'medio'
                            ? 'Atenção'
                            : 'Aviso'}
                        </span>
                        <h4 className="text-xs font-bold text-wf-text-primary">{alerta.titulo}</h4>
                      </div>
                      <p className="text-xs text-wf-text-secondary leading-relaxed">
                        {alerta.descricao}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleResolverAlerta(alerta.modulo)}
                      className="btn-metallic shrink-0 px-3 h-8 text-[11px]"
                    >
                      <span>{alerta.acaoTexto}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="skeuo-popover-footer px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleResolverAlerta('relatorios')}
                className="text-xs font-bold text-wf-emerald-gel-dark hover:underline cursor-pointer"
              >
                Ver Relatórios Gerais da Fazenda
              </button>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="btn-metallic px-4 h-8 text-xs"
              >
                Fechar
              </button>
            </div>
      </ModalMotion>
    </section>
  );
}
