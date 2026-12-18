import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEMO_USER,
  isDemoMode,
  resetDemoStore,
  clearDemoMode,
  getDemoMetricas,
  demoList,
  demoCreate,
  demoUpdate,
  demoDelete
} from '../services/demoData';
import { api } from '../services/api';

describe('Modo Demonstração (Fazenda Santa Aurora)', () => {
  beforeEach(() => {
    localStorage.clear();
    clearDemoMode();
  });

  it('retorna falso quando não está em modo demo', () => {
    expect(isDemoMode()).toBe(false);
  });

  it('retorna verdadeiro e fornece métricas reais da fazenda grande no modo demo', async () => {
    localStorage.setItem('webfarm_auth_session', JSON.stringify(DEMO_USER));
    resetDemoStore();

    expect(isDemoMode()).toBe(true);

    const metricas = await api.dashboard.getMetricas();
    expect(metricas.animais).toBe(18);
    expect(metricas.maquinas).toBe(12);
    expect(metricas.funcionarios).toBe(12);
    expect(metricas.talhoes).toBe(8);
    expect(metricas.financeiro.saldoLiquido).toBeGreaterThan(0);
  });

  it('permite criar, editar e excluir registros localmente no modo demo', () => {
    localStorage.setItem('webfarm_auth_session', JSON.stringify(DEMO_USER));
    resetDemoStore();

    const inicial = demoList('animais').length;
    const criado = demoCreate('animais', {
      codigo_brinco: 'SA-TEST-01',
      especie: 'Bovino',
      raca: 'Nelore',
      sexo: 'Macho',
      peso: 500,
      status: 'Saudável',
      origem: 'Nascido na Fazenda'
    });

    expect(demoList('animais').length).toBe(inicial + 1);

    const atualizado = demoUpdate('animais', criado.id, { peso: 525 });
    expect(atualizado.peso).toBe(525);

    demoDelete('animais', criado.id);
    expect(demoList('animais').length).toBe(inicial);

    const metricas = getDemoMetricas();
    expect(metricas.animais).toBe(inicial);
  });
});
