import {
  isDemoMode,
  getDemoMetricas,
  demoList,
  demoCreate,
  demoUpdate,
  demoDelete
} from './demoData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.mensagem || `Erro ${response.status}: Falha na requisição`);
  }

  return response.json();
}

export const api = {
  animais: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('animais')) : request('/animais')),
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('animais', data)) : request('/animais', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('animais', id, data)) : request(`/animais/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('animais', id)) : request(`/animais/${id}`, { method: 'DELETE' }))
  },
  funcionarios: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('funcionarios')) : request('/funcionarios')),
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('funcionarios', data)) : request('/funcionarios', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('funcionarios', id, data)) : request(`/funcionarios/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('funcionarios', id)) : request(`/funcionarios/${id}`, { method: 'DELETE' }))
  },
  maquinas: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('maquinas')) : request('/maquinarios')),
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('maquinas', data)) : request('/maquinarios', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('maquinas', id, data)) : request(`/maquinarios/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('maquinas', id)) : request(`/maquinarios/${id}`, { method: 'DELETE' }))
  },
  producoes: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('producoes')) : request('/producoes')),
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('producoes', data)) : request('/producoes', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('producoes', id, data)) : request(`/producoes/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('producoes', id)) : request(`/producoes/${id}`, { method: 'DELETE' }))
  },
  transacoes: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('transacoes')) : request('/transacoes')),
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('transacoes', data)) : request('/transacoes', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('transacoes', id, data)) : request(`/transacoes/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('transacoes', id)) : request(`/transacoes/${id}`, { method: 'DELETE' }))
  },
  dashboard: {
    getMetricas: () => (isDemoMode() ? Promise.resolve(getDemoMetricas()) : request('/dashboard/metricas'))
  },
  historico: {
    getAll: (params = {}) => {
      if (isDemoMode()) {
        const list = demoList('historico');
        const limite = Number(params.limite || 0);
        return Promise.resolve(limite > 0 ? list.slice(0, limite) : list);
      }
      const query = new URLSearchParams(params).toString();
      return request(`/historico${query ? `?${query}` : ''}`);
    },
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('historico', data)) : request('/historico', { method: 'POST', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('historico', id)) : request(`/historico/${id}`, { method: 'DELETE' }))
  },
  fazendas: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('fazendas')) : request('/fazendas')),
    getById: (id) => {
      if (isDemoMode()) {
        const found = demoList('fazendas').find((f) => Number(f.id) === Number(id));
        return Promise.resolve(found || null);
      }
      return request(`/fazendas/${id}`);
    },
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('fazendas', data)) : request('/fazendas', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('fazendas', id, data)) : request(`/fazendas/${id}`, { method: 'PUT', body: data })),
    delete: (id) => (isDemoMode() ? Promise.resolve(demoDelete('fazendas', id)) : request(`/fazendas/${id}`, { method: 'DELETE' }))
  },
  produtores: {
    getAll: () => (isDemoMode() ? Promise.resolve(demoList('produtores')) : request('/produtores')),
    getById: (id) => {
      if (isDemoMode()) {
        const found = demoList('produtores').find((p) => Number(p.id) === Number(id));
        return Promise.resolve(found || null);
      }
      return request(`/produtores/${id}`);
    },
    create: (data) => (isDemoMode() ? Promise.resolve(demoCreate('produtores', data)) : request('/produtores', { method: 'POST', body: data })),
    update: (id, data) => (isDemoMode() ? Promise.resolve(demoUpdate('produtores', id, data)) : request(`/produtores/${id}`, { method: 'PUT', body: data }))
  },
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
    register: (userData) => request('/auth/register', { method: 'POST', body: userData })
  }
};
