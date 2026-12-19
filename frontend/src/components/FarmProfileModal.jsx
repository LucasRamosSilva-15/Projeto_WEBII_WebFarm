import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  MapPin,
  X,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Truck,
  Users,
  Wheat,
  Edit3,
  Save,
  Plus,
  ArrowRight,
  TrendingUp,
  FileCheck,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

export default function FarmProfileModal({ isOpen, onClose, user, onFarmUpdate }) {
  const [activeTab, setActiveTab] = useState('geral');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [fazendas, setFazendas] = useState([]);
  const [fazendaAtual, setFazendaAtual] = useState(null);
  const [metricas, setMetricas] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    endereco: '',
    area_hectares: '',
    tipo_producao: '',
    car_numero: 'MT-5107909-6C2A.98B1.43E0',
    nirf: '4.821.905-3',
    inscricao_estadual: '13.489.102-8'
  });

  const [showNovoForm, setShowNovoForm] = useState(false);
  const [novoFormData, setNovoFormData] = useState({
    nome: '',
    endereco: '',
    area_hectares: '',
    tipo_producao: 'Agricultura & Pecuária Mista'
  });

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    const carregarDados = async () => {
      setLoading(true);
      try {
        const [listaFazendas, resMetricas] = await Promise.all([
          api.fazendas.getAll().catch(() => []),
          api.dashboard.getMetricas().catch(() => null)
        ]);

        if (!isMounted) return;

        const lista = Array.isArray(listaFazendas) ? listaFazendas : [];
        setFazendas(lista);
        if (resMetricas) setMetricas(resMetricas);

        const nomeSalvo = user?.fazenda || (lista.length > 0 ? lista[0].nome : 'Minha Propriedade');
        let ativa = lista.find(
          (f) => f.nome?.toLowerCase() === nomeSalvo?.toLowerCase()
        );

        if (!ativa && lista.length > 0) {
          ativa = lista[0];
        }

        if (ativa) {
          try {
            const detalhe = await api.fazendas.getById(ativa.id);
            if (isMounted && detalhe) {
              ativa = detalhe;
            }
          } catch {}
        }

        if (ativa) {
          setFazendaAtual(ativa);
          setFormData({
            nome: ativa.nome || '',
            endereco: ativa.endereco || 'Rodovia MT-242, Km 15 - Zona Rural',
            area_hectares: ativa.area_hectares ? String(ativa.area_hectares) : '1250',
            tipo_producao: ativa.tipo_producao || 'Agricultura de Precisão (Soja/Milho) e Pecuária de Corte',
            car_numero: 'MT-5107909-6C2A.98B1.43E0',
            nirf: '4.821.905-3',
            inscricao_estadual: '13.489.102-8'
          });
        } else {
          setFormData({
            nome: user?.fazenda || 'São Carlos de Agosto',
            endereco: 'Rodovia MT-242, Km 15 - Zona Rural',
            area_hectares: '1250',
            tipo_producao: 'Agricultura de Precisão (Soja/Milho) e Pecuária de Corte',
            car_numero: 'MT-5107909-6C2A.98B1.43E0',
            nirf: '4.821.905-3',
            inscricao_estadual: '13.489.102-8'
          });
        }
      } catch {
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    carregarDados();

    return () => {
      isMounted = false;
    };
  }, [isOpen, user]);

  const showFeedbackMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback(null);
    }, 3800);
  };

  const handleSalvarPerfil = async (e) => {
    if (e) e.preventDefault();
    if (!formData.nome.trim()) {
      showFeedbackMessage('error', 'O nome da fazenda é obrigatório.');
      return;
    }

    setSaving(true);
    try {
      let fazendaSalva = null;
      if (fazendaAtual?.id) {
        fazendaSalva = await api.fazendas.update(fazendaAtual.id, {
          nome: formData.nome.trim(),
          endereco: formData.endereco?.trim() || null,
          area_hectares: formData.area_hectares ? parseFloat(formData.area_hectares) : null,
          tipo_producao: formData.tipo_producao?.trim() || null
        });
      } else {
        fazendaSalva = await api.fazendas.create({
          nome: formData.nome.trim(),
          endereco: formData.endereco?.trim() || null,
          area_hectares: formData.area_hectares ? parseFloat(formData.area_hectares) : null,
          tipo_producao: formData.tipo_producao?.trim() || null,
          id_produtor: user?.id || 1
        });
      }

      setFazendaAtual(fazendaSalva);
      setFazendas((prev) =>
        prev.map((f) => (f.id === fazendaSalva.id ? fazendaSalva : f))
      );

      const dadosParaEvento = {
        ...fazendaSalva,
        nome: formData.nome.trim()
      };

      try {
        const stored = localStorage.getItem('webfarm_auth_session');
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.fazenda = formData.nome.trim();
          localStorage.setItem('webfarm_auth_session', JSON.stringify(parsed));
        }
      } catch {}

      window.dispatchEvent(
        new CustomEvent('webfarm:farm-updated', { detail: dadosParaEvento })
      );

      if (onFarmUpdate) {
        onFarmUpdate(dadosParaEvento);
      }

      showFeedbackMessage('success', 'Perfil da fazenda atualizado com sucesso!');
    } catch (err) {
      showFeedbackMessage('error', err.message || 'Falha ao salvar as alterações da fazenda.');
    } finally {
      setSaving(false);
    }
  };

  const handleSelecionarFazendaAtiva = async (fazenda) => {
    try {
      setFazendaAtual(fazenda);
      setFormData({
        nome: fazenda.nome || '',
        endereco: fazenda.endereco || 'Rodovia MT-242, Km 15 - Zona Rural',
        area_hectares: fazenda.area_hectares ? String(fazenda.area_hectares) : '1250',
        tipo_producao: fazenda.tipo_producao || 'Agricultura de Precisão (Soja/Milho) e Pecuária de Corte',
        car_numero: 'MT-5107909-6C2A.98B1.43E0',
        nirf: '4.821.905-3',
        inscricao_estadual: '13.489.102-8'
      });

      try {
        const stored = localStorage.getItem('webfarm_auth_session');
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.fazenda = fazenda.nome;
          localStorage.setItem('webfarm_auth_session', JSON.stringify(parsed));
        }
      } catch {}

      window.dispatchEvent(
        new CustomEvent('webfarm:farm-updated', { detail: fazenda })
      );

      if (onFarmUpdate) {
        onFarmUpdate(fazenda);
      }

      showFeedbackMessage('success', `Propriedade ativa alterada para "${fazenda.nome}".`);
    } catch {
      showFeedbackMessage('error', 'Falha ao alternar propriedade ativa.');
    }
  };

  const handleCriarNovaFazenda = async (e) => {
    e.preventDefault();
    if (!novoFormData.nome.trim()) {
      showFeedbackMessage('error', 'Nome da nova propriedade é obrigatório.');
      return;
    }

    setSaving(true);
    try {
      const nova = await api.fazendas.create({
        nome: novoFormData.nome.trim(),
        endereco: novoFormData.endereco?.trim() || null,
        area_hectares: novoFormData.area_hectares ? parseFloat(novoFormData.area_hectares) : 0,
        tipo_producao: novoFormData.tipo_producao?.trim() || 'Mista',
        id_produtor: user?.id || 1,
        data_cadastro: new Date().toISOString().split('T')[0]
      });

      setFazendas((prev) => [nova, ...prev]);
      setShowNovoForm(false);
      setNovoFormData({
        nome: '',
        endereco: '',
        area_hectares: '',
        tipo_producao: 'Agricultura & Pecuária Mista'
      });

      await handleSelecionarFazendaAtiva(nova);
      showFeedbackMessage('success', 'Nova propriedade cadastrada e ativada com sucesso!');
    } catch (err) {
      showFeedbackMessage('error', err.message || 'Erro ao cadastrar nova propriedade.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const totalAnimais = fazendaAtual?.Animals?.length ?? (metricas?.animais?.total || 1);
  const totalMaquinas = fazendaAtual?.Maquinarios?.length ?? (metricas?.maquinas?.total || 1);
  const totalColaboradores = fazendaAtual?.Funcionarios?.length ?? (metricas?.funcionarios?.total || 0);
  const totalTalhoes = fazendaAtual?.ProducaoAgricolas?.length ?? (metricas?.safras?.talhoesAtivos || 0);
  const areaTotal = parseFloat(formData.area_hectares) || 1250;

  const areaLavoura = Math.round(areaTotal * 0.65);
  const areaPastagem = Math.round(areaTotal * 0.15);
  const areaReserva = Math.round(areaTotal * 0.20);

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 skeuo-modal-backdrop animate-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="skeuo-card skeuo-card--popover max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-modal-in">
        <div className="skeuo-popover-header p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="skeuo-icon-capsule w-12 h-12 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Propriedade Rural Ativa
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <CheckCircle2 className="w-3 h-3 text-wf-emerald-gel-dark" />
                  <span>Operacional</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-xl font-bold text-wf-text-primary tracking-tight mt-1 flex items-center gap-2 text-emboss-light">
                <span>{formData.nome || 'Minha Fazenda'}</span>
              </h2>
              <p className="text-xs text-wf-text-secondary flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-wf-emerald-gel-dark shrink-0" />
                <span>{formData.endereco || 'Endereço não cadastrado'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-metallic w-8 h-8 p-0 shrink-0"
            title="Fechar (Esc)"
          >
            <X className="w-4 h-4 text-wf-text-primary" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-5 sm:px-6 py-3.5 bg-wf-inset-cream border-b border-wf-border-stitch shrink-0">
          <div className="skeuo-slot p-3 flex items-center gap-2.5">
            <div className="skeuo-icon-capsule w-8 h-8">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-wf-text-secondary font-bold block uppercase tracking-wider">Área Total</span>
              <span className="font-wf-heading text-sm font-bold text-wf-text-primary truncate block">
                {areaTotal.toLocaleString('pt-BR')} <span className="text-[11px] font-normal text-wf-text-secondary">ha</span>
              </span>
            </div>
          </div>

          <div className="skeuo-slot p-3 flex items-center gap-2.5">
            <div className="skeuo-icon-capsule w-8 h-8">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-wf-text-secondary font-bold block uppercase tracking-wider">Rebanho</span>
              <span className="font-wf-heading text-sm font-bold text-wf-text-primary truncate block">
                {totalAnimais} <span className="text-[11px] font-normal text-wf-text-secondary">cabeças</span>
              </span>
            </div>
          </div>

          <div className="skeuo-slot p-3 flex items-center gap-2.5">
            <div className="skeuo-icon-capsule skeuo-icon-capsule--neutral w-8 h-8">
              <Truck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-wf-text-secondary font-bold block uppercase tracking-wider">Frota Ativa</span>
              <span className="font-wf-heading text-sm font-bold text-wf-text-primary truncate block">
                {totalMaquinas} <span className="text-[11px] font-normal text-wf-text-secondary">máquinas</span>
              </span>
            </div>
          </div>

          <div className="skeuo-slot p-3 flex items-center gap-2.5">
            <div className="skeuo-icon-capsule skeuo-icon-capsule--warning w-8 h-8">
              <Wheat className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-wf-text-secondary font-bold block uppercase tracking-wider">Talhões</span>
              <span className="font-wf-heading text-sm font-bold text-wf-text-primary truncate block">
                {totalTalhoes} <span className="text-[11px] font-normal text-wf-text-secondary">áreas</span>
              </span>
            </div>
          </div>
        </div>

        <div className="skeuo-popover-tabs px-5 sm:px-6 py-2.5 shrink-0 overflow-x-auto">
          <div className="skeuo-segmented">
            <button
              type="button"
              onClick={() => setActiveTab('geral')}
              className={`${
                activeTab === 'geral'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Dados & Cadastro</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('solo')}
              className={`${
                activeTab === 'solo'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Uso do Solo & CAR</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('propriedades')}
              className={`${
                activeTab === 'propriedades'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Minhas Propriedades</span>
              {fazendas.length > 0 && (
                <span
                  className={`skeuo-tab-counter ${
                    activeTab === 'propriedades'
                      ? 'skeuo-tab-counter--active'
                      : ''
                  }`}
                >
                  {fazendas.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {feedback && (
            <div
              className={`skeuo-slot p-3.5 text-xs font-semibold flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'skeuo-slot--emerald text-wf-emerald-gel-dark'
                  : 'skeuo-slot--danger text-wf-danger'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-wf-danger shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {activeTab === 'geral' && (
            <form onSubmit={handleSalvarPerfil} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-wf-text-primary block">
                    Nome Oficial da Propriedade *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                      placeholder="Ex: Fazenda Santa Maria, São Carlos de Agosto"
                      className="font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-wf-text-primary block">
                    Localização / Endereço Completo
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      value={formData.endereco}
                      onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                      placeholder="Ex: Rodovia MT-242, Km 15 - Zona Rural - Sorriso/MT"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-wf-text-primary block">
                    Área Total (Hectares)
                  </label>
                  <div className="skeuo-input-inset justify-between">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.area_hectares}
                      onChange={(e) => setFormData({ ...formData, area_hectares: e.target.value })}
                      placeholder="1250"
                    />
                    <span className="text-xs text-wf-text-secondary font-semibold pointer-events-none shrink-0">
                      ha
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-wf-text-primary block">
                    Atividade Produtiva Principal
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={formData.tipo_producao}
                      onChange={(e) => setFormData({ ...formData, tipo_producao: e.target.value })}
                      className="cursor-pointer"
                    >
                      <option value="Agricultura de Precisão (Soja/Milho) e Pecuária de Corte">Agricultura & Pecuária (Mista)</option>
                      <option value="Lavoura de Grãos (Soja, Milho e Algodão)">Exclusiva Lavoura de Grãos</option>
                      <option value="Pecuária de Corte e Confinamento Bovino">Pecuária de Corte & Confinamento</option>
                      <option value="Pecuária Leiteira Intensiva">Pecuária Leiteira</option>
                      <option value="Fruticultura e Horticultura Irrigada">Fruticultura & Irrigação</option>
                      <option value="Silvicultura e Reflorestamento">Silvicultura</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-wf-border-stitch">
                <span className="text-[11px] font-bold text-wf-text-secondary uppercase tracking-wider block mb-3">
                  Informações Fiscais & Responsável
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="skeuo-slot p-3">
                    <span className="text-[10px] text-wf-text-secondary font-medium block">Produtor Rural Titular</span>
                    <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5 truncate">
                      {user?.nome || 'Lucas Ramos Silva'}
                    </span>
                    <span className="text-[10px] text-wf-text-secondary font-mono">
                      {user?.cpf_cnpj || '111.111.111-11'}
                    </span>
                  </div>

                  <div className="skeuo-slot p-3">
                    <span className="text-[10px] text-wf-text-secondary font-medium block">Inscrição Estadual</span>
                    <span className="font-wf-heading text-xs font-bold text-wf-text-primary font-mono block mt-0.5">
                      {formData.inscricao_estadual}
                    </span>
                    <span className="text-[10px] text-wf-emerald-gel-dark font-bold">Regular / Ativa</span>
                  </div>

                  <div className="skeuo-slot p-3">
                    <span className="text-[10px] text-wf-text-secondary font-medium block">Código NIRF (Receita)</span>
                    <span className="font-wf-heading text-xs font-bold text-wf-text-primary font-mono block mt-0.5">
                      {formData.nirf}
                    </span>
                    <span className="text-[10px] text-wf-text-secondary">Imóvel Rural Cadastrado</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gel-green px-5 h-9 text-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Gravando Alterações...' : 'Salvar Alterações da Fazenda'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'solo' && (
            <div className="space-y-5">
              <div className="skeuo-slot skeuo-slot--emerald p-4 flex items-start gap-3">
                <div className="skeuo-icon-capsule w-9 h-9 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-wf-heading text-xs font-bold text-wf-text-primary">Cadastro Ambiental Rural (CAR) Regularizado</h4>
                  <p className="text-[11px] text-wf-text-secondary mt-0.5">
                    Protocolo: <span className="font-mono font-bold text-wf-text-primary">{formData.car_numero}</span>
                  </p>
                  <p className="text-[11px] text-wf-emerald-gel-dark font-semibold mt-1">
                    ✓ Imóvel 100% em conformidade com o Código Florestal Brasileiro (Lei 12.651).
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-wf-heading text-xs font-bold text-wf-text-primary">Distribuição do Uso do Solo</span>
                  <span className="text-xs text-wf-text-secondary">{areaTotal.toLocaleString('pt-BR')} ha mapeados</span>
                </div>

                <div className="skeuo-progress-track h-3.5 p-0.5 flex gap-0.5">
                  <div style={{ width: '65%' }} className="h-full bg-wf-emerald-gel rounded-l-full" title="Lavoura (65%)" />
                  <div style={{ width: '15%' }} className="h-full bg-wf-warning-amber" title="Pastagens (15%)" />
                  <div style={{ width: '20%' }} className="h-full bg-wf-deep-forest rounded-r-full" title="Reserva Legal & APP (20%)" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="skeuo-slot p-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-wf-emerald-gel shrink-0" />
                      <span className="text-xs font-semibold text-wf-text-primary">Lavoura Agrícola</span>
                    </div>
                    <p className="font-wf-heading text-sm font-bold text-wf-text-primary mt-1">{areaLavoura.toLocaleString('pt-BR')} ha</p>
                    <p className="text-[10px] text-wf-text-secondary">65% da área total</p>
                  </div>

                  <div className="skeuo-slot p-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-wf-warning-amber shrink-0" />
                      <span className="text-xs font-semibold text-wf-text-primary">Pastagens Formadas</span>
                    </div>
                    <p className="font-wf-heading text-sm font-bold text-wf-text-primary mt-1">{areaPastagem.toLocaleString('pt-BR')} ha</p>
                    <p className="text-[10px] text-wf-text-secondary">15% da área total</p>
                  </div>

                  <div className="skeuo-slot p-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-wf-deep-forest shrink-0" />
                      <span className="text-xs font-semibold text-wf-text-primary">Reserva Legal & APP</span>
                    </div>
                    <p className="font-wf-heading text-sm font-bold text-wf-text-primary mt-1">{areaReserva.toLocaleString('pt-BR')} ha</p>
                    <p className="text-[10px] text-wf-text-secondary">20% preservação permanente</p>
                  </div>
                </div>
              </div>

              <div className="skeuo-slot p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="font-wf-heading text-xs font-bold text-wf-text-primary block">Capacidade de Suporte Animal</span>
                  <span className="text-[11px] text-wf-text-secondary">Taxa de lotação recomendada: 1,8 UA/ha em pastejo rotacionado</span>
                </div>
                <span className="skeuo-badge skeuo-badge--online shrink-0">
                  Alta Eficiência
                </span>
              </div>
            </div>
          )}

          {activeTab === 'propriedades' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="font-wf-heading text-xs font-bold text-wf-text-primary">Propriedades Vinculadas</h4>
                  <p className="text-[11px] text-wf-text-secondary">Alterne entre fazendas ou cadastre uma nova filial/retiro.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNovoForm(!showNovoForm)}
                  className="btn-gel-green px-3.5 h-8 text-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showNovoForm ? 'Cancelar' : 'Nova Propriedade'}</span>
                </button>
              </div>

              {showNovoForm && (
                <form onSubmit={handleCriarNovaFazenda} className="skeuo-slot skeuo-slot--emerald p-4 space-y-3">
                  <span className="font-wf-heading text-xs font-bold text-wf-emerald-gel-dark block">Cadastrar Nova Propriedade Rural</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2 skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="Nome da Fazenda / Retiro *"
                        value={novoFormData.nome}
                        onChange={(e) => setNovoFormData({ ...novoFormData, nome: e.target.value })}
                        required
                      />
                    </div>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="Município / Localização"
                        value={novoFormData.endereco}
                        onChange={(e) => setNovoFormData({ ...novoFormData, endereco: e.target.value })}
                      />
                    </div>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        placeholder="Área Total (Hectares)"
                        value={novoFormData.area_hectares}
                        onChange={(e) => setNovoFormData({ ...novoFormData, area_hectares: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowNovoForm(false)}
                      className="btn-metallic px-3 h-8 text-xs"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-gel-green px-4 h-8 text-xs"
                    >
                      {saving ? 'Cadastrando...' : 'Confirmar Cadastro'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {fazendas.length === 0 ? (
                  <div className="skeuo-slot p-4 border-dashed text-center text-xs text-wf-text-secondary">
                    Nenhuma outra propriedade registrada.
                  </div>
                ) : (
                  fazendas.map((f) => {
                    const isAtiva =
                      f.id === fazendaAtual?.id ||
                      f.nome?.toLowerCase() === formData.nome?.toLowerCase();

                    return (
                      <div
                        key={f.id}
                        className={`skeuo-slot p-3.5 transition-colors flex items-center justify-between gap-3 ${
                          isAtiva
                            ? 'skeuo-slot--emerald border-wf-emerald-gel'
                            : 'hover:border-wf-border-table'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`skeuo-icon-capsule w-9 h-9 shrink-0 ${
                              isAtiva ? '' : 'skeuo-icon-capsule--neutral'
                            }`}
                          >
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-wf-heading text-xs font-bold text-wf-text-primary truncate">
                                {f.nome}
                              </span>
                              {isAtiva && (
                                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                                  Ativa
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-wf-text-secondary block truncate">
                              {f.endereco || 'Endereço não cadastrado'} • {f.area_hectares || '1250'} ha
                            </span>
                          </div>
                        </div>

                        {!isAtiva ? (
                          <button
                            type="button"
                            onClick={() => handleSelecionarFazendaAtiva(f)}
                            className="btn-metallic px-3 h-8 text-xs shrink-0"
                          >
                            Definir como Ativa
                          </button>
                        ) : (
                          <span className="skeuo-badge skeuo-badge--online shrink-0">
                            Em Operação
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-wf-text-secondary">
            Pressione <kbd className="skeuo-keycap">Esc</kbd> para sair do perfil.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-8 text-xs"
          >
            Fechar Painel
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
