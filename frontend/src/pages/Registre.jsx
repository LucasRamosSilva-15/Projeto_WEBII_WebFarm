import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { authRevealVariants, microAlertVariants } from '../lib/motion';
import {
  User,
  Mail,
  Lock,
  Phone,
  Building2,
  FileText,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronLeft,
  AlertCircle,
  Loader2,
  Check
} from 'lucide-react';
import { api } from '../services/api';
import TermosDeUsoModal from '../components/TermosDeUsoModal';
import LgpdAgroModal from '../components/LgpdAgroModal';
import EspecialistaAgroModal from '../components/EspecialistaAgroModal';

export default function Registre({ onNavigateLogin, onRegisterSuccess }) {
  const [personType, setPersonType] = useState('fisica');
  const [fullName, setFullName] = useState('');
  const [document, setDocument] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [farmName, setFarmName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isTermosOpen, setIsTermosOpen] = useState(false);
  const [isLgpdOpen, setIsLgpdOpen] = useState(false);
  const [isEspecialistaOpen, setIsEspecialistaOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (password.length < 6) {
      setErrorMessage('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('As senhas digitadas não coincidem. Por favor, verifique.');
      return;
    }

    if (!termsAccepted) {
      setErrorMessage('Você precisa aceitar os termos de uso e política de privacidade para continuar.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.auth.register({
        fullName,
        document,
        personType,
        email,
        phone,
        farmName,
        password
      });

      const userPayload = response.usuario || {
        nome: fullName,
        email: email,
        perfil: 'Administrador',
        fazenda: farmName
      };

      setSuccessMessage(`Cadastro realizado com sucesso! Bem-vindo(a), ${fullName}!`);
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(userPayload);
        } else if (onNavigateLogin) {
          onNavigateLogin();
        }
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Erro ao realizar cadastro do produtor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-[#112A16] text-wf-text-primary font-wf-body selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=2000&q=80')`,
        }}
      >
        <div className="login-scrim absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 py-5 flex flex-col min-h-screen justify-between gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="skeuo-wood rounded-xl px-3 py-2 inline-flex items-center gap-3">
            <div className="skeuo-wood w-10 h-10 rounded-lg p-1 flex items-center justify-center shrink-0">
              <img
                src="/images/logo_webFarm_1.svg"
                alt="Logo WebFarm"
                className="w-full h-full object-contain rounded bg-wf-parchment-light p-0.5"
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
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="skeuo-forest-pill cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-[#B9D8B3] shrink-0" />
              <span>Voltar ao Login</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full flex items-center justify-center py-2">
          <motion.div
            variants={authRevealVariants}
            initial="hidden"
            animate="visible"
            custom={0.03}
            className="w-full flex justify-center"
          >
          <article className="skeuo-card skeuo-card--login w-full max-w-2xl p-7 sm:p-9 relative">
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

            <div className="relative z-10">
              <div className="text-left mb-6 pt-1">
                <div className="skeuo-icon-capsule w-11 h-11 mb-3" aria-hidden="true">
                  <User className="w-5 h-5" />
                </div>
                <h2 className="font-wf-heading text-2xl sm:text-[26px] font-bold text-wf-text-primary tracking-tight text-emboss-light">
                  Criar Conta de Produtor
                </h2>
                <p className="text-xs text-wf-text-secondary mt-1">
                  Cadastre sua propriedade e centralize sua gestão pecuária e agrícola.
                </p>
              </div>

              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    variants={microAlertVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="skeuo-slot skeuo-slot--danger mb-5 p-3 text-wf-danger text-xs flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-wf-danger shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{errorMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {successMessage && (
                  <motion.div
                    variants={microAlertVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="skeuo-slot skeuo-slot--emerald mb-5 p-3 text-wf-emerald-gel-dark text-xs flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">{successMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="skeuo-segmented max-w-xs">
                  <button
                    type="button"
                    onClick={() => setPersonType('fisica')}
                    className={`skeuo-segmented-item flex-1 justify-center ${
                      personType === 'fisica' ? 'skeuo-segmented-item--active' : ''
                    }`}
                  >
                    Pessoa Física (CPF)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonType('juridica')}
                    className={`skeuo-segmented-item flex-1 justify-center ${
                      personType === 'juridica' ? 'skeuo-segmented-item--active' : ''
                    }`}
                  >
                    Pessoa Jurídica (CNPJ)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="fullName"
                    >
                      {personType === 'fisica' ? 'Nome Completo' : 'Razão Social'}
                    </label>
                    <div className="skeuo-input-inset">
                      <User className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={personType === 'fisica' ? 'ex: Carlos Augusto Ramos' : 'ex: Agropecuária Ramos Ltda'}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="document"
                    >
                      {personType === 'fisica' ? 'CPF do Produtor' : 'CNPJ da Empresa'}
                    </label>
                    <div className="skeuo-input-inset">
                      <FileText className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="document"
                        type="text"
                        required
                        value={document}
                        onChange={(e) => setDocument(e.target.value)}
                        placeholder={personType === 'fisica' ? '000.000.000-00' : '00.000.000/0001-00'}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="email"
                    >
                      E-mail de Acesso
                    </label>
                    <div className="skeuo-input-inset">
                      <Mail className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="produtor@fazenda.com.br"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="phone"
                    >
                      Celular / WhatsApp
                    </label>
                    <div className="skeuo-input-inset">
                      <Phone className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(00) 90000-0000"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                    htmlFor="farmName"
                  >
                    Nome da Propriedade Principal (Fazenda)
                  </label>
                  <div className="skeuo-input-inset">
                    <Building2 className="w-4 h-4 text-wf-text-secondary shrink-0" />
                    <input
                      id="farmName"
                      type="text"
                      required
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder="ex: Fazenda Santa Maria"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="password"
                    >
                      Criar Senha
                    </label>
                    <div className="skeuo-input-inset">
                      <Lock className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label="Mostrar ou ocultar senha"
                        className="inline-flex items-center justify-center w-7 h-7 rounded text-wf-text-secondary hover:text-wf-emerald-gel transition-colors cursor-pointer shrink-0"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="block text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em] text-emboss-light"
                      htmlFor="confirmPassword"
                    >
                      Confirmar Senha
                    </label>
                    <div className="skeuo-input-inset">
                      <Lock className="w-4 h-4 text-wf-text-secondary shrink-0" />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repita a senha"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((p) => !p)}
                        aria-label="Mostrar ou ocultar confirmação de senha"
                        className="inline-flex items-center justify-center w-7 h-7 rounded text-wf-text-secondary hover:text-wf-emerald-gel transition-colors cursor-pointer shrink-0"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-start gap-2.5">
                  <label className="skeuo-checkbox-label pt-0.5 shrink-0" htmlFor="terms-accepted-checkbox">
                    <input
                      id="terms-accepted-checkbox"
                      type="checkbox"
                      required
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`skeuo-checkbox ${
                        termsAccepted ? 'skeuo-checkbox--checked' : 'skeuo-checkbox--unchecked'
                      }`}
                      aria-hidden="true"
                    >
                      {termsAccepted && <Check className="w-3 h-3 stroke-[3.2]" />}
                    </span>
                  </label>
                  <span className="text-xs text-wf-text-secondary leading-snug">
                    <label htmlFor="terms-accepted-checkbox" className="cursor-pointer">
                      Concordo com os{' '}
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsTermosOpen(true)}
                      className="text-wf-emerald-gel-dark font-bold underline underline-offset-2 hover:text-wf-emerald-gel cursor-pointer"
                    >
                      Termos de Uso
                    </button>{' '}
                    e a{' '}
                    <button
                      type="button"
                      onClick={() => setIsLgpdOpen(true)}
                      className="text-wf-emerald-gel-dark font-bold underline underline-offset-2 hover:text-wf-emerald-gel cursor-pointer"
                    >
                      Política de Privacidade LGPD Agro
                    </button>
                    .
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gel-green w-full h-11 px-5 text-[13px] group mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Finalizando Cadastro...</span>
                    </>
                  ) : (
                    <>
                      <span>Finalizar Cadastro</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center gap-3 my-5">
                <div className="skeuo-groove flex-1" />
                <span className="text-[11px] text-wf-text-secondary text-emboss-light whitespace-nowrap">
                  Já é cadastrado na WebFarm?
                </span>
                <div className="skeuo-groove flex-1" />
              </div>

              <button
                type="button"
                onClick={onNavigateLogin}
                className="btn-metallic w-full h-10 px-4"
              >
                <span>Já possui acesso?</span>
                <span className="text-wf-emerald-gel-dark font-bold">Entrar no Sistema</span>
              </button>

              <footer className="flex flex-col gap-2.5 mt-5">
                <div className="skeuo-groove" />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-wf-text-secondary">
                  <div className="inline-flex items-center gap-1.5 font-bold text-wf-emerald-gel-dark">
                    <ShieldCheck className="w-3.5 h-3.5 text-wf-emerald-gel shrink-0" />
                    <span>Criptografia de Ponta a Ponta</span>
                  </div>
                  <span className="tabular-nums">Versão 2.4.0 (Enterprise)</span>
                </div>
              </footer>
            </div>
          </article>
          </motion.div>
        </main>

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
              className="font-bold text-wf-parchment-light underline underline-offset-4 decoration-wf-fresh-leaf hover:text-[#B9D8B3] transition-colors cursor-pointer"
            >
              Fale com um Especialista Agro
            </button>
          </nav>
        </footer>
      </div>

      <TermosDeUsoModal
        isOpen={isTermosOpen}
        onClose={() => setIsTermosOpen(false)}
        onAccept={() => setTermsAccepted(true)}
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
