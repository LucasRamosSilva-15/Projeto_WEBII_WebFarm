import { useState, useEffect } from 'react';
import {
  Clock,
  Download,
  Layers,
  DollarSign,
  Wrench,
  Wheat,
  Check
} from 'lucide-react';
import { api } from '../services/api';

function getModuleIcon(modulo) {
  switch (modulo) {
    case 'pecuaria':
      return Layers;
    case 'financeiro':
      return DollarSign;
    case 'maquinas':
      return Wrench;
    case 'safra':
      return Wheat;
    default:
      return Layers;
  }
}

function getStatusBadge(status) {
  const st = String(status || '').toLowerCase();
  if (st.includes('conclu') || st.includes('sucesso') || st.includes('fatur') || st.includes('criado')) {
    return { pill: 'skeuo-badge skeuo-badge--online', led: 'led-online' };
  }
  if (st.includes('andamento') || st.includes('pendent') || st.includes('manuten')) {
    return { pill: 'skeuo-badge skeuo-badge--warning', led: 'led-warning' };
  }
  if (st.includes('cancel') || st.includes('erro') || st.includes('remov')) {
    return { pill: 'skeuo-badge skeuo-badge--danger', led: 'led-danger' };
  }
  return { pill: 'skeuo-badge skeuo-badge--category', led: 'led-online' };
}

function formatRelativeTime(dateString) {
  if (!dateString) return 'Recentemente';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const now = new Date();
  const isSameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  const timePart = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (isSameDay) {
    return `Hoje, ${timePart}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();
  if (isYesterday) {
    return `Ontem, ${timePart}`;
  }
  return `${date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}, ${timePart}`;
}

export default function RecentActivityTable() {
  const [filterModule, setFilterModule] = useState('todos');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadActivities() {
      try {
        const response = await api.historico.getAll({ limite: 10 });
        if (!active) return;
        const list = Array.isArray(response) ? response : response?.dados || [];
        const mapped = list.map((item) => {
          const user = item.responsavel || 'Operador';
          const userInitial = user.charAt(0).toUpperCase();
          const relTime = formatRelativeTime(item.dataHora || item.createdAt);
          const rawMod = (item.modulo || 'geral')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          const normalizedMod = rawMod.includes('pec')
            ? 'pecuaria'
            : rawMod.includes('maq')
            ? 'maquinas'
            : rawMod.includes('fin')
            ? 'financeiro'
            : rawMod.includes('saf') || rawMod.includes('lav')
            ? 'safra'
            : rawMod;
          const resolvedStatus =
            item.tipo_evento === 'criacao'
              ? 'Criado'
              : item.tipo_evento === 'remocao'
              ? 'Removido'
              : item.status || 'Concluído';

          return {
            id: item.id,
            moduleType: normalizedMod,
            time: item.data || relTime,
            badge: item.acao || item.titulo || item.tipo || 'Atividade',
            icon: getModuleIcon(normalizedMod),
            description: item.detalhes || item.descricao || item.acao,
            user,
            userInitial,
            isHighlightInitial:
              userInitial === 'L' || userInitial === 'A' || userInitial === 'R' || userInitial === 'H',
            status: resolvedStatus,
            statusBadge: getStatusBadge(resolvedStatus || item.tipo_evento),
            isToday: (item.data || '').includes('Hoje') || relTime.startsWith('Hoje')
          };
        });
        setActivities(mapped);
      } catch {
        setActivities([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadActivities();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    filterModule === 'todos'
      ? activities
      : activities.filter((a) => a.moduleType === filterModule);

  const filterTabs = [
    { id: 'todos', label: 'Todos' },
    { id: 'pecuaria', label: 'Pecuária' },
    { id: 'maquinas', label: 'Maquinários' },
    { id: 'financeiro', label: 'Financeiro' },
    { id: 'safra', label: 'Safra' }
  ];

  return (
    <section className="skeuo-card p-5 sm:p-6 flex flex-col gap-4 relative">
      {/* Folha vinha deslocada para fora/baixo para não encostar nos botões da última linha */}
      <img
        src="/assets/skeuo/leaf-vine-corner.svg"
        alt=""
        aria-hidden="true"
        style={{ bottom: '-10px', right: '-8px' }}
        className="leaf-shadow absolute w-20 h-14 pointer-events-none select-none z-20"
      />

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 relative z-10">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-wf-emerald-gel shrink-0" />
            <span>Atividades e Movimentações Recentes</span>
          </h3>
          <p className="text-[11.5px] text-wf-text-secondary">
            Histórico auditável de lançamentos de campo, maquinário e financeiro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar atividades por módulo">
            {filterTabs.map((tab) => {
              const active = filterModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterModule(tab.id)}
                  className={
                    active ? 'skeuo-segmented-item--active' : 'skeuo-segmented-item'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn-metallic w-8 h-8 p-0"
            title="Exportar dados CSV/PDF"
            aria-label="Exportar dados CSV/PDF"
          >
            <Download className="w-3.5 h-3.5 text-wf-text-primary" />
          </button>
        </div>
      </div>

      <div className="skeuo-table-frame relative z-10 overflow-x-auto">
        <table className="skeuo-table">
          <thead className="skeuo-table-head">
            <tr>
              <th>Data / Hora</th>
              <th>Módulo</th>
              <th>Descrição da Atividade</th>
              <th>Responsável</th>
              <th className="text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-wf-text-secondary text-xs">
                  Carregando histórico de movimentações...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-wf-text-secondary">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="skeuo-icon-capsule">
                      <Clock className="w-4 h-4" />
                    </div>
                    <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                      Nenhuma atividade recente registrada
                    </p>
                    <p className="text-xs text-wf-text-secondary">
                      As movimentações realizadas nos módulos aparecerão aqui automaticamente.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const Icon = item.icon;

                return (
                  <tr key={item.id}>
                    <td className="font-medium text-wf-text-primary whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            item.isToday
                              ? 'led-online'
                              : 'w-2 h-2 rounded-full bg-wf-border-control inline-block shrink-0'
                          }
                        />
                        <span className="tabular-nums">{item.time}</span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap">
                      <span className="skeuo-badge skeuo-badge--category">
                        <Icon className="w-3 h-3 text-wf-emerald-gel-dark shrink-0" />
                        <span>{item.badge}</span>
                      </span>
                    </td>

                    <td className="text-wf-text-primary font-bold">
                      {item.description}
                    </td>

                    <td className="text-wf-text-secondary whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center border ${
                            item.isHighlightInitial
                              ? 'bg-wf-emerald-gel text-white border-[#1A4E23]'
                              : 'bg-wf-inset-cream text-wf-text-primary border-wf-border-control'
                          }`}
                        >
                          {item.userInitial}
                        </div>
                        <span>{item.user}</span>
                      </div>
                    </td>

                    <td className="text-right whitespace-nowrap">
                      <span className={item.statusBadge.pill}>
                        <span className={item.statusBadge.led} />
                        <span>{item.status}</span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pr-10 text-xs text-wf-text-secondary relative z-10">
        <span className="text-emboss-light">
          Mostrando {filtered.length} lançamentos registrados
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-metallic px-3 h-7 text-[11px]"
            disabled
          >
            Anterior
          </button>
          <button
            type="button"
            className="btn-metallic px-3 h-7 text-[11px]"
          >
            Próxima
          </button>
        </div>
      </div>
    </section>
  );
}
