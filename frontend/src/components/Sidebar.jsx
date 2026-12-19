import { useState, useEffect } from 'react';
import {
  MapPin,
  ChevronsUpDown,
  LayoutDashboard,
  Layers,
  Truck,
  TrendingUp,
  Users,
  Wheat,
  FileText,
  LogOut
} from 'lucide-react';
import FarmProfileModal from './FarmProfileModal';

export default function Sidebar({ activeModule = 'dashboard', onSelectModule, onLogout, user }) {
  const [isFarmProfileOpen, setIsFarmProfileOpen] = useState(false);
  const [currentFarmName, setCurrentFarmName] = useState(user?.fazenda || 'São Carlos de Agosto');

  useEffect(() => {
    if (user?.fazenda) {
      setCurrentFarmName(user.fazenda);
    }
    const handleFarmChange = (e) => {
      if (e.detail?.nome) {
        setCurrentFarmName(e.detail.nome);
      }
    };
    window.addEventListener('webfarm:farm-updated', handleFarmChange);
    return () => window.removeEventListener('webfarm:farm-updated', handleFarmChange);
  }, [user?.fazenda]);

  const initials = user?.nome
    ? user.nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'WF';
  const userName = user?.nome || 'Produtor Rural';
  const userRole = user?.perfil || 'Administrador';

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Painel Principal',
      icon: LayoutDashboard,
      highlight: true
    },
    {
      id: 'animais',
      label: 'Animais & Rebanho',
      icon: Layers
    },
    {
      id: 'maquinas',
      label: 'Maquinários & Veículos',
      icon: Truck
    },
    {
      id: 'financeiro',
      label: 'Financeiro & Vendas',
      icon: TrendingUp
    },
    {
      id: 'equipe',
      label: 'Funcionários & Equipe',
      icon: Users
    },
    {
      id: 'safra',
      label: 'Produção Agrícola',
      icon: Wheat
    },
    {
      id: 'relatorios',
      label: 'Relatórios & Histórico',
      icon: FileText
    }
  ];

  return (
    <aside className="skeuo-sidebar min-h-screen text-wf-parchment-light flex flex-col justify-between sticky top-0 h-screen z-30 select-none">
      <div className="flex flex-col flex-1 overflow-y-auto px-4 pt-4 pb-3 gap-4">
        {/* Cabeçalho WebFarm 2.0 em moldura de madeira polida */}
        <div className="skeuo-wood rounded-xl p-2.5 flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-[#1E4627] border border-[#3E6D46] shadow-[inset_0_1px_2px_rgba(0,0,0,0.4),0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 p-1">
            <img
              src="/assets/skeuo/webfarm-emblem.svg"
              alt="Logo WebFarm"
              className="w-7 h-7 object-contain emblem-shadow"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-wf-heading text-[17px] font-bold tracking-tight text-wf-parchment-light leading-none text-emboss-dark">
                WebFarm
              </span>
              <span className="skeuo-version-pill">
                2.0
              </span>
            </div>
            <span className="text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#E4DCC6] mt-1 whitespace-nowrap">
              AGRO &amp; SERVICES
            </span>
          </div>
        </div>

        {/* Propriedade Ativa */}
        <div>
          <span className="text-[9px] font-bold tracking-[0.06em] uppercase text-[#9DC598] block mb-1.5 px-1">
            Propriedade Ativa
          </span>
          <button
            type="button"
            onClick={() => setIsFarmProfileOpen(true)}
            className="skeuo-sidebar-panel w-full flex items-center justify-between p-2.5 text-left group cursor-pointer hover:border-[#66B04E]/60 transition-colors"
            title="Ver e Gerenciar Perfil da Fazenda"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-md bg-[#2D7A3A]/45 text-[#B9E6A8] flex items-center justify-center shrink-0 border border-[#66B04E]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="font-wf-heading text-[13px] font-bold text-wf-parchment-light group-hover:text-white transition-colors truncate">
                  {currentFarmName}
                </p>
                <p className="text-[10px] text-[#B9D8B3] truncate">
                  {user?.email || 'Propriedade Ativa'}
                </p>
              </div>
            </div>
            <ChevronsUpDown className="w-3.5 h-3.5 text-[#9DC598] group-hover:text-white shrink-0 ml-1" />
          </button>
        </div>

        {/* Navegação em Madeira / Gel */}
        <nav className="flex flex-col gap-2" aria-label="Módulos do Sistema">
          <p className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#9DC598] px-1">
            Módulos do Sistema
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectModule && onSelectModule(item.id)}
                className={`skeuo-wood-btn ${isActive ? 'skeuo-wood-btn--active' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-wf-parchment'
                  }`}
                />
                <span className="flex-1 text-left truncate">{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold py-0.5 px-1.5 rounded ${
                      isActive
                        ? 'bg-[#14301B]/60 text-white'
                        : 'bg-[#14301B]/60 text-[#B9D8B3]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Rodapé da Sidebar: Ambiente Seguro + Card do Produtor em Madeira */}
      <div className="px-4 pb-4 pt-2 flex flex-col gap-2.5 shrink-0">
        <div className="skeuo-sidebar-panel border-dashed border-[#4E7B55]/65 px-3 py-2 flex items-center gap-2.5">
          <span className="led-online" />
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-[#D2E2CE] block leading-tight">
              Ambiente Seguro • SSL
            </span>
            <span className="text-[9.5px] text-[#9DC598] block leading-tight mt-0.5 truncate">
              Sincronização em nuvem ativa
            </span>
          </div>
        </div>

        <div className="skeuo-wood rounded-lg p-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-[#14301B] border border-[#5C3D24] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center text-wf-parchment-light font-wf-heading text-xs font-bold">
                {initials}
              </div>
              <span className="led-online absolute -bottom-0.5 -right-0.5 border border-[#14301B]" />
            </div>
            <div className="min-w-0">
              <p className="font-wf-heading text-[12px] font-bold text-wf-parchment-light leading-tight truncate">
                {userName}
              </p>
              <span className="text-[10px] text-[#E4DCC6] leading-tight block truncate">
                {userRole}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sair do sistema"
            className="p-1.5 text-[#F6ECE0]/80 hover:text-white hover:bg-[#14301B]/60 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <FarmProfileModal
        isOpen={isFarmProfileOpen}
        onClose={() => setIsFarmProfileOpen(false)}
        user={user}
        onFarmUpdate={(novaFazenda) => setCurrentFarmName(novaFazenda.nome)}
      />
    </aside>
  );
}
