import { ArrowRight, Check, Minus, Plus, Trash2, Truck, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CartItem, OrderRecord, UserProfile } from '../types';
import { calculateMockShipping, formatBRL, formatCEP } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  user: UserProfile | null;
  freeShippingThreshold?: number;
  onRequireLogin: () => void;
  onConfirmOrder: (payload: {
    items: CartItem[];
    subtotal: number;
    shippingCost: number;
    shippingMethod: string;
    cep: string;
    total: number;
    paymentMethod: 'PIX' | 'Cartão Corporativo' | 'Boleto Bancário';
    customerName: string;
    customerAddress: string;
  }) => Promise<OrderRecord>;
  onGoToOrders: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  user,
  freeShippingThreshold = 2500,
  onRequireLogin,
  onConfirmOrder,
  onGoToOrders,
}: CartDrawerProps) {
  const [cepInput, setCepInput] = useState(user?.cep || '01310-100');
  const [appliedCep, setAppliedCep] = useState(user?.cep || '01310-100');
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerAddress, setCustomerAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<
    'PIX' | 'Cartão Corporativo' | 'Boleto Bancário'
  >('PIX');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [items]
  );

  const physicalSubtotal = useMemo(
    () =>
      items
        .filter((i) => i.requiresShipping)
        .reduce((acc, i) => acc + i.unitPrice * i.quantity, 0),
    [items]
  );

  const hasPhysicalItems = useMemo(
    () => items.some((i) => i.requiresShipping),
    [items]
  );

  const shippingQuote = useMemo(
    () =>
      calculateMockShipping(
        appliedCep,
        physicalSubtotal,
        hasPhysicalItems,
        freeShippingThreshold
      ),
    [appliedCep, physicalSubtotal, hasPhysicalItems, freeShippingThreshold]
  );

  const total = subtotal + shippingQuote.cost;

  if (!isOpen) return null;

  const handleStartCheckout = () => {
    if (!user) {
      onClose();
      onRequireLogin();
      return;
    }
    if (!customerName && user.name) setCustomerName(user.name);
    if (!customerAddress && user.address) setCustomerAddress(user.address);
    if (!cepInput && user.cep) {
      setCepInput(user.cep);
      setAppliedCep(user.cep);
    }
    setStep('checkout');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerAddress.trim()) return;
    setSubmitting(true);
    try {
      const order = await onConfirmOrder({
        items,
        subtotal,
        shippingCost: shippingQuote.cost,
        shippingMethod: shippingQuote.method,
        cep: appliedCep,
        total,
        paymentMethod,
        customerName: customerName.trim(),
        customerAddress: customerAddress.trim(),
      });
      setConfirmedOrder(order);
      onClearCart();
      setStep('receipt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'receipt') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho de Compras"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Cabeçalho do Drawer */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {step === 'cart' && 'Carrinho de Compras'}
              {step === 'checkout' && 'Finalizar Pedido'}
              {step === 'receipt' && 'Pedido Confirmado'}
            </h2>
            <p className="text-xs text-slate-500">
              {step === 'cart' && `${items.length} ${items.length === 1 ? 'item selecionado' : 'itens selecionados'}`}
              {step === 'checkout' && 'Revise endereço e forma de pagamento'}
              {step === 'receipt' && 'Comprovante gerado no seu painel'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar carrinho"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'receipt' && confirmedOrder ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-7 w-7" />
              </div>
              <p className="mt-4 font-mono text-xs font-semibold text-blue-700">
                {confirmedOrder.orderNumber}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                Pedido Confirmado
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Recebemos seu pedido e já iniciamos a separação / ativação dos
                itens contratados.
              </p>

              <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8F9FA] p-4 text-left text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Cliente</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Pagamento</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Frete</span>
                  <span className="tabular-nums font-semibold text-slate-900">
                    {confirmedOrder.shippingCost === 0
                      ? 'Grátis'
                      : formatBRL(confirmedOrder.shippingCost)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm">
                  <span className="font-semibold text-slate-900">Total Pago</span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {formatBRL(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onGoToOrders();
                  }}
                  className="h-11 w-full rounded-lg bg-blue-700 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Acompanhar em Meus Pedidos
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 w-full rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Continuar Navegando
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="text-base font-semibold text-slate-900">
                Seu carrinho está vazio
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Adicione equipamentos de hardware, licenças de software, serviços
                técnicos ou locações para calcular o frete e concluir sua compra.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 h-10 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Explorar Loja
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              <ul className="divide-y divide-slate-200">
                {items.map((item) => (
                  <li key={item.cartItemId} className="flex gap-4 py-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <VisualMedia
                        src={item.image}
                        alt={item.name}
                        visualKind={item.visualKind}
                        aspectClass="h-full w-full"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-blue-700">
                            {item.subtitle}
                          </p>
                          <h3 className="text-sm font-semibold text-slate-900">
                            {item.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Remover ${item.name}`}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex h-8 items-center rounded-md border border-slate-200">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            aria-label="Diminuir quantidade"
                            className="flex h-full w-7 items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="tabular-nums w-7 text-center text-xs font-semibold text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            aria-label="Aumentar quantidade"
                            className="flex h-full w-7 items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="tabular-nums text-sm font-bold text-slate-900">
                          {formatBRL(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Simulador de Frete Fictício */}
              <div className="rounded-xl border border-slate-200 bg-[#F8F9FA] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <Truck className="h-4 w-4 text-blue-700" />
                  <span>Simulação de Frete por CEP</span>
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={cepInput}
                    onChange={(e) => setCepInput(formatCEP(e.target.value))}
                    placeholder="00000-000"
                    aria-label="CEP para cálculo de frete"
                    className="font-mono h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedCep(cepInput)}
                    className="h-9 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Calcular
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-800">{shippingQuote.method}</p>
                    <p className="text-[11px] text-slate-500">
                      {shippingQuote.regionLabel} · {shippingQuote.etaDays}
                    </p>
                  </div>
                  <p className="tabular-nums font-bold text-slate-900">
                    {shippingQuote.cost === 0 ? 'Grátis' : formatBRL(shippingQuote.cost)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div>
                <label
                  htmlFor="ck-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nome Completo / Razão Social *
                </label>
                <input
                  id="ck-name"
                  type="text"
                  required
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nome do responsável ou empresa"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ck-cep"
                  className="block text-xs font-semibold text-slate-700"
                >
                  CEP de Entrega *
                </label>
                <input
                  id="ck-cep"
                  type="text"
                  required
                  value={cepInput}
                  onChange={(e) => {
                    const val = formatCEP(e.target.value);
                    setCepInput(val);
                    setAppliedCep(val);
                  }}
                  className="font-mono mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ck-address"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Endereço Completo *
                </label>
                <input
                  id="ck-address"
                  type="text"
                  required
                  maxLength={230}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Av. Paulista, 1000, Conj. 42 - São Paulo/SP"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <p className="block text-xs font-semibold text-slate-700">
                  Forma de Pagamento
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['PIX', 'Cartão Corporativo', 'Boleto Bancário'] as const).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors ${
                          paymentMethod === method
                            ? 'border-blue-700 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-semibold text-slate-600 underline hover:text-slate-900"
              >
                Voltar e editar itens
              </button>
            </form>
          )}
        </div>

        {/* Rodapé de Resumo */}
        {items.length > 0 && step !== 'receipt' && (
          <div className="border-t border-slate-200 bg-white px-6 py-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {formatBRL(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Frete ({shippingQuote.method})</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {shippingQuote.cost === 0 ? 'Grátis' : formatBRL(shippingQuote.cost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">{formatBRL(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={handleStartCheckout}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <span>{user ? 'Prosseguir para Checkout' : 'Entrar para Finalizar'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
              >
                <span>{submitting ? 'Processando...' : 'Confirmar Pedido'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
