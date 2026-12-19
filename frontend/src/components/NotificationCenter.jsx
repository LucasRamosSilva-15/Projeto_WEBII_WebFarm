import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  DollarSign,
  Truck,
  Layers,
  Wheat,
  Users,
  ShieldCheck,
  Clock,
  ExternalLink,
  X
} from 'lucide-react';
import { api } from '../services/api';

export default function NotificationCenter({ onNavigate, user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('todas');
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try {
      const stored = localStorage.getItem('webfarm_read_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const containerRef = useRef(null);

  const carregarNotificacoes = async () => {
    try {
      const [historicoRes, metricasRes] = await Promise.all([
        api.historico.getAll({ limite: 12 }).catch(() => []),
        api.dashboard.getMetricas().catch(() => null)
      ]);

      const listaHistorico = Array.isArray(historicoRes)
        ? historicoRes
        : (historicoRes?.dados || []);

      const geradas = [];

      if (metricasRes) {
        const saldo = metricasRes.financeiro?.saldoLiquido || 0;
        if (saldo < 0) {
          geradas.push({
            id: 'sys_saldo_negativo',
            titulo: 'Atenção ao Caixa',
            mensagem: `Saldo financeiro consolidado está negativo em R$ ${Math.abs(saldo).toLocaleString('pt-BR')}.`,
            modulo: 'financeiro',
            tipo: 'aviso',
            dataHora: 'Agora',
            prioridade: 1
          });
        }

        geradas.push({
          id: 'sys_conexao_servidor',
          titulo: 'Servidores Sincronizados',
          mensagem: 'Banco de dados da fazenda conectado com sucesso em nuvem.',
          modulo: 'sistema',
          tipo: 'sucesso',
          dataHora: 'Hoje',
          prioridade: 2
        });
      }

      listaHistorico.forEach((item) => {
        const rawMod = String(item.modulo || 'sistema').toLowerCase();
        let moduloAlvo = 'relatorios';
        let tipo = 'info';

        if (rawMod.includes('fin')) {
          moduloAlvo = 'financeiro';
          tipo = 'sucesso';
        } else if (rawMod.includes('pec') || rawMod.includes('anim')) {
          moduloAlvo = 'animais';
          tipo = 'info';
        } else if (rawMod.includes('maq') || rawMod.includes('frot')) {
          moduloAlvo = 'maquinas';
          tipo = 'aviso';
        } else if (rawMod.includes('saf') || rawMod.includes('prod') || rawMod.includes('lav')) {
          moduloAlvo = 'safra';
          tipo = 'sucesso';
        } else if (rawMod.includes('equ') || rawMod.includes('func')) {
          moduloAlvo = 'equipe';
          tipo = 'info';
        }

        geradas.push({
          id: `hist_${item.id}`,
          titulo: item.acao || item.titulo || 'Atividade Operacional',
          mensagem: item.detalhes || item.descricao || `Registro efetuado por ${item.responsavel || 'Operador'}.`,
          modulo: moduloAlvo,
          tipo,
          dataHora: item.data || 'Recentemente',
          responsavel: item.responsavel,
          prioridade: 3
        });
      });

      setNotifications(geradas);
    } catch {
      setNotifications([
        {
          id: 'sys_boas_vindas',
          titulo: 'Bem-vindo ao WebFarm',
          mensagem: 'Ambiente operacional carregado e pronto para monitoramento.',
          modulo: 'dashboard',
          tipo: 'sucesso',
          dataHora: 'Agora'
        }
      ]);
    }
  };

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const salvarLidas = (novasLidas) => {
    setReadIds(novasLidas);
    try {
      localStorage.setItem('webfarm_read_notifications', JSON.stringify(novasLidas));
    } catch {}
  };

  const handleMarcarComoLida = (id, e) => {
    if (e) e.stopPropagation();
    if (!readIds.includes(id)) {
      salvarLidas([...readIds, id]);
    }
  };

  const handleMarcarTodasComoLidas = () => {
    const todosIds = notifications.map((n) => n.id);
    salvarLidas(Array.from(new Set([...readIds, ...todosIds])));
  };

  const handleLimparLidas = () => {
    setNotifications((prev) => prev.filter((n) => !readIds.includes(n.id)));
  };

  const handleRemoverNotificacao = (id, e) => {
    if (e) e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    handleMarcarComoLida(id);
  };

  const handleNavegar = (moduloAlvo, notifId) => {
    handleMarcarComoLida(notifId);
    setIsOpen(false);

    if (onNavigate) {
      onNavigate(moduloAlvo);
      return;
    }

    if (moduloAlvo) {
      window.history.pushState(null, '', `/${moduloAlvo}`);
      window.dispatchEvent(new Event('popstate'));
    }
  };

  const unreadNotifications = notifications.filter((n) => !readIds.includes(n.id));
  const unreadCount = unreadNotifications.length;

  const listaExibida = activeTab === 'naoLidas'
    ? unreadNotifications
    : notifications;

  const getModuleIcon = (modulo) => {
    switch (modulo) {
      case 'financeiro':
        return <DollarSign className="w-3.5 h-3.5" />;
      case 'animais':
        return <Layers className="w-3.5 h-3.5" />;
      case 'maquinas':
        return <Truck className="w-3.5 h-3.5" />;
      case 'safra':
        return <Wheat className="w-3.5 h-3.5" />;
      case 'equipe':
        return <Users className="w-3.5 h-3.5" />;
      default:
        return <ShieldCheck className="w-3.5 h-3.5" />;
    }
  };

  const getIconContainerStyle = (modulo, tipo) => {
    if (tipo === 'aviso') {
      return 'skeuo-icon-capsule--danger';
    }
    switch (modulo) {
      case 'financeiro':
      case 'animais':
        return '';
      case 'maquinas':
      case 'safra':
        return 'skeuo-icon-capsule--warning';
      case 'equipe':
      default:
        return 'skeuo-icon-capsule--neutral';
    }
  };

  return (
    <div className="relative flex items-center" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="btn-metallic w-9 h-9 p-0 relative bell-hover"
        title="Central de Notificações"
      >
        <Bell className="w-4 h-4 bell-icon text-wf-text-primary transition-colors" />

        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.8 }}
            className="skeuo-notif-count absolute -top-1.5 -right-1.5"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 top-full mt-2 z-50 w-[340px] sm:w-[380px]"
          >
            <div className="skeuo-card skeuo-card--popover overflow-hidden flex flex-col max-h-[480px]">
              <div className="skeuo-popover-header px-4 py-3.5 flex items-center justify-between gap-2 relative z-10 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-wf-heading font-bold text-wf-text-primary text-emboss-light">
                    Notificações
                  </span>
                  {unreadCount > 0 && (
                    <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                      {unreadCount} nova{unreadCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarcarTodasComoLidas}
                      className="btn-metallic px-2.5 h-7 text-[11px] text-wf-emerald-gel-dark"
                      title="Marcar todas como lidas"
                    >
                      <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">Lidas</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Fechar notificações"
                    className="btn-metallic w-7 h-7 p-0"
                  >
                    <X className="w-3.5 h-3.5 text-wf-text-primary" />
                  </button>
                </div>
              </div>

              <div className="skeuo-popover-tabs flex items-center px-4 py-2 text-xs relative z-10 shrink-0">
                <div className="skeuo-segmented">
                  <button
                    type="button"
                    onClick={() => setActiveTab('todas')}
                    className={
                      activeTab === 'todas'
                        ? 'skeuo-segmented-item--active'
                        : 'skeuo-segmented-item'
                    }
                  >
                    Todas ({notifications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('naoLidas')}
                    className={`${
                      activeTab === 'naoLidas'
                        ? 'skeuo-segmented-item--active'
                        : 'skeuo-segmented-item'
                    } inline-flex items-center gap-1.5`}
                  >
                    <span>Não lidas</span>
                    {unreadCount > 0 && (
                      <span
                        className={`skeuo-tab-counter ${
                          activeTab === 'naoLidas'
                            ? 'skeuo-tab-counter--active'
                            : ''
                        }`}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto max-h-[324px] pb-1.5 relative z-10">
                {listaExibida.length === 0 ? (
                  <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
                    <div className="skeuo-icon-capsule mb-2">
                      <Check className="w-4 h-4" />
                    </div>
                    <p className="font-wf-heading text-xs font-bold text-wf-text-primary">
                      Tudo limpo por aqui
                    </p>
                    <p className="text-[11px] text-wf-text-secondary mt-0.5">
                      {activeTab === 'naoLidas'
                        ? 'Você leu todas as notificações recentes.'
                        : 'Nenhuma notificação registrada no momento.'}
                    </p>
                  </div>
                ) : (
                  listaExibida.map((item, idx) => {
                    const isRead = readIds.includes(item.id);
                    const isLast = idx === listaExibida.length - 1;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.18 }}
                        onClick={() => handleNavegar(item.modulo, item.id)}
                        className={`p-3.5 flex items-start gap-3 transition-colors duration-150 cursor-pointer group ${
                          !isLast ? 'skeuo-table-row-groove' : ''
                        } ${
                          isRead
                            ? 'skeuo-popover-item'
                            : 'skeuo-popover-item--unread'
                        }`}
                      >
                        <div className="mt-0.5 relative shrink-0">
                          <div
                            className={`skeuo-icon-capsule w-8 h-8 transition-transform group-hover:scale-105 ${getIconContainerStyle(
                              item.modulo,
                              item.tipo
                            )}`}
                          >
                            {getModuleIcon(item.modulo)}
                          </div>
                          {!isRead && (
                            <span className="led-online absolute -top-0.5 -right-0.5 border border-wf-parchment" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4
                              className={`text-xs font-bold truncate ${
                                isRead
                                  ? 'text-wf-text-secondary'
                                  : 'text-wf-text-primary group-hover:text-wf-emerald-gel'
                              }`}
                            >
                              {item.titulo}
                            </h4>
                            <span className="text-[10px] text-wf-text-secondary shrink-0 flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              <span>{item.dataHora}</span>
                            </span>
                          </div>

                          <p className="text-[11px] text-wf-text-secondary mt-0.5 leading-relaxed line-clamp-2">
                            {item.mensagem}
                          </p>

                          <div className="flex items-center justify-between mt-2 pt-0.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-wf-emerald-gel-dark group-hover:underline">
                              <span>Acessar módulo</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </span>

                            <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                              {!isRead && (
                                <button
                                  type="button"
                                  onClick={(e) => handleMarcarComoLida(item.id, e)}
                                  className="btn-metallic w-7 h-7 p-0"
                                  title="Marcar como lida"
                                >
                                  <Check className="w-3 h-3 text-wf-emerald-gel-dark" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => handleRemoverNotificacao(item.id, e)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Remover"
                              >
                                <Trash2 className="w-3 h-3 text-wf-danger" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>

              <div className="skeuo-groove-divider" />
              <div className="skeuo-popover-footer px-4 py-3 flex items-center justify-center gap-4 text-xs relative z-10 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavegar('relatorios', null)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-wf-emerald-gel-dark hover:underline cursor-pointer"
                >
                  <span>Ver Histórico Completo de Auditoria</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>

                {readIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleLimparLidas}
                    className="ml-auto text-[11px] font-bold text-wf-text-secondary hover:text-wf-text-primary cursor-pointer"
                  >
                    Limpar lidas
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
