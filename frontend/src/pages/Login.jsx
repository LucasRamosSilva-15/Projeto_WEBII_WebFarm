import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Sparkles,
  Layers,
  TrendingUp,
  Users,
  CheckCircle2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Loader2,
  Headphones,
  CloudCog,
  FileText,
  Play
} from 'lucide-react';
import { api } from '../services/api';
import { DEMO_USER, resetDemoStore } from '../services/demoData';
import { showToast } from '../utils/toast';
import TermosDeUsoModal from '../components/TermosDeUsoModal';
import LgpdAgroModal from '../components/LgpdAgroModal';
import EspecialistaAgroModal from '../components/EspecialistaAgroModal';

export default function Login({ onLogin, onNavigateRegister }) {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isTermosOpen, setIsTermosOpen] = useState(false);
  const [isLgpdOpen, setIsLgpdOpen] = useState(false);
  const [isEspecialistaOpen, setIsEspecialistaOpen] = useState(false);

  useEffect(() => {
    try {
      const savedIdentifier = localStorage.getItem('webfarm_remember_identifier');
      if (savedIdentifier) {
        setIdentifier(savedIdentifier);
        setRememberMe(true);
      }
    } catch {}
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await api.auth.login({
        identificador: identifier,
        senha: password
      });

      if (rememberMe) {
        try {
          localStorage.setItem('webfarm_remember_identifier', identifier);
        } catch {}
      } else {
        try {
          localStorage.removeItem('webfarm_remember_identifier');
        } catch {}
      }

      const userPayload = response.usuario || {
        nome: 'Lucas Ramos',
        email: identifier.includes('@') ? identifier : `${identifier}@fazenda.com.br`,
        perfil: 'Administrador'
      };

      if (onLogin) {
        onLogin(userPayload);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Falha ao autenticar. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    resetDemoStore();
    showToast(
      'Modo demonstração ativo: Fazenda Santa Aurora (5.400 ha).',
      'info',
      'Acesso Rápido'
    );
    if (onLogin) {
      onLogin(DEMO_USER);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden selection:bg-emerald-200 selection:text-[#0a2310] bg-[#0a2310] text-slate-900 font-sans">
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=2000&q=80')`
        }}
      >
        <div className="agro-atmosphere-overlay absolute inset-0 backdrop-blur-[2px]" />
        <div className="agro-radial-bloom-tl absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full" />
        <div className="agro-radial-bloom-br absolute bottom-0 right-1/4 w-[480px] h-[480px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-6 flex flex-col min-h-screen justify-between gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            className="glass-neu-dark rounded-2xl px-4 py-2.5 inline-flex items-center gap-3.5"
          >
            <div className="neu-icon-badge-dark w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center shrink-0 p-0.5 bg-white/95">
              <img
                src="/images/logo_webFarm_1.svg"
                alt="Logo WebFarm"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">
                  WebFarm
                </span>
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#0a2310]/75 text-emerald-200 uppercase border border-emerald-200/40">
                  2.0
                </span>
              </div>
              <span className="text-[11px] text-emerald-50/90 font-medium tracking-wide">
                Agro &amp; Services Management
              </span>
            </div>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05, ease: [0.2, 0, 0, 1] }}
              className="hidden sm:inline-flex glass-neu-dark-pill rounded-full px-4 py-2 items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-semibold text-white">
                Ambiente Seguro &amp; Criptografado
              </span>
            </motion.div>
            <motion.button
              type="button"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1, ease: [0.2, 0, 0, 1] }}
              whileTap={{ y: 2, scale: 0.98 }}
              onClick={() => setIsEspecialistaOpen(true)}
              className="glass-neu-dark-pill rounded-full px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-emerald-200 transition-colors duration-200 cursor-pointer"
            >
              <Headphones className="w-4 h-4 text-emerald-300" />
              <span>Ajuda &amp; Suporte</span>
            </motion.button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 my-auto">
          <section className="lg:col-span-7 flex flex-col gap-6 text-white">
            <div>
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.04 }}
                className="glass-neu-dark-pill rounded-full px-4 py-1.5 inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span className="text-xs font-semibold text-white">
                  A nova era da gestão agropecuária
                </span>
              </motion.span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex flex-col gap-4"
            >
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.14]">
                Gerenciamento inteligente para a sua{' '}
                <span className="headline-emerald-gradient">
                  propriedade rural.
                </span>
              </h1>
              <p className="text-base text-white/90 max-w-2xl font-normal leading-relaxed">
                Centralize operações pecuárias, planejamento de safra, maquinários e fluxo financeiro em uma única plataforma desenhada para a máxima rentabilidade do produtor.
              </p>
            </motion.div>

            <div className="flex flex-col gap-3.5 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                Pilares Integrados do Sistema
              </span>

              <div className="grid grid-cols-1 gap-3.5">
                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.14 }}
                  whileHover={{ y: -3, scale: 1.006 }}
                  className="glass-neu-pillar rounded-2xl p-4 sm:p-5 flex items-start gap-4 transition-colors duration-200"
                >
                  <div className="neu-icon-badge-dark w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white">
                    <Layers className="w-5 h-5 text-emerald-100" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-base font-semibold text-white">
                      Controle de Animais e Produção
                    </h2>
                    <p className="text-xs sm:text-sm text-white/85 leading-snug">
                      Rastreabilidade de rebanho, pesagens periódicas, taxa de lotação e produtividade por lote.
                    </p>
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.22 }}
                  whileHover={{ y: -3, scale: 1.006 }}
                  className="glass-neu-pillar rounded-2xl p-4 sm:p-5 flex items-start gap-4 transition-colors duration-200"
                >
                  <div className="neu-icon-badge-dark w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white">
                    <TrendingUp className="w-5 h-5 text-emerald-100" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-base font-semibold text-white">
                      Gestão Financeira e Movimentações
                    </h2>
                    <p className="text-xs sm:text-sm text-white/85 leading-snug">
                      DRE agrícola, centros de custos, contas a pagar/receber e fluxo de caixa simplificado.
                    </p>
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.3 }}
                  whileHover={{ y: -3, scale: 1.006 }}
                  className="glass-neu-pillar rounded-2xl p-4 sm:p-5 flex items-start gap-4 transition-colors duration-200"
                >
                  <div className="neu-icon-badge-dark w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white">
                    <Users className="w-5 h-5 text-emerald-100" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-base font-semibold text-white">
                      Organização de Maquinários e Equipe
                    </h2>
                    <p className="text-xs sm:text-sm text-white/85 leading-snug">
                      Controle de horímetro, manutenções preventivas, ordens de serviço e jornada de operadores.
                    </p>
                  </div>
                </motion.article>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-white/90">
              <div className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Normas Mapa &amp; Rastreabilidade</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <CloudCog className="w-4 h-4 text-emerald-300" />
                <span>Disponível Online e Offline</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-300" />
                <span>Emissão de NFP-e Integrada</span>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 w-full flex justify-center lg:justify-end">
            <motion.article
              initial={{ opacity: 0, y: 20, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26, delay: 0.12 }}
              className="glass-neu-login-card relative overflow-hidden w-full max-w-md rounded-[32px] p-6 sm:p-8 text-slate-900"
            >
              <div className="emerald-refraction-bar absolute top-0 left-0 right-0 h-1" />

              <header className="flex flex-col gap-4 mb-6 pt-1">
                <div className="neu-icon-badge-light w-12 h-12 rounded-2xl flex items-center justify-center text-white">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl sm:text-[28px] font-bold text-[#0a2310] tracking-tight leading-tight">
                    Acessar Sistema
                  </h2>
                  <p className="text-sm text-[#40493e]">
                    Informe suas credenciais para gerenciar sua fazenda.
                  </p>
                </div>
              </header>

              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="mb-5 p-3 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{errorMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <label className="flex flex-col gap-2" htmlFor="identifier">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#185824]">
                    E-mail ou CPF / CNPJ do Produtor
                  </span>
                  <div className="neu-input-recessed flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all duration-200">
                    <Mail className="w-4 h-4 text-[#40493e] shrink-0" />
                    <input
                      id="identifier"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="produtor@fazenda.com.br ou CPF/CNPJ"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full bg-transparent border-none p-0 text-sm text-[#0a2310] placeholder:text-[#707a6d] outline-none focus:ring-0"
                    />
                  </div>
                </label>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="password"
                      className="text-xs font-semibold uppercase tracking-wider text-[#185824]"
                    >
                      Senha
                    </label>
                    <a
                      href="#recuperar-senha"
                      className="text-xs font-semibold text-[#185824] hover:text-[#0a2310] underline underline-offset-2 transition-colors"
                    >
                      Esqueci minha senha
                    </a>
                  </div>
                  <div className="neu-input-recessed flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-all duration-200">
                    <Lock className="w-4 h-4 text-[#40493e] shrink-0" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Digite sua senha de acesso"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent border-none p-0 text-sm text-[#0a2310] placeholder:text-[#707a6d] outline-none focus:ring-0"
                    />
                    <button
                      id="togglePassword"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Mostrar ou ocultar senha"
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#40493e] hover:text-[#185824] transition-colors cursor-pointer shrink-0"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="neu-checkbox w-4 h-4 rounded border border-[#bfcaba] bg-white/80 text-[#237a32] accent-[#237a32] focus:ring-[#237a32]"
                    />
                    <span className="text-xs sm:text-sm text-[#40493e]">
                      Lembrar minhas credenciais
                    </span>
                  </label>
                </div>

                <div className="pt-1">
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileTap={!loading ? { y: 2, scale: 0.985 } : undefined}
                    className="neu-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white font-semibold text-sm tracking-wide transition-all duration-200 disabled:opacity-60 cursor-pointer group"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Autenticando...</span>
                      </>
                    ) : (
                      <>
                        <span>Entrar no Sistema</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </>
                    )}
                  </motion.button>
                </div>
              </form>

              <div className="mt-3">
                <motion.button
                  type="button"
                  whileTap={{ y: 2, scale: 0.985 }}
                  onClick={handleDemoLogin}
                  className="neu-btn-secondary w-full inline-flex items-center justify-between gap-2 px-4 py-3 rounded-2xl text-[#185824] font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer group"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#237a32]/15 text-[#237a32] flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                    <span>Explorar Fazenda Demo</span>
                  </span>
                  <span className="text-[11px] font-medium text-[#237a32] bg-[#237a32]/10 border border-[#237a32]/20 px-2 py-0.5 rounded-full">
                    Sem login
                  </span>
                </motion.button>
              </div>

              <div className="flex items-center gap-4 my-5">
                <div className="flex-1 border-t border-[#bfcaba]/60" />
                <span className="text-xs text-[#40493e] font-medium shrink-0">
                  Novo produtor rural?
                </span>
                <div className="flex-1 border-t border-[#bfcaba]/60" />
              </div>

              <motion.button
                type="button"
                whileTap={{ y: 2, scale: 0.985 }}
                onClick={onNavigateRegister}
                className="neu-btn-secondary w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-[#185824] transition-all duration-200 cursor-pointer"
              >
                <span>Ainda não tem conta?</span>
                <span className="text-[#237a32] font-bold">Cadastre-se grátis</span>
                <ChevronRight className="w-4 h-4 text-[#237a32]" />
              </motion.button>

              <footer className="mt-6 pt-4 border-t border-[#bfcaba]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#40493e] tabular-nums">
                  Versão 2.4.0 (Enterprise)
                </span>
                <div className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#237a32] status-dot-glow shrink-0" />
                  <span className="font-semibold text-[#185824]">
                    Servidores Operacionais
                  </span>
                </div>
              </footer>
            </motion.article>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/20 text-xs text-white/90">
          <p>© 2026 WebFarm Software Agrícola Ltda. Todos os direitos reservados.</p>
          <nav aria-label="Links institucionais" className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setIsTermosOpen(true)}
              className="hover:text-emerald-200 transition-colors duration-200 cursor-pointer active:scale-95"
            >
              Termos de Uso
            </button>
            <button
              type="button"
              onClick={() => setIsLgpdOpen(true)}
              className="hover:text-emerald-200 transition-colors duration-200 cursor-pointer active:scale-95"
            >
              Privacidade LGPD
            </button>
            <button
              type="button"
              onClick={() => setIsEspecialistaOpen(true)}
              className="font-semibold text-white underline underline-offset-4 decoration-emerald-300 hover:text-emerald-200 transition-colors duration-200 cursor-pointer active:scale-95"
            >
              Fale com um Especialista Agro
            </button>
          </nav>
        </footer>
      </div>

      <TermosDeUsoModal
        isOpen={isTermosOpen}
        onClose={() => setIsTermosOpen(false)}
      />

      <LgpdAgroModal
        isOpen={isLgpdOpen}
        onClose={() => setIsLgpdOpen(false)}
      />

      <EspecialistaAgroModal
        isOpen={isEspecialistaOpen}
        onClose={() => setIsEspecialistaOpen(false)}
      />
    </div>
  );
}
