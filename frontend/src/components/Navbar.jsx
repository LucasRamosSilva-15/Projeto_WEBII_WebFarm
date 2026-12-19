import { useState } from 'react';
import { Search, HelpCircle } from 'lucide-react';
import NotificationCenter from './NotificationCenter';
import HelpCenterModal from './HelpCenterModal';

export default function Navbar({ searchTerm = '', onSearchChange, user, onNavigate }) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const firstName = user?.nome ? user.nome.split(' ')[0] : 'Produtor';
  const farmName = user?.fazenda || 'Fazenda WebFarm';

  return (
    <header className="skeuo-topbar h-[72px] px-6 lg:px-8 sticky top-0 z-40 overflow-visible flex items-center justify-between gap-4 shrink-0">
      <div className="flex flex-col min-w-0">
        <h1 className="font-wf-heading text-[15px] font-bold text-wf-text-primary tracking-tight text-emboss-light truncate">
          Olá, {firstName}
        </h1>
        <p className="text-[11px] text-wf-text-secondary truncate">
          {farmName} • Quinta-feira, safra 2025/2026
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="skeuo-input-inset hidden md:flex justify-between w-72 lg:w-80">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Buscar brinco, operador, trator ou NF..."
              className="text-[11.5px]"
            />
          </div>
          <kbd className="skeuo-keycap">⌘K</kbd>
        </div>

        <div className="skeuo-badge skeuo-badge--online hidden sm:inline-flex">
          <span className="led-online" />
          <span className="text-[11px]">
            Ambiente Conectado • Servidores OK
          </span>
        </div>

        <NotificationCenter onNavigate={onNavigate} user={user} />

        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          className="btn-metallic w-9 h-9 p-0"
          title="Ajuda & Documentação"
        >
          <HelpCircle className="w-4 h-4 text-wf-text-primary" />
        </button>
      </div>

      <HelpCenterModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onNavigate={onNavigate}
      />
    </header>
  );
}
