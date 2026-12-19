import { useState, useEffect } from 'react';
import { 
  MapPinOff, 
  Home, 
  ArrowLeft, 
  Sprout, 
  Tractor, 
  Users, 
  DollarSign, 
  Wheat, 
  BarChart3, 
  HelpCircle,
  LogIn,
  Search
} from 'lucide-react';

export default function NotFound({ onNavigate, user }) {
  const [requestedPath, setRequestedPath] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const full = (window.location.pathname || '') + (window.location.hash || '');
      setRequestedPath(full || '/rota-invalida');
    }
  }, []);

  const handleGoHome = () => {
    if (onNavigate) {
      onNavigate(user ? 'dashboard' : 'login');
    }
  };

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else if (onNavigate) {
      onNavigate(user ? 'dashboard' : 'login');
    }
  };

  const handleNavigateModule = (target) => {
    if (onNavigate) {
      if (user) {
        onNavigate(target);
      } else {
        onNavigate('login');
      }
    }
  };

  const modules = [
    { id: 'dashboard', label: 'Painel Central', icon: Home, desc: 'Visão consolidada da propriedade' },
    { id: 'animais', label: 'Pecuária & Rebanho', icon: Sprout, desc: 'Gestão de lotes, pesagens e vacinas' },
    { id: 'maquinas', label: 'Maquinários & Frotas', icon: Tractor, desc: 'Tratores, manutenções e horímetros' },
    { id: 'equipe', label: 'Equipe do Campo', icon: Users, desc: 'Colaboradores e registros de jornada' },
    { id: 'financeiro', label: 'Gestão Financeira', icon: DollarSign, desc: 'Fluxo de caixa, receitas e despesas' },
    { id: 'safra', label: 'Safras & Lavouras', icon: Wheat, desc: 'Talhões, plantio e colheitas' },
    { id: 'relatorios', label: 'Relatórios & BI', icon: BarChart3, desc: 'Métricas analíticas e exportações' }
  ];

  return (
    <div
      data-testid="not-found-page"
      className="skeuo-main-canvas min-h-screen text-wf-text-primary font-wf-body flex flex-col antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary"
    >
      <header className="skeuo-topbar sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
          <div
            onClick={handleGoHome}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="skeuo-wood w-10 h-10 rounded-lg p-1 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
              <img
                src="/images/logo_webFarm_1.svg"
                alt="Logo WebFarm"
                className="w-full h-full object-cover rounded bg-wf-parchment-light"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-wf-heading font-extrabold text-lg tracking-tight text-wf-text-primary group-hover:text-wf-emerald-gel-dark transition-colors text-emboss-light">
                WebFarm
              </span>
              <span className="skeuo-version-pill">2.0</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="skeuo-badge skeuo-badge--online">
                <span className="led-online" />
                <span>{user.fazenda || 'Fazenda Conectada'}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('login')}
                className="btn-metallic px-3.5 h-9 text-xs text-wf-text-primary"
              >
                <LogIn className="w-3.5 h-3.5 text-wf-text-secondary" />
                <span>Entrar no Sistema</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col justify-center">
        <div className="skeuo-card p-6 sm:p-10 relative">
          <img
            src="/assets/skeuo/leaf-corner-sprig-a.svg"
            alt=""
            aria-hidden="true"
            className="leaf-shadow hidden sm:block absolute -top-4 -right-3 w-16 h-14 -rotate-12 pointer-events-none select-none z-10"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="skeuo-badge skeuo-badge--warning uppercase tracking-wide mb-6">
              <MapPinOff className="w-3.5 h-3.5 text-wf-warning-text" />
              <span>Erro 404 • Talhão Não Mapeado</span>
            </div>

            <div className="mb-4 select-none">
              <div className="font-wf-heading text-7xl sm:text-9xl font-black text-wf-text-primary tracking-tighter text-emboss-light">
                4<span className="text-wf-emerald-gel">0</span>4
              </div>
            </div>

            <h1 className="font-wf-heading text-2xl sm:text-3xl font-extrabold text-wf-text-primary tracking-tight mb-2 text-emboss-light">
              Coordenada ou Rota Não Encontrada
            </h1>

            <p className="text-sm sm:text-base text-wf-text-secondary max-w-xl mb-6 leading-relaxed">
              A rota solicitada não corresponde a nenhum módulo operacional, documento ou talhão registrado na fazenda.
            </p>

            <div className="skeuo-input-inset w-full max-w-md mb-8 justify-between font-wf-mono text-xs text-wf-text-secondary">
              <div className="flex items-center gap-2 truncate min-w-0">
                <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <span className="text-wf-text-secondary shrink-0">Rota tentada:</span>
                <span className="font-bold text-wf-text-primary truncate">{requestedPath || '/rota-invalida'}</span>
              </div>
              <span className="skeuo-badge skeuo-badge--danger skeuo-badge--sm shrink-0 uppercase">
                Inexistente
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto mb-10">
              <button
                type="button"
                onClick={handleGoHome}
                className="btn-gel-green w-full sm:w-auto px-5 h-10 text-sm"
              >
                <Home className="w-4 h-4" />
                <span>{user ? 'Voltar ao Painel Geral' : 'Ir para a Página de Login'}</span>
              </button>

              <button
                type="button"
                onClick={handleGoBack}
                className="btn-metallic w-full sm:w-auto px-5 h-10 text-sm text-wf-text-primary"
              >
                <ArrowLeft className="w-4 h-4 text-wf-text-secondary" />
                <span>Voltar à Página Anterior</span>
              </button>
            </div>

            <div className="w-full pt-2">
              <div className="skeuo-groove mb-7" />
              <div className="text-left mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-wf-heading text-xs font-bold text-wf-emerald-gel-dark uppercase tracking-wider text-emboss-light">
                    Módulos Ativos do Sistema
                  </h2>
                  <p className="text-xs text-wf-text-secondary mt-0.5">
                    Selecione um dos módulos abaixo para continuar seu trabalho na fazenda:
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {modules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleNavigateModule(mod.id)}
                      className="skeuo-slot p-3.5 hover:border-wf-emerald-gel transition-all text-left flex items-start gap-3 group cursor-pointer"
                    >
                      <div className="skeuo-icon-capsule w-9 h-9 shrink-0 transition-transform group-hover:scale-105">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-wf-heading text-xs font-bold text-wf-text-primary group-hover:text-wf-emerald-gel-dark transition-colors truncate">
                          {mod.label}
                        </div>
                        <div className="text-[11px] text-wf-text-secondary truncate mt-0.5">
                          {mod.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-wf-text-secondary px-2">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
            <span>Dúvidas na navegação? Consulte a Central de Ajuda ou o Suporte ao Produtor.</span>
          </div>
          <div>
            <span>WebFarm Agro 2.0 • Todos os direitos reservados.</span>
          </div>
        </div>
      </main>
    </div>
  );
}
