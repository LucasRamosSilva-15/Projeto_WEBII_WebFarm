const DEMO_STORE_KEY = 'webfarm_demo_store';
const SESSION_KEY = 'webfarm_auth_session';

export const DEMO_USER = {
  id: 999,
  nome: 'Henrique Albuquerque',
  email: 'diretoria@santaaurora.agro.br',
  perfil: 'Diretor Geral (Demo)',
  fazenda: 'Fazenda Santa Aurora',
  isDemo: true,
  fazenda_dados: {
    id: 1,
    nome: 'Fazenda Santa Aurora Agropecuária',
    cidade: 'Sorriso',
    estado: 'MT',
    areaTotal: 5400,
    proprietario: 'Henrique Albuquerque',
    inscricaoEstadual: '13.482.910-4'
  }
};

function formatDateMonthsAgo(monthsAgo, day = 15) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatIsoMonthsAgo(monthsAgo, day = 15) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  return d.toISOString();
}

export function createInitialDemoStore() {
  return {
    animais: [
      { id: 1, codigo_brinco: 'SA-NEL-1042', especie: 'Bovino', raca: 'Nelore', sexo: 'Macho', peso: 562, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 2, codigo_brinco: 'SA-NEL-1043', especie: 'Bovino', raca: 'Nelore', sexo: 'Macho', peso: 548, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 3, codigo_brinco: 'SA-NEL-1044', especie: 'Bovino', raca: 'Nelore', sexo: 'Fêmea', peso: 476, status: 'Prenha', origem: 'Nascido na Fazenda' },
      { id: 4, codigo_brinco: 'SA-ANG-2011', especie: 'Bovino', raca: 'Angus', sexo: 'Macho', peso: 615, status: 'Saudável', origem: 'Comprado' },
      { id: 5, codigo_brinco: 'SA-ANG-2012', especie: 'Bovino', raca: 'Angus', sexo: 'Macho', peso: 598, status: 'Saudável', origem: 'Comprado' },
      { id: 6, codigo_brinco: 'SA-ANG-2015', especie: 'Bovino', raca: 'Angus', sexo: 'Fêmea', peso: 504, status: 'Prenha', origem: 'Nascido na Fazenda' },
      { id: 7, codigo_brinco: 'SA-BRM-3004', especie: 'Bovino', raca: 'Brahman', sexo: 'Macho', peso: 640, status: 'Saudável', origem: 'Comprado' },
      { id: 8, codigo_brinco: 'SA-BRM-3008', especie: 'Bovino', raca: 'Brahman', sexo: 'Fêmea', peso: 518, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 9, codigo_brinco: 'SA-SEN-4001', especie: 'Bovino', raca: 'Senepol', sexo: 'Macho', peso: 575, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 10, codigo_brinco: 'SA-SEN-4006', especie: 'Bovino', raca: 'Senepol', sexo: 'Fêmea', peso: 468, status: 'Em Tratamento', origem: 'Nascido na Fazenda' },
      { id: 11, codigo_brinco: 'SA-NEL-1089', especie: 'Bovino', raca: 'Nelore', sexo: 'Macho', peso: 534, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 12, codigo_brinco: 'SA-NEL-1090', especie: 'Bovino', raca: 'Nelore', sexo: 'Fêmea', peso: 482, status: 'Prenha', origem: 'Nascido na Fazenda' },
      { id: 13, codigo_brinco: 'SA-ANG-2030', especie: 'Bovino', raca: 'Angus', sexo: 'Macho', peso: 589, status: 'Saudável', origem: 'Comprado' },
      { id: 14, codigo_brinco: 'SA-BRM-3021', especie: 'Bovino', raca: 'Brahman', sexo: 'Macho', peso: 622, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 15, codigo_brinco: 'SA-EQ-0102', especie: 'Equino', raca: 'Quarto de Milha', sexo: 'Macho', peso: 495, status: 'Saudável', origem: 'Comprado' },
      { id: 16, codigo_brinco: 'SA-EQ-0105', especie: 'Equino', raca: 'Mangalarga', sexo: 'Fêmea', peso: 440, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 17, codigo_brinco: 'SA-NEL-1102', especie: 'Bovino', raca: 'Nelore', sexo: 'Macho', peso: 556, status: 'Saudável', origem: 'Nascido na Fazenda' },
      { id: 18, codigo_brinco: 'SA-ANG-2045', especie: 'Bovino', raca: 'Angus', sexo: 'Fêmea', peso: 490, status: 'Em Tratamento', origem: 'Comprado' }
    ],
    funcionarios: [
      { id: 1, nome: 'Carlos Eduardo Nogueira', cpf: '342.819.450-12', funcao: 'Gerente de Operações', cell: '(66) 99812-3301', salario: 14500, status: 'Ativo', data_admissao: '10/03/2019' },
      { id: 2, nome: 'Dra. Mariana Vasconcelos', cpf: '481.209.331-04', funcao: 'Engenheira Agrônoma', cell: '(66) 99744-1120', salario: 12800, status: 'Ativo', data_admissao: '15/07/2020' },
      { id: 3, nome: 'Dr. Roberto Ferreira Lima', cpf: '219.884.612-88', funcao: 'Médico Veterinário', cell: '(66) 99610-4482', salario: 11900, status: 'Ativo', data_admissao: '02/02/2021' },
      { id: 4, nome: 'Antônio Marcos da Silva', cpf: '503.112.748-51', funcao: 'Vaqueiro Líder', cell: '(66) 99923-7741', salario: 5200, status: 'Ativo', data_admissao: '18/08/2018' },
      { id: 5, nome: 'José Wellington Rocha', cpf: '614.773.920-30', funcao: 'Operador de Colheitadeira', cell: '(66) 99851-9022', salario: 6400, status: 'Ativo', data_admissao: '04/05/2020' },
      { id: 6, nome: 'Rafael dos Santos Pinto', cpf: '728.401.559-77', funcao: 'Operador de Trator', cell: '(66) 99708-6613', salario: 4900, status: 'Ativo', data_admissao: '21/09/2021' },
      { id: 7, nome: 'Lucas Gabriel Mendes', cpf: '835.614.203-19', funcao: 'Operador de Pulverizador', cell: '(66) 99689-5504', salario: 5600, status: 'Ativo', data_admissao: '12/01/2022' },
      { id: 8, nome: 'Fernando Henrique Costa', cpf: '192.345.678-90', funcao: 'Mecânico Chefe de Frota', cell: '(66) 99945-2218', salario: 7200, status: 'Ativo', data_admissao: '03/11/2019' },
      { id: 9, nome: 'Juliana Aparecida Souza', cpf: '405.882.147-63', funcao: 'Analista Financeiro Rural', cell: '(66) 99817-8840', salario: 6800, status: 'Ativo', data_admissao: '07/04/2022' },
      { id: 10, nome: 'Pedro Paulo Oliveira', cpf: '551.903.412-25', funcao: 'Motorista Graneleiro', cell: '(66) 99733-1905', salario: 5100, status: 'Ativo', data_admissao: '14/06/2021' },
      { id: 11, nome: 'Marcelo Ribeiro Campos', cpf: '667.120.894-41', funcao: 'Técnico em Agricultura de Precisão', cell: '(66) 99640-7731', salario: 8300, status: 'Ativo', data_admissao: '09/01/2023' },
      { id: 12, nome: 'Sebastião Almeida Júnior', cpf: '774.231.905-62', funcao: 'Encarregado de Silo', cell: '(66) 99911-3349', salario: 4800, status: 'Ativo', data_admissao: '25/10/2020' }
    ],
    maquinas: [
      { id: 1, prefixo: 'TR-01', tipo: 'Trator', marca: 'John Deere', modelo: '8R 410', ano: '2023', horimetro: 1420, status: 'Operando', operador: 'Rafael dos Santos', ultimaRevisao: '1.250 hrs', proximaRevisao: '1.750 hrs' },
      { id: 2, prefixo: 'TR-02', tipo: 'Trator', marca: 'Case IH', modelo: 'Magnum 340', ano: '2022', horimetro: 2180, status: 'Operando', operador: 'Rafael dos Santos', ultimaRevisao: '2.000 hrs', proximaRevisao: '2.500 hrs' },
      { id: 3, prefixo: 'TR-03', tipo: 'Trator', marca: 'Massey Ferguson', modelo: 'MF 8737 S', ano: '2021', horimetro: 3040, status: 'Manutenção', operador: 'Fernando Henrique', ultimaRevisao: '2.750 hrs', proximaRevisao: '3.000 hrs' },
      { id: 4, prefixo: 'CL-01', tipo: 'Colheitadeira', marca: 'Case IH', modelo: 'Axial-Flow 9250', ano: '2024', horimetro: 685, status: 'Operando', operador: 'José Wellington', ultimaRevisao: '500 hrs', proximaRevisao: '1.000 hrs' },
      { id: 5, prefixo: 'CL-02', tipo: 'Colheitadeira', marca: 'John Deere', modelo: 'S790', ano: '2023', horimetro: 1120, status: 'Operando', operador: 'José Wellington', ultimaRevisao: '1.000 hrs', proximaRevisao: '1.500 hrs' },
      { id: 6, prefixo: 'PV-01', tipo: 'Pulverizador', marca: 'Jacto', modelo: 'Uniport 4530', ano: '2024', horimetro: 540, status: 'Operando', operador: 'Lucas Gabriel', ultimaRevisao: '500 hrs', proximaRevisao: '1.000 hrs' },
      { id: 7, prefixo: 'PV-02', tipo: 'Pulverizador', marca: 'John Deere', modelo: 'M4040', ano: '2022', horimetro: 1690, status: 'Parado', operador: 'Lucas Gabriel', ultimaRevisao: '1.500 hrs', proximaRevisao: '2.000 hrs' },
      { id: 8, prefixo: 'PL-01', tipo: 'Plantadeira', marca: 'John Deere', modelo: 'DB90 36 Linhas', ano: '2023', horimetro: 810, status: 'Operando', operador: 'Rafael dos Santos', ultimaRevisao: '750 hrs', proximaRevisao: '1.250 hrs' },
      { id: 9, prefixo: 'CM-01', tipo: 'Caminhão', marca: 'Scania', modelo: 'R540 6x4 Graneleiro', ano: '2023', horimetro: 42100, status: 'Operando', operador: 'Pedro Paulo', ultimaRevisao: '40.000 km', proximaRevisao: '50.000 km' },
      { id: 10, prefixo: 'CM-02', tipo: 'Caminhão', marca: 'Volvo', modelo: 'FH 540 Rodotrem', ano: '2022', horimetro: 68400, status: 'Operando', operador: 'Pedro Paulo', ultimaRevisao: '65.000 km', proximaRevisao: '75.000 km' },
      { id: 11, prefixo: 'PA-01', tipo: 'Pá Carregadeira', marca: 'Volvo', modelo: 'L60F', ano: '2021', horimetro: 3450, status: 'Manutenção', operador: 'Sebastião Almeida', ultimaRevisao: '3.200 hrs', proximaRevisao: '3.500 hrs' },
      { id: 12, prefixo: 'DR-01', tipo: 'Drone Agrícola', marca: 'DJI', modelo: 'Agras T50', ano: '2024', horimetro: 195, status: 'Operando', operador: 'Marcelo Ribeiro', ultimaRevisao: '150 hrs', proximaRevisao: '300 hrs' }
    ],
    producoes: [
      { id: 1, nome: 'Talhão A1 - Sede Norte', cultura: 'Soja', variedade: 'BMX Desafio RR', areaHa: 850, dataPlantio: '18/09/2026', estagio: 'Enchimento de Grãos', previsaoColheita: '22/01/2027', produtividadeEstimada: '72 sc/ha', status: 'Em Desenvolvimento' },
      { id: 2, nome: 'Talhão A2 - Chapadão', cultura: 'Soja', variedade: 'Monsoy 8349 IPRO', areaHa: 720, dataPlantio: '24/09/2026', estagio: 'Floração', previsaoColheita: '28/01/2027', produtividadeEstimada: '68 sc/ha', status: 'Em Desenvolvimento' },
      { id: 3, nome: 'Talhão B1 - Vale do Rio', cultura: 'Milho', variedade: 'Pioneer P3898 VYHR', areaHa: 640, dataPlantio: '02/02/2026', estagio: 'Maturação Fisiológica', previsaoColheita: '15/06/2026', produtividadeEstimada: '148 sc/ha', status: 'Pronto para Colheita' },
      { id: 4, nome: 'Talhão B2 - Divisa Leste', cultura: 'Milho', variedade: 'Agroceres AG8700', areaHa: 510, dataPlantio: '10/02/2026', estagio: 'Pendoamento', previsaoColheita: '25/06/2026', produtividadeEstimada: '139 sc/ha', status: 'Em Desenvolvimento' },
      { id: 5, nome: 'Talhão C1 - Pivô Central 01', cultura: 'Algodão', variedade: 'FM 975 WS', areaHa: 480, dataPlantio: '15/12/2025', estagio: 'Abertura de Capulhos', previsaoColheita: '18/07/2026', produtividadeEstimada: '325 @/ha', status: 'Pronto para Colheita' },
      { id: 6, nome: 'Talhão C2 - Pivô Central 02', cultura: 'Feijão', variedade: 'BRS Estilo', areaHa: 220, dataPlantio: '05/05/2026', estagio: 'Desenvolvimento Vegetativo', previsaoColheita: '12/08/2026', produtividadeEstimada: '52 sc/ha', status: 'Em Desenvolvimento' },
      { id: 7, nome: 'Talhão D1 - Retiro Boa Esperança', cultura: 'Soja', variedade: 'Brasmax Foco IPRO', areaHa: 960, dataPlantio: '14/09/2026', estagio: 'Maturação', previsaoColheita: '12/01/2027', produtividadeEstimada: '74 sc/ha', status: 'Pronto para Colheita' },
      { id: 8, nome: 'Talhão E1 - Área de Integração', cultura: 'Sorgo', variedade: 'BRS 373', areaHa: 340, dataPlantio: '20/03/2026', estagio: 'Enchimento de Grãos', previsaoColheita: '10/07/2026', produtividadeEstimada: '95 sc/ha', status: 'Em Desenvolvimento' }
    ],
    transacoes: [
      { id: 1, tipo: 'entrada', categoria: 'Venda de Safra', descricao: 'Contrato Soja Exportação - 12.500 sacas (Silo Norte)', valor: 1625000, data: formatDateMonthsAgo(0, 12), status: 'Recebido', comprovante: 'NFP-e 004812' },
      { id: 2, tipo: 'saida', categoria: 'Insumos Agrícolas', descricao: 'Fertilizantes NPK 02-20-20 (Lote Talhão A1/A2)', valor: 418500, data: formatDateMonthsAgo(0, 6), status: 'Pago', comprovante: 'NF 88120' },
      { id: 3, tipo: 'entrada', categoria: 'Venda de Gado', descricao: 'Abate Lote Boi Gordo Nelore (140 cabeças)', valor: 598000, data: formatDateMonthsAgo(1, 22), status: 'Recebido', comprovante: 'NFP-e 004765' },
      { id: 4, tipo: 'saida', categoria: 'Combustível', descricao: 'Diesel S10 Agrícola - 48.000 Litros', valor: 283200, data: formatDateMonthsAgo(1, 10), status: 'Pago', comprovante: 'NF 31204' },
      { id: 5, tipo: 'saida', categoria: 'Folha de Pagamento', descricao: 'Folha Mensal Equipe Sede e Retiro', valor: 118400, data: formatDateMonthsAgo(1, 5), status: 'Pago', comprovante: 'FOLHA-M1' },
      { id: 6, tipo: 'entrada', categoria: 'Venda de Safra', descricao: 'Milho Safrinha - 18.000 sacas (Trading Bunge)', valor: 1098000, data: formatDateMonthsAgo(2, 19), status: 'Recebido', comprovante: 'NFP-e 004690' },
      { id: 7, tipo: 'saida', categoria: 'Defensivos', descricao: 'Fungicidas e Herbicidas Preventivos Safra 26/27', valor: 356000, data: formatDateMonthsAgo(2, 8), status: 'Pago', comprovante: 'NF 90451' },
      { id: 8, tipo: 'entrada', categoria: 'Algodão em Pluma', descricao: 'Entrega Fardões Algodão Pivô 01 (2.400 @)', valor: 744000, data: formatDateMonthsAgo(3, 24), status: 'Recebido', comprovante: 'NFP-e 004611' },
      { id: 9, tipo: 'saida', categoria: 'Manutenção de Frota', descricao: 'Revisão Preventiva Colheitadeiras e Tratores', valor: 142800, data: formatDateMonthsAgo(3, 14), status: 'Pago', comprovante: 'OS-7740' },
      { id: 10, tipo: 'entrada', categoria: 'Venda de Gado', descricao: 'Venda Bezerros Angus PO (95 cabeças)', valor: 412000, data: formatDateMonthsAgo(4, 21), status: 'Recebido', comprovante: 'NFP-e 004508' },
      { id: 11, tipo: 'saida', categoria: 'Energia e Irrigação', descricao: 'Energia Elétrica Pivôs Centrais e Silos', valor: 89600, data: formatDateMonthsAgo(4, 9), status: 'Pago', comprovante: 'FAT-2026-04' },
      { id: 12, tipo: 'saida', categoria: 'Logística e Frete', descricao: 'Frete Rodotrem Escoamento Porto Santos', valor: 234000, data: formatDateMonthsAgo(4, 3), status: 'Pago', comprovante: 'CTE-99104' },
      { id: 13, tipo: 'entrada', categoria: 'Venda de Safra', descricao: 'Soja Comercial - 9.800 sacas (Cooperativa)', valor: 1254400, data: formatDateMonthsAgo(5, 18), status: 'Recebido', comprovante: 'NFP-e 004412' },
      { id: 14, tipo: 'saida', categoria: 'Sementes Certificadas', descricao: 'Sementes Soja e Milho Alta Tecnologia', valor: 392000, data: formatDateMonthsAgo(5, 7), status: 'Pago', comprovante: 'NF 75210' }
    ],
    historico: [
      { id: 1, modulo: 'Financeiro', acao: 'Venda de Safra Liquidada', detalhes: 'Recebimento de R$ 1.625.000,00 referente a 12.500 sacas de soja.', responsavel: 'Juliana Aparecida', data: formatDateMonthsAgo(0, 12), dataHora: formatIsoMonthsAgo(0, 12), protocolo: 'WF-FIN-8821', status: 'Concluído' },
      { id: 2, modulo: 'Maquinário', acao: 'Ordem de Serviço Aberta', detalhes: 'Manutenção hidráulica programada no trator TR-03 (MF 8737 S).', responsavel: 'Fernando Henrique', data: formatDateMonthsAgo(0, 11), dataHora: formatIsoMonthsAgo(0, 11), protocolo: 'WF-MAQ-4410', status: 'Em andamento' },
      { id: 3, modulo: 'Safra', acao: 'Aplicação Concluída', detalhes: 'Pulverização com drone DJI T50 finalizada em 340 ha do Talhão A1.', responsavel: 'Marcelo Ribeiro', data: formatDateMonthsAgo(0, 10), dataHora: formatIsoMonthsAgo(0, 10), protocolo: 'WF-SAF-5519', status: 'Concluído' },
      { id: 4, modulo: 'Pecuária', acao: 'Pesagem de Lote Nelore', detalhes: 'Pesagem de 180 cabeças registrada com média de 554 kg e GMD 1,24 kg/dia.', responsavel: 'Dr. Roberto Ferreira', data: formatDateMonthsAgo(0, 9), dataHora: formatIsoMonthsAgo(0, 9), protocolo: 'WF-PEC-3102', status: 'Concluído' },
      { id: 5, modulo: 'Financeiro', acao: 'Compra de Fertilizantes', detalhes: 'Pagamento de R$ 418.500,00 referente ao lote NPK 02-20-20.', responsavel: 'Juliana Aparecida', data: formatDateMonthsAgo(0, 6), dataHora: formatIsoMonthsAgo(0, 6), protocolo: 'WF-FIN-8790', status: 'Concluído' },
      { id: 6, modulo: 'Equipe', acao: 'Escala de Colheita Atualizada', detalhes: 'Turnos de operadores ajustados para janela de colheita do Talhão D1.', responsavel: 'Carlos Eduardo', data: formatDateMonthsAgo(0, 4), dataHora: formatIsoMonthsAgo(0, 4), protocolo: 'WF-EQU-2104', status: 'Concluído' },
      { id: 7, modulo: 'Pecuária', acao: 'Protocolo Sanitário', detalhes: 'Vacinação aftosa e reforço mineral aplicados no Retiro Boa Esperança.', responsavel: 'Antônio Marcos', data: formatDateMonthsAgo(1, 24), dataHora: formatIsoMonthsAgo(1, 24), protocolo: 'WF-PEC-3044', status: 'Concluído' },
      { id: 8, modulo: 'Safra', acao: 'Monitoramento Satélite', detalhes: 'Índice NDVI médio de 0,84 registrado no Talhão A2 - Chapadão.', responsavel: 'Dra. Mariana Vasconcelos', data: formatDateMonthsAgo(1, 20), dataHora: formatIsoMonthsAgo(1, 20), protocolo: 'WF-SAF-5401', status: 'Concluído' },
      { id: 9, modulo: 'Maquinário', acao: 'Revisão Preventiva Concluída', detalhes: 'Colheitadeira CL-01 (Axial-Flow 9250) liberada com 500 hrs revisadas.', responsavel: 'Fernando Henrique', data: formatDateMonthsAgo(1, 15), dataHora: formatIsoMonthsAgo(1, 15), protocolo: 'WF-MAQ-4388', status: 'Concluído' },
      { id: 10, modulo: 'Financeiro', acao: 'Abastecimento de Diesel S10', detalhes: 'Entrada de 48.000 litros nos tanques da sede central.', responsavel: 'Sebastião Almeida', data: formatDateMonthsAgo(1, 10), dataHora: formatIsoMonthsAgo(1, 10), protocolo: 'WF-FIN-8612', status: 'Concluído' }
    ],
    fazendas: [
      { id: 1, nome: 'Fazenda Santa Aurora Agropecuária', cidade: 'Sorriso', estado: 'MT', areaTotal: 5400, proprietario: 'Henrique Albuquerque', inscricaoEstadual: '13.482.910-4' },
      { id: 2, nome: 'Retiro Boa Esperança', cidade: 'Sinop', estado: 'MT', areaTotal: 2150, proprietario: 'Henrique Albuquerque', inscricaoEstadual: '13.482.911-2' },
      { id: 3, nome: 'Fazenda Vale Verde', cidade: 'Lucas do Rio Verde', estado: 'MT', areaTotal: 1890, proprietario: 'Henrique Albuquerque', inscricaoEstadual: '13.482.912-0' }
    ],
    produtores: [
      { id: 1, nome: 'Henrique Albuquerque', email: 'diretoria@santaaurora.agro.br', cpfCnpj: '12.345.678/0001-90', telefone: '(66) 99988-0011', perfil: 'Proprietário' }
    ]
  };
}

