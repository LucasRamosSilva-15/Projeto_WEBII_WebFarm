import { useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import MetricsGrid from '../components/MetricsGrid';
import ModulesGrid from '../components/ModulesGrid';
import RecentActivityTable from '../components/RecentActivityTable';
import GraficosDesempenho from '../components/GraficosDesempenho';
import Footer from '../components/Footer';
import { StaggerContainer, StaggerItem } from '../components/MotionPrimitives';

export default function Dashboard({ onNavigate, onLogout, user }) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSelectModule = (moduleId) => {
    if (onNavigate) {
      onNavigate(moduleId);
    }
  };

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="dashboard"
        onSelectModule={handleSelectModule}
        onLogout={onLogout}
        user={user}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          user={user}
          onNavigate={onNavigate}
        />

        <StaggerContainer as="main" className="flex-1 p-6 lg:p-8 max-w-[1280px] w-full mx-auto flex flex-col gap-6">
          <StaggerItem className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-wf-emerald-gel uppercase tracking-[0.06em] text-emboss-light">
                Visão Consolidada
              </span>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Painel Central de Operações
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Indicadores chave de pecuária, lavoura, maquinários e saúde financeira.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 pb-0.5">
              <button
                type="button"
                className="btn-metallic px-3.5 h-9"
              >
                <Calendar className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <span>Safra Atual 24/25</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('animais')}
                className="btn-gel-green px-4 h-9"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Novo Registro</span>
              </button>
            </div>
          </StaggerItem>

          <MetricsGrid />

          <StaggerItem>
            <RecentActivityTable />
          </StaggerItem>

          <StaggerItem>
            <GraficosDesempenho onNavigate={onNavigate} />
          </StaggerItem>

          <StaggerItem>
            <ModulesGrid onNavigateModule={handleSelectModule} />
          </StaggerItem>
        </StaggerContainer>

        <Footer user={user} />
      </div>
    </div>
  );
}
