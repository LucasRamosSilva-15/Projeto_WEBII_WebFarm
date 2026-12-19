import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layers,
  TrendingUp,
  Users,
  ShieldCheck,
  CloudCog,
  FileText,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Loader2,
  Headphones,
  Sprout,
  Check,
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
    } catch { }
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
        } catch { }
      } else {
        try {
          localStorage.removeItem('webfarm_remember_identifier');
        } catch { }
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
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-[#112A16] text-wf-text-primary font-wf-body selection:bg-[#66B04E]/30 selection:text-[#1F2D21]">
      {/* Fundo rural atmosférico com scrim verde-floresta */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=2000&q=80')`
        }}
      >
        <div className="login-scrim absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 py-5 flex flex-col min-h-screen justify-between gap-6">
        {/* 1. Barra Superior */}
        <header className="flex flex-wrap items-center justify-between gap-4 shrink-0">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
            className="skeuo-wood rounded-xl px-3 py-2 inline-flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#1E4627] border border-[#3E6D46] shadow-[inset_0_1px_2px_rgba(0,0,0,0.4),0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 p-1">
              <img
                src="/assets/skeuo/webfarm-emblem.svg"
                alt="Emblema WebFarm"
                className="w-7 h-7 object-contain emblem-shadow"
              />
            </div>
            <div className="flex flex-col leading-tight pr-1">
              <div className="flex items-center gap-2">
                <span className="font-wf-heading text-[18px] font-bold tracking-tight text-wf-parchment-light text-emboss-dark">
                  WebFarm
                </span>
                <span className="skeuo-version-pill">2.0</span>
              </div>
              <span className="text-[10px] text-[#D2E2CE] font-medium tracking-wide">
                Agro &amp; Services Management
              </span>
            </div>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.05, ease: [0.2, 0, 0, 1] }}
              className="hidden sm:inline-flex skeuo-forest-pill cursor-default"
            >
              <Lock className="w-3.5 h-3.5 text-[#B9D8B3] shrink-0" />
              <span>Ambiente Seguro &amp; Criptografado</span>
            </motion.div>

            <motion.button
              type="button"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.1, ease: [0.2, 0, 0, 1] }}
              whileTap={{ y: 1 }}
              onClick={() => setIsEspecialistaOpen(true)}
              className="skeuo-forest-pill cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-[#B9D8B3] shrink-0" />
              <span>Ajuda &amp; Suporte</span>
            </motion.button>
          </div>
        </header>

        {/* 2. Conteúdo Principal em 2 Colunas */}
        <main className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 my-auto py-2">
          {/* Coluna Esquerda: Apresentação e 3 Pilares */}
          <section className="lg:col-span-7 flex flex-col gap-5 lg:pr-4">
            <div>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.04 }}
                className="skeuo-eyebrow-ribbon"
              >
                <Sprout className="w-3.5 h-3.5 text-[#7EC85E] shrink-0" />
                <span>A nova era da gestão agropecuária</span>
              </motion.span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.09 }}
              className="flex flex-col gap-3"
            >
              <h1 className="font-wf-heading text-3xl sm:text-[40px] font-bold leading-[1.12] tracking-tight hero-title-shadow">
                <span className="block text-wf-parchment-light">
                  Gerenciamento inteligente
                </span>
                <span className="block text-[#7EC85E]">
                  para a sua propriedade rural.
                </span>
              </h1>
              <p className="text-[13px] leading-[1.5] text-[#D2E2CE] max-w-[590px] text-emboss-dark">
                Centralize operações pecuárias, planejamento de safra, maquinários e fluxo financeiro em uma única plataforma desenhada para a máxima rentabilidade do produtor.
              </p>
            </motion.div>

            <div className="flex flex-col gap-2.5 mt-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#9DC598] text-emboss-dark">
                Pilares Integrados do Sistema
              </span>

              <div className="grid grid-cols-1 gap-2.5">
                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.13 }}
                  className="skeuo-pillar-card"
                >
                  <div className="skeuo-pillar-icon" aria-hidden="true">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 relative z-10">
                    <h2 className="font-wf-heading text-[15px] font-bold text-wf-parchment-light text-emboss-dark">
                      Controle de Animais e Produção
                    </h2>
                    <p className="text-[11.5px] leading-[1.42] text-[#D2E2CE]">
                      Rastreabilidade de rebanho, pesagens periódicas, taxa de lotação e produtividade por lote.
                    </p>
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.19 }}
                  className="skeuo-pillar-card"
                >
                  <div className="skeuo-pillar-icon" aria-hidden="true">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 relative z-10">
                    <h2 className="font-wf-heading text-[15px] font-bold text-wf-parchment-light text-emboss-dark">
                      Gestão Financeira e Movimentações
                    </h2>
                    <p className="text-[11.5px] leading-[1.42] text-[#D2E2CE]">
                      DRE agrícola, centros de custos, contas a pagar/receber e fluxo de caixa simplificado.
                    </p>
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.25 }}
                  className="skeuo-pillar-card"
                >
                  <div className="skeuo-pillar-icon" aria-hidden="true">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 relative z-10">
                    <h2 className="font-wf-heading text-[15px] font-bold text-wf-parchment-light text-emboss-dark">
                      Organização de Maquinários e Equipe
                    </h2>
                    <p className="text-[11.5px] leading-[1.42] text-[#D2E2CE]">
                      Controle de horímetro, manutenções preventivas, ordens de serviço e jornada de operadores.
                    </p>
                  </div>
                </motion.article>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[11px] text-[#D2E2CE] text-emboss-dark">
              <div className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-wf-fresh-leaf shrink-0" />
                <span>Normas Mapa &amp; Rastreabilidade</span>
              </div>
              <span className="text-[#9DC598]" aria-hidden="true">•</span>
              <div className="inline-flex items-center gap-1.5">
                <CloudCog className="w-3.5 h-3.5 text-wf-fresh-leaf shrink-0" />
                <span>Disponível Online e Offline</span>
              </div>
              <span className="text-[#9DC598]" aria-hidden="true">•</span>
              <div className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-wf-fresh-leaf shrink-0" />
                <span>Emissão de NFP-e Integrada</span>
              </div>
            </div>
          </section>

          {/* Coluna Direita: Card de Login em Pergaminho Costurado */}
          <section className="lg:col-span-5 w-full flex justify-center lg:justify-end pt-3 lg:pt-0">
            <motion.article
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26, delay: 0.1 }}
              className="skeuo-card skeuo-card--login w-full max-w-[468px] p-7 sm:p-8 relative"
            >
              {/* Folhas orgânicas desacopladas ancoradas nos cantos do card */}
              <img
                src="/assets/skeuo/leaf-corner-sprig-a.svg"
                alt=""
                aria-hidden="true"
                style={{ top: '-22px', left: '-14px' }}
                className="leaf-shadow absolute w-16 h-14 rotate-[8deg] pointer-events-none select-none z-10"
              />
              <img
                src="/assets/skeuo/leaf-bud-accent.svg"
                alt=""
                aria-hidden="true"
                className="leaf-shadow absolute -top-6 -right-4 w-12 h-11 rotate-12 pointer-events-none select-none z-20"
              />

              <div className="relative z-10 flex flex-col gap-4">
                <header className="flex flex-col gap-3 pt-1">
                  <div className="skeuo-lock-gel" aria-hidden="true">
                    <Lock className="w-5 h-5 relative z-10" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-wf-heading text-[26px] font-bold leading-[1.2] text-wf-text-primary text-emboss-light">
                      Acessar Sistema
                    </h2>
                    <p className="text-[12px] text-wf-text-secondary">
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
                      className="p-3 rounded-lg bg-[#FDE8E8] border border-[#D69B9B] text-[#7A1E1E] text-xs flex items-start gap-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                    >
                      <AlertCircle className="w-4 h-4 text-[#B83A3A] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{errorMessage}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
                  <label className="flex flex-col gap-1.5" htmlFor="identifier">
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-wf-text-secondary text-emboss-light">
                      E-mail ou CPF / CNPJ do Produtor
                    </span>
                    <div className="skeuo-input-inset">
                      <Mail className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="identifier"
                        type="text"
                        required
                        autoComplete="username"
                        placeholder="produtor@fazenda.com.br ou CPF/CNPJ"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                      />
                    </div>
                  </label>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="password"
                        className="text-[10px] font-bold uppercase tracking-[0.06em] text-wf-text-secondary text-emboss-light"
                      >
                        Senha
                      </label>
                      <a
                        href="#recuperar-senha"
                        className="text-[11px] font-bold text-wf-emerald-gel-dark underline underline-offset-2 hover:text-wf-emerald-gel transition-colors"
                      >
                        Esqueci minha senha
                      </a>
                    </div>
                    <div className="skeuo-input-inset">
                      <Lock className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="Digite sua senha de acesso"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        id="togglePassword"
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Mostrar ou ocultar senha"
                        className="inline-flex items-center justify-center w-7 h-7 rounded text-wf-text-secondary hover:text-wf-emerald-gel transition-colors cursor-pointer shrink-0"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-0.5">
                    <label className="skeuo-checkbox-label" htmlFor="remember-me-checkbox">
                      <input
                        id="remember-me-checkbox"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only"
                      />
                      <span
                        className={`skeuo-checkbox ${
                          rememberMe ? 'skeuo-checkbox--checked' : 'skeuo-checkbox--unchecked'
                        }`}
                        aria-hidden="true"
                      >
                        {rememberMe && <Check className="w-3 h-3 stroke-[3.2]" />}
                      </span>
                      <span className="text-[12px] text-wf-text-primary">
                        Lembrar minhas credenciais
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-gel-green w-full h-11 px-5 text-[13px] group"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Autenticando...</span>
                        </>
                      ) : (
                        <>
                          <span>Entrar no Sistema</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDemoLogin}
                      className="btn-metallic w-full h-10 px-4 justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Play className="w-3.5 h-3.5 text-wf-emerald-gel fill-current shrink-0" />
                        <span>Explorar Fazenda Demo</span>
                      </span>
                      <span className="skeuo-mini-tag">Sem login</span>
                    </button>

                    <div className="flex items-center gap-3 py-1">
                      <div className="skeuo-groove flex-1" />
                      <span className="text-[11px] text-wf-text-secondary text-emboss-light whitespace-nowrap">
                        Novo produtor rural?
                      </span>
                      <div className="skeuo-groove flex-1" />
                    </div>

                    <button
                      type="button"
                      onClick={onNavigateRegister}
                      className="btn-metallic w-full h-10 px-4"
                    >
                      <span>Ainda não tem conta?</span>
                      <span className="text-wf-emerald-gel-dark">Cadastre-se grátis</span>
                      <ChevronRight className="w-4 h-4 text-wf-emerald-gel-dark" />
                    </button>
                  </div>
                </form>

                <footer className="flex flex-col gap-2.5 pt-1">
                  <div className="skeuo-groove" />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-wf-text-secondary">
                    <span className="tabular-nums">Versão 2.4.0 (Enterprise)</span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-wf-text-primary">
                      <span className="led-online" />
                      <span>Servidores Operacionais</span>
                    </span>
                  </div>
                </footer>
              </div>
            </motion.article>
          </section>
        </main>

        {/* 3. Rodapé da Página */}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#3E6D46]/45 text-[11px] text-[#D2E2CE]">
          <p>© 2026 WebFarm Software Agrícola Ltda. Todos os direitos reservados.</p>
          <nav aria-label="Links institucionais" className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setIsTermosOpen(true)}
              className="hover:text-wf-parchment-light transition-colors cursor-pointer"
            >
              Termos de Uso
            </button>
            <span className="text-[#9DC598]" aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setIsLgpdOpen(true)}
              className="hover:text-wf-parchment-light transition-colors cursor-pointer"
            >
              Privacidade LGPD
            </button>
            <span className="text-[#9DC598]" aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setIsEspecialistaOpen(true)}
              className="font-bold text-wf-parchment-light underline underline-offset-4 decoration-[#66B04E] hover:text-[#B9D8B3] transition-colors cursor-pointer"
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
