import { Check, KeyRound, LogOut, Package, User, Wrench } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { OrderRecord, ServiceRequestRecord, UserProfile } from '../types';
import { formatBRL, formatCEP, formatDateBR } from '../utils/formatters';

interface AccountViewProps {
  user: UserProfile | null;
  orders: OrderRecord[];
  serviceRequests: ServiceRequestRecord[];
  onGoogleLogin: () => Promise<void>;
  onDemoLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onDemoRegister: (data: {
    name: string;
    email: string;
    phone: string;
    documentNumber: string;
    password: string;
  }) => { ok: boolean; error?: string };
  onDemoResetPassword: (email: string, newPassword: string) => { ok: boolean; error?: string };
  onLogout: () => Promise<void>;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onCancelServiceRequest: (requestId: string) => Promise<void>;
  onGoToServices: () => void;
  initialTab?: 'orders' | 'services' | 'profile';
}

export function AccountView({
  user,
  orders,
  serviceRequests,
  onGoogleLogin,
  onDemoLogin,
  onDemoRegister,
  onDemoResetPassword,
  onLogout,
  onSaveProfile,
  onCancelOrder,
  onCancelServiceRequest,
  onGoToServices,
  initialTab = 'orders',
}: AccountViewProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'recovery'>('login');
  const [panelTab, setPanelTab] = useState<'orders' | 'services' | 'profile'>(initialTab);

  // Estados de formulário de autenticação
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDoc, setRegDoc] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Estados de recuperação de senha simulada
  const [recEmail, setRecEmail] = useState('');
  const [recStep, setRecStep] = useState<'request' | 'verify' | 'done'>('request');
  const [recCode, setRecCode] = useState('');
  const [recNewPassword, setRecNewPassword] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');

  // Estados de edição cadastral
  const [profileForm, setProfileForm] = useState<UserProfile | null>(user);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setPanelTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setProfileForm(user);
  }, [user]);

  const handleGoogleSignIn = async () => {
    setAuthMessage(null);
    setGoogleLoading(true);
    try {
      await onGoogleLogin();
    } catch (error) {
      setAuthMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Não foi possível concluir o login com Google.',
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    const res = onDemoLogin(loginEmail, loginPassword);
    if (!res.ok) {
      setAuthMessage({ type: 'error', text: res.error || 'Falha no login.' });
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (regPassword.length < 6) {
      setAuthMessage({
        type: 'error',
        text: 'A senha deve conter pelo menos 6 caracteres.',
      });
      return;
    }
    const res = onDemoRegister({
      name: regName,
      email: regEmail,
      phone: regPhone,
      documentNumber: regDoc,
      password: regPassword,
    });
    if (!res.ok) {
      setAuthMessage({ type: 'error', text: res.error || 'Erro ao cadastrar.' });
    }
  };

  const handleRecoveryRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (!recEmail.includes('@')) {
      setAuthMessage({ type: 'error', text: 'Informe um e-mail válido.' });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedToken(code);
    setRecStep('verify');
  };

  const handleRecoveryVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (recCode.trim() !== generatedToken) {
      setAuthMessage({
        type: 'error',
        text: 'Código de verificação inválido. Confira o código simulado exibido acima.',
      });
      return;
    }
    if (recNewPassword.length < 6) {
      setAuthMessage({
        type: 'error',
        text: 'A nova senha deve ter no mínimo 6 caracteres.',
      });
      return;
    }
    const res = onDemoResetPassword(recEmail, recNewPassword);
    if (!res.ok) {
      setAuthMessage({ type: 'error', text: res.error || 'E-mail não localizado.' });
      return;
    }
    setRecStep('done');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await onSaveProfile(profileForm);
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  // Tela de Login / Cadastro / Recuperação
  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-blue-700">Acesso do Cliente</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Entre ou crie sua conta Vértice TI
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Acompanhe o status de entrega dos seus equipamentos, gerencie
              chamados técnicos de assistência, consulte protocolos e mantenha
              seus dados cadastrais atualizados.
            </p>

            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold text-slate-900">
                Acesso Rápido na Nuvem
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sincronize pedidos, serviços e perfil cadastral diretamente com o
                banco de dados Firestore.
              </p>
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleSignIn}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <span>{googleLoading ? 'Conectando...' : 'Entrar com Google'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthMessage(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                  authTab === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthMessage(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                  authTab === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cadastro
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('recovery');
                  setRecStep('request');
                  setAuthMessage(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                  authTab === 'recovery'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Recuperar Senha
              </button>
            </div>

            {authMessage && (
              <div
                role="alert"
                className={`mt-4 rounded-lg border p-3 text-xs ${
                  authMessage.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                {authMessage.text}
              </div>
            )}

            {authTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="cliente@empresa.com.br"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-700">
                    Senha
                  </label>
                  <input
                    id="login-pass"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail('demo@verticeti.com.br');
                        setLoginPassword('123456');
                      }}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Preencher conta demo
                    </button>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail('admin@gmail.com');
                        setLoginPassword('123');
                      }}
                      className="text-xs font-medium text-slate-700 hover:text-blue-700 hover:underline"
                    >
                      Preencher Admin
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('recovery');
                      setRecStep('request');
                    }}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Esqueci minha senha
                  </button>
                </div>

                <button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  Entrar na Conta
                </button>
              </form>
            )}

            {authTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                    Nome Completo *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Maria Oliveira"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                      E-mail *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="maria@empresa.com.br"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                      Telefone / WhatsApp
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="(11) 99999-0000"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-doc" className="block text-xs font-semibold text-slate-700">
                      CPF ou CNPJ
                    </label>
                    <input
                      id="reg-doc"
                      type="text"
                      value={regDoc}
                      onChange={(e) => setRegDoc(e.target.value)}
                      placeholder="000.000.000-00"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-700">
                      Criar Senha (mín. 6) *
                    </label>
                    <input
                      id="reg-pass"
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  Concluir Cadastro
                </button>
              </form>
            )}

            {authTab === 'recovery' && (
              <div className="mt-6">
                {recStep === 'request' && (
                  <form onSubmit={handleRecoveryRequest} className="space-y-4">
                    <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                      <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                      <p>
                        Simulação de recuperação de senha: informe o e-mail
                        cadastrado para gerar um código de verificação temporário.
                      </p>
                    </div>
                    <div>
                      <label htmlFor="rec-email" className="block text-xs font-semibold text-slate-700">
                        E-mail Cadastrado
                      </label>
                      <input
                        id="rec-email"
                        type="email"
                        required
                        value={recEmail}
                        onChange={(e) => setRecEmail(e.target.value)}
                        placeholder="demo@verticeti.com.br"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 w-full rounded-lg bg-slate-900 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Enviar Código de Recuperação
                    </button>
                  </form>
                )}

                {recStep === 'verify' && (
                  <form onSubmit={handleRecoveryVerify} className="space-y-4">
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                      Código simulado enviado para <strong>{recEmail}</strong>:{' '}
                      <span className="font-mono font-bold">{generatedToken}</span>
                    </div>
                    <div>
                      <label htmlFor="rec-code" className="block text-xs font-semibold text-slate-700">
                        Código de 6 Dígitos
                      </label>
                      <input
                        id="rec-code"
                        type="text"
                        required
                        value={recCode}
                        onChange={(e) => setRecCode(e.target.value)}
                        placeholder="000000"
                        className="font-mono mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="rec-newpass" className="block text-xs font-semibold text-slate-700">
                        Nova Senha
                      </label>
                      <input
                        id="rec-newpass"
                        type="password"
                        required
                        value={recNewPassword}
                        onChange={(e) => setRecNewPassword(e.target.value)}
                        placeholder="••••••"
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      Redefinir Senha
                    </button>
                  </form>
                )}

                {recStep === 'done' && (
                  <div className="py-4 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">
                      Senha Atualizada
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Você já pode acessar sua conta com a nova senha cadastrada.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setLoginEmail(recEmail);
                        setRecStep('request');
                      }}
                      className="mt-5 h-10 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Ir para Login
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Painel do Cliente Autenticado
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-blue-700">
            {user.authMode === 'firebase'
              ? 'Conta Sincronizada na Nuvem'
              : 'Conta Local de Demonstração'}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Olá, {user.name}
          </h1>
          <p className="mt-1 text-xs text-slate-500">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          <span>Sair da Conta</span>
        </button>
      </div>

      {/* Navegação Interna do Painel */}
      <div className="mt-8 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 sm:inline-flex">
        <button
          type="button"
          onClick={() => setPanelTab('orders')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            panelTab === 'orders'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          <span>Meus Pedidos ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setPanelTab('services')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            panelTab === 'services'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>Meus Serviços ({serviceRequests.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setPanelTab('profile')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            panelTab === 'profile'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="h-3.5 w-3.5" />
          <span>Dados Cadastrais</span>
        </button>
      </div>

      {/* Tab 1: Meus Pedidos */}
      {panelTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Você ainda não possui pedidos registrados
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Explore nosso catálogo de hardware, softwares e locação para realizar seu primeiro pedido.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">
                      {formatDateBR(order.createdAtISO)}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-medium text-slate-700">
                      {order.paymentMethod}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold ${
                        order.status === 'Cancelado'
                          ? 'text-red-700'
                          : order.status === 'Concluído'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                      }`}
                    >
                      Status: {order.status}
                    </span>
                    {order.status === 'Confirmado' && (
                      <button
                        type="button"
                        onClick={() => void onCancelOrder(order.id)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-700"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-slate-100 text-xs">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order.id}-${idx}`}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="ml-2 text-slate-500">({item.subtitle})</span>
                      </div>
                      <span className="tabular-nums font-medium text-slate-800">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-col justify-between gap-2 border-t border-slate-100 pt-4 text-xs sm:flex-row sm:items-center">
                  <p className="text-slate-500">
                    Entrega: {order.customerAddress} ({order.shippingMethod})
                  </p>
                  <p className="tabular-nums text-base font-bold text-slate-900">
                    Total: {formatBRL(order.total)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Meus Serviços */}
      {panelTab === 'services' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onGoToServices}
              className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Solicitar Novo Serviço
            </button>
          </div>

          {serviceRequests.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Nenhum chamado técnico aberto
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Agende serviços de formatação, manutenção, cabeamento ou segurança em TI.
              </p>
            </div>
          ) : (
            serviceRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      {req.protocol}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-medium text-blue-700">{req.serviceType}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">Prioridade: {req.urgency}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold ${
                        req.status === 'Cancelado'
                          ? 'text-red-700'
                          : req.status === 'Concluído'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                      }`}
                    >
                      Status: {req.status}
                    </span>
                    {req.status === 'Aguardando Análise' && (
                      <button
                        type="button"
                        onClick={() => void onCancelServiceRequest(req.id)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-700"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {req.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Equipamento / Ambiente: <strong>{req.equipmentDetails}</strong>
                </p>
                {req.notes && (
                  <p className="mt-1 text-xs text-slate-500">Observações: {req.notes}</p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>
                    Data solicitada: {req.preferredDate}
                    {req.assignedEmployeeName && (
                      <>
                        {' '}
                        · Técnico designado:{' '}
                        <strong className="text-slate-900">
                          {req.assignedEmployeeName}
                        </strong>
                      </>
                    )}
                  </span>
                  <span className="tabular-nums font-semibold text-slate-900">
                    Estimativa: {formatBRL(req.estimatedPrice)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Dados Cadastrais */}
      {panelTab === 'profile' && profileForm && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 max-w-2xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <h2 className="text-lg font-bold text-slate-900">Dados Cadastrais</h2>
          <p className="mt-1 text-xs text-slate-500">
            Mantenha suas informações atualizadas para agilizar compras, faturamento e visitas técnicas.
          </p>

          {profileSaved && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              <Check className="h-4 w-4" />
              <span>Dados cadastrais salvos com sucesso.</span>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pf-name" className="block text-xs font-semibold text-slate-700">
                Nome Completo *
              </label>
              <input
                id="pf-name"
                type="text"
                required
                maxLength={120}
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, name: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-email" className="block text-xs font-semibold text-slate-700">
                E-mail *
              </label>
              <input
                id="pf-email"
                type="email"
                required
                disabled={user.authMode === 'firebase'}
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, email: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-500 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-phone" className="block text-xs font-semibold text-slate-700">
                Telefone / WhatsApp
              </label>
              <input
                id="pf-phone"
                type="tel"
                maxLength={32}
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, phone: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-doc" className="block text-xs font-semibold text-slate-700">
                CPF ou CNPJ
              </label>
              <input
                id="pf-doc"
                type="text"
                maxLength={32}
                value={profileForm.documentNumber}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, documentNumber: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-company" className="block text-xs font-semibold text-slate-700">
                Empresa (Opcional)
              </label>
              <input
                id="pf-company"
                type="text"
                maxLength={120}
                value={profileForm.company}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, company: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-cep" className="block text-xs font-semibold text-slate-700">
                CEP
              </label>
              <input
                id="pf-cep"
                type="text"
                maxLength={12}
                value={profileForm.cep}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, cep: formatCEP(e.target.value) })
                }
                className="font-mono mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pf-addr" className="block text-xs font-semibold text-slate-700">
                Endereço Completo
              </label>
              <input
                id="pf-addr"
                type="text"
                maxLength={230}
                value={profileForm.address}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, address: e.target.value })
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="h-10 rounded-lg bg-blue-700 px-6 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
            >
              {savingProfile ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