export function isDemoMode() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw);
    return Boolean(session?.isDemo);
  } catch {
    return false;
  }
}

export function getDemoStore() {
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  const initial = createInitialDemoStore();
  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function saveDemoStore(store) {
  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
  } catch {}
}

export function resetDemoStore() {
  const initial = createInitialDemoStore();
  saveDemoStore(initial);
  return initial;
}

export function clearDemoMode() {
  try {
    localStorage.removeItem(DEMO_STORE_KEY);
  } catch {}
}

export function getDemoMetricas() {
  const store = getDemoStore();
  const totalEntradas = store.transacoes
    .filter((t) => t.tipo === 'entrada')
    .reduce((acc, t) => acc + Number(t.valor || 0), 0);
  const totalSaidas = store.transacoes
    .filter((t) => t.tipo === 'saida')
    .reduce((acc, t) => acc + Number(t.valor || 0), 0);

  return {
    animais: store.animais.length,
    maquinas: store.maquinas.length,
    funcionarios: store.funcionarios.length,
    talhoes: store.producoes.length,
    financeiro: {
      totalEntradas,
      totalSaidas,
      saldoLiquido: totalEntradas - totalSaidas
    }
  };
}

export function demoList(collection) {
  const store = getDemoStore();
  return [...(store[collection] || [])];
}

export function demoCreate(collection, data) {
  const store = getDemoStore();
  const list = store[collection] || [];
  const nextId = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  const created = {
    id: nextId,
    ...data
  };
  store[collection] = [created, ...list];
  saveDemoStore(store);
  return created;
}

export function demoUpdate(collection, id, data) {
  const store = getDemoStore();
  const list = store[collection] || [];
  const numericId = Number(id);
  let updatedItem = null;
  store[collection] = list.map((item) => {
    if (Number(item.id) === numericId) {
      updatedItem = { ...item, ...data };
      return updatedItem;
    }
    return item;
  });
  saveDemoStore(store);
  return updatedItem || { id: numericId, ...data };
}

export function demoDelete(collection, id) {
  const store = getDemoStore();
  const numericId = Number(id);
  store[collection] = (store[collection] || []).filter((item) => Number(item.id) !== numericId);
  saveDemoStore(store);
  return { sucesso: true };
}
