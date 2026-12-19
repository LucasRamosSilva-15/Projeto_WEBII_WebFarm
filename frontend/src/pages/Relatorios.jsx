import { useState, useEffect } from 'react';
import {
  FileText,
  History,
  Download,
  Search,
  Filter,
  Calendar,
  Printer,
  Plus,
  Check,
  X,
  ChevronDown,
  ShieldCheck,
  Layers,
  Truck,
  TrendingUp,
  Users,
  Wheat,
  Clock,
  Trash2,
  FileSpreadsheet,
  Activity,
  List,
  RefreshCw,
  ArrowUpDown,
  User
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, TabContentMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import GraficosDesempenho from '../components/GraficosDesempenho';
import { api } from '../services/api';
import { exportToCSV, exportToJSON, exportToPrintableReport } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Relatorios({ onNavigate, onLogout, user }) {
  const [metricas, setMetricas] = useState({
    animais: 0,
    maquinas: 0,
    funcionarios: 0,
    talhoes: 0,
    financeiro: { totalEntradas: 0, totalSaidas: 0, saldoLiquido: 0 }
  });

  const [historicoLogs, setHistoricoLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModulo, setFilterModulo] = useState('todos');
  const [viewMode, setViewMode] = useState('tabela');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('novoLog');
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    modulo: 'Financeiro',
    responsavel: user?.nome || 'Administrador WebFarm',
    acao: '',
    detalhes: '',
    data: ''
  });

  const [relatorioCustom, setRelatorioCustom] = useState({
    tipo: 'DRE & Fluxo de Caixa Financeiro',
    periodo: 'Safra Atual 2024/2025',
    formato: 'PDF',
    incluirAuditoria: true
  });

  const modelosRelatorios = [
    {
      id: 1,
      titulo: 'DRE & Fluxo de Caixa Consolidado',
      modulo: 'Financeiro',
      periodo: 'Safra Atual',
      formato: 'PDF & CSV',
      tamanho: `${Math.max(1, Math.round((Number(metricas.financeiro.totalEntradas || 0) + Number(metricas.financeiro.totalSaidas || 0)) / 1000))} KB`,
      icon: TrendingUp,
      descricao: `Demonstrativo com ${metricas.financeiro.totalEntradas > 0 ? `R$ ${Number(metricas.financeiro.totalEntradas).toLocaleString('pt-BR')} em receitas` : 'fluxo de receitas e despesas'} e margem operacional.`
    },
    {
      id: 2,
      titulo: 'Inventário e Rastreabilidade do Rebanho',
      modulo: 'Pecuária',
      periodo: 'Mês Atual',
      formato: 'PDF & CSV',
      tamanho: `${Math.max(1, metricas.animais * 2)} KB`,
      icon: Layers,
      descricao: `Listagem com ${metricas.animais} ${metricas.animais === 1 ? 'animal registrado' : 'animais registrados'}, código de brinco, peso e controle zootécnico.`
    },
    {
      id: 3,
      titulo: 'Caderno de Campo & Manejo de Talhões',
      modulo: 'Safra',
      periodo: 'Safra Atual',
      formato: 'PDF & CSV',
      tamanho: `${Math.max(1, metricas.talhoes * 3)} KB`,
      icon: Wheat,
      descricao: `Acompanhamento de ${metricas.talhoes} ${metricas.talhoes === 1 ? 'talhão agrícola' : 'talhões agrícolas'} com semeadura, variedade e colheita.`
    },
    {
      id: 4,
      titulo: 'Horímetro & Manutenção Preventiva da Frota',
      modulo: 'Maquinários',
      periodo: 'Últimos 90 dias',
      formato: 'PDF & CSV',
      tamanho: `${Math.max(1, metricas.maquinas * 2)} KB`,
      icon: Truck,
      descricao: `Inventário de ${metricas.maquinas} ${metricas.maquinas === 1 ? 'máquina/veículo' : 'máquinas/veículos'}, controle de revisões e horímetro de operação.`
    },
    {
      id: 5,
      titulo: 'Folha de Equipe & Colaboradores',
      modulo: 'Equipe',
      periodo: 'Mensal',
      formato: 'PDF & CSV',
      tamanho: `${Math.max(1, metricas.funcionarios * 2)} KB`,
      icon: Users,
      descricao: `Quadro com ${metricas.funcionarios} ${metricas.funcionarios === 1 ? 'colaborador registrado' : 'colaboradores registrados'}, cargos operacionais e conformidade de RH.`
    }
  ];

  const loadHistorico = async () => {
    try {
      setLoading(true);
      const [dataLogs, dataMetricas] = await Promise.all([
        api.historico.getAll().catch(() => []),
        api.dashboard.getMetricas().catch(() => null)
      ]);

      if (Array.isArray(dataLogs)) {
        setHistoricoLogs(dataLogs);
      }
      if (dataMetricas) {
        setMetricas(dataMetricas);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistorico();
  }, []);

  const handleOpenAddLogModal = () => {
    setModalType('novoLog');
    setFormData({
      modulo: 'Financeiro',
      responsavel: user?.nome || 'Administrador WebFarm',
      acao: '',
      detalhes: '',
      data: new Date().toLocaleString('pt-BR')
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenGenerateReportModal = () => {
    setModalType('gerarRelatorio');
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.historico.delete(deleteTarget.id);
      setHistoricoLogs((prev) => prev.filter((log) => log.id !== deleteTarget.id));
      showToast('Registro de histórico removido com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir registro: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveLog = async (e) => {
    e.preventDefault();

    if (!formData.acao.trim() || !formData.detalhes.trim()) {
      showToast('Ação e detalhes são obrigatórios.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      responsavel: user?.nome || formData.responsavel || 'Administrador WebFarm',
      data: formData.data || new Date().toLocaleString('pt-BR'),
      protocolo: `WF-${formData.modulo.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
    };

    try {
      const criado = await api.historico.create(payload);
      setHistoricoLogs((prev) => [criado, ...prev]);
      showToast('Registro de histórico salvo com sucesso!', 'success');
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao registrar histórico: ' + err.message, 'error');
    }
  };

  const handleDownloadModelo = async (rel, format = 'csv') => {
    try {
      let headers = [];
      let rows = [];
      const title = rel.titulo;
      const filename = `WebFarm_${rel.modulo}_${new Date().toISOString().slice(0, 10)}`;

      if (rel.id === 1) {
        const transacoes = await api.transacoes.getAll();
        headers = ['ID', 'Data', 'Tipo', 'Categoria', 'Descrição', 'Valor (R$)', 'Status', 'Comprovante'];
        rows = transacoes.map((t) => [
          t.id,
          t.data,
          String(t.tipo || '').toUpperCase(),
          t.categoria,
          t.descricao,
          Number(t.valor || 0).toFixed(2),
          t.status || 'Confirmado',
          t.comprovante || '-'
        ]);
      } else if (rel.id === 2) {
        const animais = await api.animais.getAll();
        headers = ['ID', 'Código Brinco', 'Espécie', 'Raça', 'Sexo', 'Peso (kg)', 'Status', 'Origem'];
        rows = animais.map((a) => [
          a.id,
          a.codigo_brinco,
          a.especie,
          a.raca || '-',
          a.sexo || '-',
          a.peso,
          a.status || 'Ativo',
          a.origem || 'Própria'
        ]);
      } else if (rel.id === 3) {
        const producoes = await api.producoes.getAll();
        headers = ['ID', 'Talhão / Lote', 'Cultura', 'Variedade', 'Área (ha)', 'Data Plantio', 'Estágio', 'Previsão Colheita', 'Produtividade Estimada', 'Status'];
        rows = producoes.map((p) => [
          p.id,
          p.nome,
          p.cultura,
          p.variedade || '-',
          p.areaHa || p.area_plantada || 0,
          p.dataPlantio || '-',
          p.estagio || '-',
          p.previsaoColheita || '-',
          p.produtividadeEstimada || '-',
          p.status || 'Ativo'
        ]);
      } else if (rel.id === 4) {
        const maquinas = await api.maquinas.getAll();
        headers = ['ID', 'Prefixo', 'Tipo', 'Marca', 'Modelo', 'Ano', 'Horímetro (hrs)', 'Status', 'Operador', 'Última Revisão', 'Próxima Revisão'];
        rows = maquinas.map((m) => [
          m.id,
          m.prefixo,
          m.tipo,
          m.marca || '-',
          m.modelo || '-',
          m.ano || '-',
          m.horimetro || 0,
          m.status || 'Operacional',
          m.operador || '-',
          m.ultimaRevisao || '-',
          m.proximaRevisao || '-'
        ]);
      } else if (rel.id === 5) {
        const funcionarios = await api.funcionarios.getAll();
        headers = ['ID', 'Nome', 'CPF', 'Função / Cargo', 'Telefone', 'Salário (R$)', 'Status', 'Data Admissão'];
        rows = funcionarios.map((f) => [
          f.id,
          f.nome,
          f.cpf,
          f.funcao,
          f.cell || '-',
          Number(f.salario || 0).toFixed(2),
          f.status || 'Ativo',
          f.data_admissao || '-'
        ]);
      }

      if (format === 'pdf') {
        exportToPrintableReport(
          title,
          `Relatório Setorial de ${rel.modulo} • WebFarm`,
          {
            'Propriedade': user?.fazenda || 'Minha Propriedade',
            'Total de Registros': rows.length,
            'Emitido por': user?.nome || 'Administrador WebFarm',
            'Data de Emissão': new Date().toLocaleDateString('pt-BR')
          },
          headers,
          rows
        );
      } else {
        exportToCSV(`${filename}.csv`, headers, rows);
      }
      showToast(`Exportação do relatório ${rel.titulo} concluída!`, 'success');
    } catch (err) {
      showToast('Erro ao exportar dados: ' + err.message, 'error');
    }
  };

  const handleGenerateReportSubmit = async (e) => {
    e.preventDefault();
    const formato = relatorioCustom.formato || 'PDF';
    const tipo = relatorioCustom.tipo;
    const periodo = relatorioCustom.periodo;

    try {
      let title = tipo;
      let headers = [];
      let rows = [];
      let rawData = [];

      if (tipo.includes('Financeiro')) {
        const dados = await api.transacoes.getAll();
        rawData = dados;
        headers = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor (R$)', 'Status'];
        rows = dados.map((t) => [
          t.data,
          String(t.tipo || '').toUpperCase(),
          t.categoria,
          t.descricao,
          `R$ ${Number(t.valor || 0).toLocaleString('pt-BR')}`,
          t.status || 'Confirmado'
        ]);
      } else if (tipo.includes('Rebanho') || tipo.includes('Pecuária')) {
        const dados = await api.animais.getAll();
        rawData = dados;
        headers = ['Brinco', 'Espécie', 'Raça', 'Sexo', 'Peso Atual', 'Status', 'Origem'];
        rows = dados.map((a) => [
          a.codigo_brinco,
          a.especie,
          a.raca || '-',
          a.sexo || '-',
          `${a.peso} kg`,
          a.status || 'Ativo',
          a.origem || 'Própria'
        ]);
      } else if (tipo.includes('Safra') || tipo.includes('Agrícola')) {
        const dados = await api.producoes.getAll();
        rawData = dados;
        headers = ['Talhão', 'Cultura', 'Variedade', 'Área', 'Estágio', 'Previsão Colheita', 'Status'];
        rows = dados.map((p) => [
          p.nome,
          p.cultura,
          p.variedade || '-',
          `${p.areaHa || p.area_plantada || 0} ha`,
          p.estagio || '-',
          p.previsaoColheita || '-',
          p.status || 'Ativo'
        ]);
      } else if (tipo.includes('Maquinários') || tipo.includes('Frota')) {
        const dados = await api.maquinas.getAll();
        rawData = dados;
        headers = ['Prefixo', 'Equipamento', 'Marca', 'Modelo', 'Horímetro', 'Status', 'Operador'];
        rows = dados.map((m) => [
          m.prefixo,
          m.tipo,
          m.marca || '-',
          m.modelo || '-',
          `${m.horimetro || 0} hrs`,
          m.status || 'Operacional',
          m.operador || '-'
        ]);
      } else if (tipo.includes('Funcionários') || tipo.includes('Equipe')) {
        const dados = await api.funcionarios.getAll();
        rawData = dados;
        headers = ['Nome', 'CPF', 'Função', 'Telefone', 'Salário', 'Status'];
        rows = dados.map((f) => [
          f.nome,
          f.cpf,
          f.funcao,
          f.cell || '-',
          `R$ ${Number(f.salario || 0).toLocaleString('pt-BR')}`,
          f.status || 'Ativo'
        ]);
      } else {
        const [animais, transacoes, producoes, maquinas, equipe] = await Promise.all([
          api.animais.getAll().catch(() => []),
          api.transacoes.getAll().catch(() => []),
          api.producoes.getAll().catch(() => []),
          api.maquinas.getAll().catch(() => []),
          api.funcionarios.getAll().catch(() => [])
        ]);

        const totalEntradas = transacoes.filter((t) => t.tipo === 'entrada').reduce((a, b) => a + Number(b.valor || 0), 0);
        const totalSaidas = transacoes.filter((t) => t.tipo === 'saida').reduce((a, b) => a + Number(b.valor || 0), 0);
        const saldoLiquido = totalEntradas - totalSaidas;

        rawData = { animais, transacoes, producoes, maquinas, equipe };
        headers = ['Setor', 'Indicador Chave', 'Volume / Montante', 'Situação Operacional'];
        rows = [
          ['Pecuária', 'Rebanho Cadastrado', `${animais.length} animais`, 'Monitoramento ativo'],
          ['Agricultura', 'Talhões de Safra', `${producoes.length} talhões`, 'Ciclo em desenvolvimento'],
          ['Maquinários', 'Frota e Equipamentos', `${maquinas.length} unidades`, 'Disponibilidade de campo'],
          ['Recursos Humanos', 'Quadro de Colaboradores', `${equipe.length} pessoas`, 'Folha ativa'],
          ['Financeiro', 'Faturamento Acumulado', `R$ ${totalEntradas.toLocaleString('pt-BR')}`, 'Receitas conciliadas'],
          ['Financeiro', 'Custos Operacionais', `R$ ${totalSaidas.toLocaleString('pt-BR')}`, 'Despesas registradas'],
          ['Financeiro', 'Saldo Líquido', `R$ ${saldoLiquido.toLocaleString('pt-BR')}`, saldoLiquido >= 0 ? 'Superávit' : 'Déficit']
        ];
      }

      const fileName = `WebFarm_${tipo.replace(/[^a-zA-Z0-9]/g, '_')}_${periodo.replace(/[^a-zA-Z0-9]/g, '_')}`;

      if (formato === 'CSV' || formato === 'XLSX') {
        exportToCSV(`${fileName}.csv`, headers, rows);
      } else if (formato === 'JSON') {
        exportToJSON(`${fileName}.json`, rawData);
      } else {
        exportToPrintableReport(
          title,
          `Período de Referência: ${periodo}`,
          {
            'Propriedade': user?.fazenda || 'Minha Propriedade',
            'Total de Registros': rows.length,
            'Emitido por': user?.nome || 'Administrador WebFarm',
            'Data de Emissão': new Date().toLocaleDateString('pt-BR'),
            'Status': 'Validado & Conciliado'
          },
          headers,
          rows
        );
      }
      showToast('Relatório executivo gerado com sucesso!', 'success');
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao gerar relatório: ' + err.message, 'error');
    }
  };

  const handleExportarHistoricoCompleto = () => {
    if (!filteredLogs.length) {
      showToast('Nenhum registro de auditoria para exportar.', 'warning');
      return;
    }
    const headers = ['Data', 'Módulo', 'Ação', 'Detalhes', 'Responsável', 'Protocolo'];
    const rows = filteredLogs.map((l) => [
      l.data,
      l.modulo,
      l.acao,
      l.detalhes,
      l.responsavel,
      l.protocolo
    ]);
    exportToCSV('WebFarm_Historico_Auditoria_Completo.csv', headers, rows);
    showToast(`Exportação de ${filteredLogs.length} registros de auditoria concluída!`, 'success');
  };

  const parseLogTimestamp = (value) => {
    if (!value) return 0;
    const str = String(value).trim();
    const brMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[,\s]+(\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (brMatch) {
      const [, dd, mm, yyyy, hh = '0', min = '0', ss = '0'] = brMatch;
      return new Date(
        Number(yyyy),
        Number(mm) - 1,
        Number(dd),
        Number(hh),
        Number(min),
        Number(ss)
      ).getTime();
    }
    const parsed = Date.parse(str);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const filteredLogs = historicoLogs
    .filter((log) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        (log.acao || '').toLowerCase().includes(term) ||
        (log.detalhes || '').toLowerCase().includes(term) ||
        (log.responsavel || '').toLowerCase().includes(term) ||
        (log.protocolo || '').toLowerCase().includes(term);

      const matchesModulo = filterModulo === 'todos' || log.modulo === filterModulo;
      return matchesSearch && matchesModulo;
    })
    .sort((a, b) => {
      const diff = parseLogTimestamp(a.data) - parseLogTimestamp(b.data);
      if (diff !== 0) {
        return sortOrder === 'desc' ? -diff : diff;
      }
      const idA = Number(a.id) || 0;
      const idB = Number(b.id) || 0;
      return sortOrder === 'desc' ? idB - idA : idA - idB;
    });

  const getModuleTimelineStyle = (mod) => {
    switch (mod) {
      case 'Financeiro':
      case 'Pecuária':
        return {
          dotClass: 'led-online',
          badgeClass: 'skeuo-badge skeuo-badge--online'
        };
      case 'Safra':
        return {
          dotClass: 'led-warning',
          badgeClass: 'skeuo-badge skeuo-badge--warning'
        };
      default:
        return {
          dotClass: 'led-muted',
          badgeClass: 'skeuo-badge skeuo-badge--category'
        };
    }
  };

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="relatorios"
        onSelectModule={onNavigate}
        onLogout={onLogout}
        user={user}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} user={user} onNavigate={onNavigate} />

        <StaggerContainer as="main" className="flex-1 p-6 lg:p-8 max-w-[1280px] w-full mx-auto flex flex-col gap-7 pb-24">
          <StaggerItem className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="led-online" />
                <span className="text-[10px] font-bold text-wf-emerald-gel uppercase tracking-[0.06em] text-emboss-light">
                  Módulo de Inteligência & Auditoria
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Relatórios & Histórico Operacional
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Emissão de demonstrativos gerenciais, histórico cronológico de atividades e rastreabilidade total.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap shrink-0 pb-0.5">
              <button
                type="button"
                onClick={loadHistorico}
                disabled={loading}
                className="btn-metallic px-3.5 h-9 text-xs"
                title="Sincronizar dados e histórico"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-wf-emerald-gel' : 'text-wf-text-secondary'}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>

              <button
                type="button"
                onClick={handleOpenAddLogModal}
                className="btn-metallic px-3.5 h-9 text-xs"
              >
                <Plus className="w-4 h-4 text-wf-text-secondary" />
                <span>Registrar Evento</span>
              </button>

              <button
                type="button"
                onClick={handleOpenGenerateReportModal}
                className="btn-gel-green px-4 h-9 text-xs"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Gerar Relatório</span>
              </button>
            </div>
          </StaggerItem>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive skeuo-card--highlighted h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Modelos de Relatórios
                  </span>
                  <div className="font-wf-heading text-[24px] xl:text-[26px] font-bold text-wf-text-primary leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {modelosRelatorios.length} modelos prontos
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <FileText className="w-4 h-4" />
                </div>
              </div>
              <div className="text-[11px] text-wf-text-secondary relative z-10">
                Disponíveis para exportação imediata em PDF e CSV
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <img
                src="/assets/skeuo/leaf-single-dew.svg"
                alt=""
                aria-hidden="true"
                className="leaf-shadow absolute -bottom-2.5 -right-2 w-12 h-11 pointer-events-none select-none z-20"
              />
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Eventos Auditados
                  </span>
                  <div className="font-wf-heading text-[24px] xl:text-[26px] font-bold text-wf-emerald-gel-dark leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {historicoLogs.length} {historicoLogs.length === 1 ? 'registro' : 'registros'}
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <History className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10 pr-6">
                <span className={historicoLogs.length > 0 ? 'led-online' : 'led-muted'} />
                <span className="text-[10px] font-bold text-wf-emerald-gel-dark truncate">
                  Rastreabilidade ponta a ponta da fazenda
                </span>
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Propriedade Monitorada
                  </span>
                  <div className="font-wf-heading text-[22px] xl:text-[24px] font-bold text-wf-text-primary leading-[1.15] text-emboss-light truncate mt-0.5">
                    {user?.fazenda || 'Propriedade Ativa'}
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-[11px] text-wf-text-secondary relative z-10">
                Padrões GTA, CAR e conformidade operacional
              </div>
            </article>
            </StaggerItem>
          </StaggerContainer>

          <StaggerItem>
            <GraficosDesempenho onNavigate={onNavigate} />
          </StaggerItem>

          <StaggerItem as="section" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-wf-heading text-lg font-bold text-wf-text-primary text-emboss-light">
                  Modelos de Relatórios Prontos para Download
                </h3>
                <p className="text-xs text-wf-text-secondary">
                  Extratos estruturados com dados atualizados em tempo real de cada setor.
                </p>
              </div>
            </div>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {modelosRelatorios.map((rel) => {
                const Icon = rel.icon;
                const isHighlighted = rel.id === 1;

                return (
                  <StaggerItem key={rel.id} className="h-full">
                  <div
                    className={`skeuo-card skeuo-card--interactive h-full p-6 flex flex-col justify-between group relative ${
                      isHighlighted ? 'skeuo-card--highlighted' : ''
                    }`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <span className="skeuo-badge skeuo-badge--category">
                          {rel.modulo}
                        </span>
                        <div className="skeuo-icon-capsule group-hover:scale-105 transition-transform">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <h4 className="font-wf-heading text-sm font-bold text-wf-text-primary group-hover:text-wf-emerald-gel-dark transition-colors leading-snug text-emboss-light">
                        {rel.titulo}
                      </h4>
                      <p className="text-xs text-wf-text-secondary mt-1.5 leading-relaxed line-clamp-2">
                        {rel.descricao}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 relative z-10 flex flex-col gap-3">
                      <div className="skeuo-groove-divider" />
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="text-wf-text-secondary font-medium text-[11px] truncate">
                          {rel.periodo} • {rel.tamanho}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDownloadModelo(rel, 'pdf')}
                            className="btn-metallic px-2.5 h-8 text-xs"
                            title="Visualizar e Imprimir Relatório"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadModelo(rel, 'csv')}
                            className="btn-gel-green px-3 h-8 text-xs"
                            title="Baixar planilha CSV"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>CSV</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </StaggerItem>

          <StaggerItem as="section" className="space-y-4">
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="font-wf-heading text-lg font-bold text-wf-text-primary text-emboss-light">
                  Histórico & Linha do Tempo de Atividades
                </h3>
                <p className="text-xs text-wf-text-secondary">
                  Rastreabilidade completa de todas as operações cadastradas na propriedade.
                </p>
              </div>

              <div className="skeuo-card p-4 sm:p-5 relative">
                <div className="flex flex-wrap items-center justify-between gap-2.5 relative z-10">
                  <div className="skeuo-input-inset w-full sm:w-72 justify-between shrink-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                      <input
                        type="text"
                        placeholder="Buscar ação, operador ou WF-..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="text-wf-text-secondary hover:text-wf-text-primary cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar histórico por módulo">
                      {['todos', 'Financeiro', 'Pecuária', 'Safra', 'Maquinários', 'Equipe'].map((mod) => {
                        const active = filterModulo === mod;
                        return (
                          <button
                            key={mod}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setFilterModulo(mod)}
                            className={
                              active ? 'skeuo-segmented-item--active' : 'skeuo-segmented-item'
                            }
                          >
                            {mod === 'todos' ? 'Todos' : mod}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                      className="btn-metallic px-3 h-9 text-xs"
                      title="Inverter ordem cronológica"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5 text-wf-text-secondary" />
                      <span className="hidden sm:inline">{sortOrder === 'desc' ? 'Mais recentes' : 'Mais antigos'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportarHistoricoCompleto}
                      className="btn-metallic px-3 h-9 text-xs"
                      title="Exportar Registros Filtrados em CSV"
                    >
                      <Download className="w-3.5 h-3.5 text-wf-text-secondary" />
                      <span className="hidden sm:inline">Exportar CSV</span>
                    </button>

                    <div className="skeuo-segmented" role="tablist" aria-label="Modo de visualização">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'tabela'}
                        onClick={() => setViewMode('tabela')}
                        className={`${
                          viewMode === 'tabela'
                            ? 'skeuo-segmented-item--active'
                            : 'skeuo-segmented-item'
                        } inline-flex items-center gap-1`}
                      >
                        <List className="w-3 h-3" />
                        <span>Tabela</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'timeline'}
                        onClick={() => setViewMode('timeline')}
                        className={`${
                          viewMode === 'timeline'
                            ? 'skeuo-segmented-item--active'
                            : 'skeuo-segmented-item'
                        } inline-flex items-center gap-1`}
                      >
                        <Activity className="w-3 h-3" />
                        <span>Linha do Tempo</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <TabContentMotion activeKey={viewMode}>
            {viewMode === 'tabela' ? (
              <div className="skeuo-card p-5 sm:p-6 flex flex-col gap-4 relative">
                <img
                  src="/assets/skeuo/leaf-vine-corner.svg"
                  alt=""
                  aria-hidden="true"
                  style={{ bottom: '-10px', right: '-8px' }}
                  className="leaf-shadow absolute w-20 h-14 pointer-events-none select-none z-20"
                />

                <div className="skeuo-table-frame relative z-10 overflow-x-auto">
                  <table className="skeuo-table">
                    <thead className="skeuo-table-head">
                      <tr>
                        <th>Data & Hora</th>
                        <th>Módulo</th>
                        <th>Operação Realizada</th>
                        <th>Descrição / Detalhes</th>
                        <th>Responsável</th>
                        <th className="font-mono">Protocolo</th>
                        <th className="text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="py-12 text-center text-wf-text-secondary">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <div className="skeuo-icon-capsule">
                                <History className="w-4 h-4" />
                              </div>
                              <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                                Nenhum registro de atividade encontrado para os filtros selecionados.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="text-wf-text-secondary whitespace-nowrap font-medium tabular-nums">
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-wf-emerald-gel-dark shrink-0" />
                                <span>{log.data}</span>
                              </div>
                            </td>
                            <td className="whitespace-nowrap">
                              <span className="skeuo-badge skeuo-badge--category">
                                {log.modulo}
                              </span>
                            </td>
                            <td className="font-bold text-wf-text-primary whitespace-nowrap">
                              {log.acao}
                            </td>
                            <td className="text-wf-text-primary max-w-md">
                              {log.detalhes}
                            </td>
                            <td className="font-medium text-wf-text-secondary whitespace-nowrap">
                              {log.responsavel}
                            </td>
                            <td className="font-mono text-[11px] text-wf-text-secondary whitespace-nowrap">
                              {log.protocolo}
                            </td>
                            <td className="text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(log)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Remover Log"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-wf-danger" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pr-10 text-xs text-wf-text-secondary relative z-10">
                  <span className="text-emboss-light">{filteredLogs.length} atividades auditadas exibidas</span>
                  <span className="text-emboss-light">{user?.fazenda || 'Minha Propriedade'} • Segurança Ativa</span>
                </div>
              </div>
            ) : (
              <div className="skeuo-card p-5 sm:p-6 relative">
                {filteredLogs.length === 0 ? (
                  <div className="py-12 text-center text-wf-text-secondary text-xs flex flex-col items-center gap-2 relative z-10">
                    <div className="skeuo-icon-capsule">
                      <History className="w-4 h-4" />
                    </div>
                    <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                      Nenhum registro de atividade encontrado na linha do tempo.
                    </p>
                  </div>
                ) : (
                  <div className="relative z-10">
                    {filteredLogs.map((log, idx) => {
                      const theme = getModuleTimelineStyle(log.modulo);
                      const isFirst = idx === 0;
                      const isLast = idx === filteredLogs.length - 1;

                      return (
                        <div
                          key={log.id}
                          className="flex items-stretch group"
                        >
                          {/* Coluna esquerda (desktop): Data e Protocolo alinhados à direita do trilho */}
                          <div
                            className={`hidden md:flex md:w-36 md:shrink-0 flex-col items-end text-right pt-2.5 pr-1 gap-1.5 ${
                              !isLast ? 'pb-5' : 'pb-0'
                            }`}
                          >
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-wf-text-primary tabular-nums">
                              <Clock className="w-3 h-3 text-wf-emerald-gel-dark shrink-0" />
                              <span>{log.data}</span>
                            </div>
                            {log.protocolo && (
                              <span className="skeuo-badge skeuo-badge--category skeuo-badge--sm font-mono text-[10px]">
                                {log.protocolo}
                              </span>
                            )}
                          </div>

                          {/* Coluna central: Trilho groove + Anel LED centralizado + Conector horizontal */}
                          <div
                            className="w-11 sm:w-12 shrink-0 self-stretch relative flex justify-center"
                            aria-hidden="true"
                          >
                            {!isFirst && (
                              <span
                                className="absolute top-0 h-[20px] left-1/2 -translate-x-1/2 w-[3px] bg-wf-inset-cream border-x border-wf-border-table/75 shadow-[inset_1px_0_1px_rgba(30,42,31,0.22)]"
                              />
                            )}
                            {!isLast && (
                              <span
                                className="absolute top-[20px] bottom-0 left-1/2 -translate-x-1/2 w-[3px] bg-wf-inset-cream border-x border-wf-border-table/75 shadow-[inset_1px_0_1px_rgba(30,42,31,0.22)]"
                              />
                            )}
                            <span
                              className="hidden sm:block absolute left-[34px] right-0 top-[19px] h-[2px] bg-wf-border-table shadow-[0_1px_0_rgba(255,255,255,0.72)]"
                            />
                            <span
                              className="block sm:hidden absolute left-[32px] right-0 top-[19px] h-[2px] bg-wf-border-table shadow-[0_1px_0_rgba(255,255,255,0.72)]"
                            />
                            <span className="relative z-10 mt-[10px] w-5 h-5 rounded-full bg-wf-parchment-light border border-wf-border-control shadow-[0_1px_3px_rgba(30,42,31,0.2),inset_0_1px_0_rgba(255,255,255,0.85)] flex items-center justify-center transition-transform group-hover:scale-110">
                              <span className={theme.dotClass} />
                            </span>
                          </div>

                          {/* Coluna direita: Card compacto do evento */}
                          <div className={`flex-1 min-w-0 ${!isLast ? 'pb-5' : 'pb-0'}`}>
                            <div className="skeuo-slot p-4 transition-colors">
                            <div className="flex items-start justify-between gap-3 mb-1.5">
                              <div className="flex items-center gap-2 flex-wrap min-w-0">
                                <span className={theme.badgeClass}>
                                  {log.modulo}
                                </span>
                                <h4 className="font-wf-heading text-sm font-bold text-wf-text-primary leading-snug">
                                  {log.acao}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="inline-flex md:hidden items-center gap-1 text-[11px] font-bold text-wf-text-secondary tabular-nums">
                                  <Clock className="w-3 h-3 text-wf-emerald-gel-dark" />
                                  <span>{log.data}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(log)}
                                  className="btn-metallic w-7 h-7 p-0 shrink-0"
                                  title="Remover Registro"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-wf-danger" />
                                </button>
                              </div>
                            </div>

                            <p className="text-xs text-wf-text-secondary leading-relaxed mb-3">
                              {log.detalhes}
                            </p>

                            <div className="skeuo-groove-divider mb-2.5" />
                            <div className="flex items-center justify-between gap-2 text-[11px] text-wf-text-secondary">
                              <div className="inline-flex items-center gap-1.5 min-w-0">
                                <User className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                                <span className="truncate">
                                  Operador:{' '}
                                  <strong className="text-wf-text-primary font-semibold">
                                    {log.responsavel}
                                  </strong>
                                </span>
                              </div>
                              {log.protocolo && (
                                <span className="skeuo-badge skeuo-badge--category skeuo-badge--sm font-mono text-[10px] md:hidden shrink-0">
                                  {log.protocolo}
                                </span>
                              )}
                            </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </TabContentMotion>
          </StaggerItem>
        </StaggerContainer>

        <div className="sticky bottom-5 z-30 flex justify-end px-6 pb-4 pointer-events-none">
          <div className="relative flex flex-col items-end pointer-events-auto">
            <PopoverMotion
              isOpen={isBottomMenuOpen}
              direction="up"
              style={{ transformOrigin: 'bottom right' }}
              className="absolute bottom-full right-0 mb-3 skeuo-card skeuo-card--popover p-2 w-60 space-y-1"
            >
              <button
                type="button"
                onClick={handleOpenGenerateReportModal}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <FileText className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Emitir Novo Relatório</span>
              </button>
              <button
                type="button"
                onClick={handleOpenAddLogModal}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <Plus className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Registrar Evento no Histórico</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportarHistoricoCompleto();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Download className="w-4 h-4 text-wf-text-secondary" />
                <span>Exportar Histórico Completo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Printer className="w-4 h-4 text-wf-text-secondary" />
                <span>Imprimir Relatório</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <FileText className="w-4 h-4" />
              <span>Opções de Relatórios</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${isBottomMenuOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>
          </div>
        </div>

        <Footer user={user} />
      </div>

      <ModalMotion
        isOpen={isModalOpen && modalType === 'novoLog'}
        onClose={() => setIsModalOpen(false)}
        closeOnBackdrop={false}
        maxWidthClass="max-w-md"
        panelClassName="max-h-[90vh]"
      >
            <div className="skeuo-popover-header px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="skeuo-icon-capsule w-9 h-9">
                  <History className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  Registrar Atividade no Histórico
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn-metallic w-8 h-8 p-0 shrink-0"
              >
                <X className="w-4 h-4 text-wf-text-primary" />
              </button>
            </div>

            <form onSubmit={handleSaveLog} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Módulo do Sistema</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.modulo}
                        onChange={(e) => setFormData({ ...formData, modulo: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Financeiro">Financeiro</option>
                        <option value="Pecuária">Pecuária / Animais</option>
                        <option value="Maquinários">Maquinários & Frota</option>
                        <option value="Safra">Safra / Lavoura</option>
                        <option value="Equipe">Funcionários / RH</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Responsável</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        required
                        value={formData.responsavel}
                        onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
                        className="font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Título da Operação / Evento *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      required
                      placeholder="ex: Pulverização no Talhão 02, Compra de Peças"
                      value={formData.acao}
                      onChange={(e) => setFormData({ ...formData, acao: e.target.value })}
                      className="font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Detalhamento da Atividade *
                  </label>
                  <div className="skeuo-input-inset h-auto py-2 items-start">
                    <textarea
                      rows="3"
                      required
                      placeholder="Descreva as especificações técnicas, quantidades, valores ou notas fiscais envolvidas..."
                      value={formData.detalhes}
                      onChange={(e) => setFormData({ ...formData, detalhes: e.target.value })}
                      className="resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-metallic px-4 h-8 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-gel-green px-4 h-8 text-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Salvar Registro</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ModalMotion
        isOpen={isModalOpen && modalType === 'gerarRelatorio'}
        onClose={() => setIsModalOpen(false)}
        closeOnBackdrop={false}
        maxWidthClass="max-w-md"
        panelClassName="max-h-[90vh]"
      >
            <div className="skeuo-popover-header px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="skeuo-icon-capsule w-9 h-9">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  Emitir Relatório Personalizado
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn-metallic w-8 h-8 p-0 shrink-0"
              >
                <X className="w-4 h-4 text-wf-text-primary" />
              </button>
            </div>

            <form onSubmit={handleGenerateReportSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Tipo de Relatório
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={relatorioCustom.tipo}
                      onChange={(e) => setRelatorioCustom({ ...relatorioCustom, tipo: e.target.value })}
                      className="cursor-pointer"
                    >
                      <option value="DRE & Fluxo de Caixa Financeiro">DRE & Fluxo de Caixa Financeiro</option>
                      <option value="Inventário & Rastreabilidade do Rebanho">Inventário & Rastreabilidade do Rebanho</option>
                      <option value="Mapeamento & Produtividade de Safras">Mapeamento & Produtividade de Safras</option>
                      <option value="Frota, Horímetros & Manutenção de Veículos">Frota, Horímetros & Manutenção de Veículos</option>
                      <option value="Quadro de Funcionários & Custos de Equipe">Quadro de Funcionários & Custos de Equipe</option>
                      <option value="Relatório Geral Consolidado da Fazenda">Relatório Geral Consolidado da Fazenda</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Período Abrangido
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={relatorioCustom.periodo}
                      onChange={(e) => setRelatorioCustom({ ...relatorioCustom, periodo: e.target.value })}
                      className="cursor-pointer"
                    >
                      <option value="Safra Atual 2024/2025">Safra Atual 2024/2025</option>
                      <option value="Últimos 30 dias">Últimos 30 dias</option>
                      <option value="Últimos 90 dias">Últimos 90 dias</option>
                      <option value="Ano Vigente (2025)">Ano Vigente (2025)</option>
                      <option value="Histórico Completo">Histórico Completo</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Formato do Arquivo</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={relatorioCustom.formato}
                        onChange={(e) => setRelatorioCustom({ ...relatorioCustom, formato: e.target.value })}
                        className="cursor-pointer font-semibold"
                      >
                        <option value="PDF">Documento PDF</option>
                        <option value="XLSX">Planilha Excel (XLSX)</option>
                        <option value="CSV">Dados Brutos (CSV)</option>
                        <option value="JSON">Dados Estruturados (JSON)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="skeuo-checkbox-label">
                      <input
                        type="checkbox"
                        checked={relatorioCustom.incluirAuditoria}
                        onChange={(e) =>
                          setRelatorioCustom({
                            ...relatorioCustom,
                            incluirAuditoria: e.target.checked
                          })
                        }
                        className="sr-only"
                      />
                      <span className="skeuo-checkbox">
                        {relatorioCustom.incluirAuditoria && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="text-wf-text-primary font-bold">Incluir Logs</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-metallic px-4 h-8 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-gel-green px-4 h-8 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Gerar e Baixar</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Registro de Histórico"
        message="Deseja realmente remover este registro de log do histórico de auditoria?"
        itemName={deleteTarget ? `${deleteTarget.acao} (${deleteTarget.protocolo || deleteTarget.modulo})` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
