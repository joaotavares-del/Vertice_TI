import { Calendar, Check, Clock, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { SERVICES } from '../data/catalog';
import { ITService, ServiceCategory } from '../types';
import { formatBRL } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

interface ServicesViewProps {
  onAddServiceToCart: (service: ITService) => void;
  onCreateServiceRequest: (payload: {
    serviceType: string;
    title: string;
    equipmentDetails: string;
    preferredDate: string;
    urgency: 'Normal' | 'Urgente' | 'Crítica';
    estimatedPrice: number;
    notes: string;
  }) => Promise<void>;
  isAuthenticated: boolean;
  onRequireLogin: () => void;
}

const SERVICE_CATEGORIES: (ServiceCategory | 'Todos')[] = [
  'Todos',
  'Formatação',
  'Manutenção',
  'Redes',
  'Cabeamento',
  'Segurança',
  'Consultoria em TI',
  'Suporte Remoto',
];

export function ServicesView({
  onAddServiceToCart,
  onCreateServiceRequest,
  isAuthenticated,
  onRequireLogin,
}: ServicesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'Todos'>('Todos');
  const [activeService, setActiveService] = useState<ITService | null>(null);
  const [equipmentDetails, setEquipmentDetails] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-15');
  const [urgency, setUrgency] = useState<'Normal' | 'Urgente' | 'Crítica'>('Normal');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedProtocol, setSubmittedProtocol] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'Todos') return SERVICES;
    return SERVICES.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const openScheduleModal = (service: ITService) => {
    setActiveService(service);
    setEquipmentDetails('');
    setNotes('');
    setUrgency('Normal');
    setSubmittedProtocol(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService || !equipmentDetails.trim()) return;

    if (!isAuthenticated) {
      setActiveService(null);
      onRequireLogin();
      return;
    }

    setSubmitting(true);
    try {
      const multiplier = urgency === 'Crítica' ? 1.35 : urgency === 'Urgente' ? 1.15 : 1;
      await onCreateServiceRequest({
        serviceType: activeService.category,
        title: activeService.name,
        equipmentDetails: equipmentDetails.trim(),
        preferredDate,
        urgency,
        estimatedPrice: Math.round(activeService.basePrice * multiplier),
        notes: notes.trim(),
      });
      setSubmittedProtocol(activeService.code);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">
          Engenharia, Suporte e Infraestrutura
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Serviços Especializados de TI
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Contrate pacotes técnicos com valor fixo ou agende um chamado
          personalizado com acompanhamento em tempo real no Painel do Cliente.
        </p>
      </div>

      {/* Filtros de Categoria */}
      <div className="mt-8 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
        {SERVICE_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grade de Serviços */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredServices.map((service) => (
          <article
            key={service.id}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <VisualMedia
              src={service.image}
              alt={service.name}
              visualKind={service.visualKind}
            />

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">{service.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.mode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px]">{service.code}</span>
                </div>

                <h2 className="mt-2 text-lg font-semibold text-slate-900">
                  {service.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {service.shortDescription}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-500">{service.billingModel}</p>
                    <p className="tabular-nums text-xl font-bold text-slate-900">
                      {formatBRL(service.basePrice)}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{service.sla}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => openScheduleModal(service)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Agendar Chamado</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddServiceToCart(service)}
                    className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
                  >
                    Contratar no Carrinho
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Modal de Agendamento / Solicitação de Serviço */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={() => setActiveService(null)}
              aria-label="Fechar formulário de serviço"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
            </button>

            {submittedProtocol ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  Solicitação Registrada
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Seu chamado técnico para <strong>{activeService.name}</strong> foi
                  encaminhado para a fila de análise e já aparece em{' '}
                  <strong>Meus Serviços</strong> no Painel do Cliente.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  className="mt-6 h-10 w-full rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Concluir
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    {activeService.category} · {activeService.mode}
                  </p>
                  <h2
                    id="service-modal-title"
                    className="mt-1 text-xl font-bold text-slate-900"
                  >
                    {activeService.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Valor base estimado: <span className="tabular-nums font-semibold text-slate-900">{formatBRL(activeService.basePrice)}</span>
                  </p>
                </div>

                {!isAuthenticated && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    Faça login ou crie sua conta para registrar o protocolo em{' '}
                    <strong>Meus Serviços</strong>. Ao enviar, levaremos você para a tela de acesso.
                  </div>
                )}

                <div>
                  <label
                    htmlFor="srv-equip"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Equipamento ou Ambiente *
                  </label>
                  <input
                    id="srv-equip"
                    type="text"
                    required
                    maxLength={190}
                    value={equipmentDetails}
                    onChange={(e) => setEquipmentDetails(e.target.value)}
                    placeholder="Ex.: Notebook Dell Latitude 5430 ou Escritório 18 estações"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="srv-date"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Data Preferencial *
                    </label>
                    <input
                      id="srv-date"
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="srv-urgency"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Prioridade de Atendimento
                    </label>
                    <select
                      id="srv-urgency"
                      value={urgency}
                      onChange={(e) => setUrgency(e.target.value as typeof urgency)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    >
                      <option value="Normal">Normal (valor padrão)</option>
                      <option value="Urgente">Urgente (+15% SLA)</option>
                      <option value="Crítica">Crítica 24h (+35% SLA)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="srv-notes"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Descrição Técnica / Sintomas
                  </label>
                  <textarea
                    id="srv-notes"
                    rows={3}
                    maxLength={550}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Descreva os sintomas, requisitos de rede ou horário ideal de acesso..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveService(null)}
                    className="h-10 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 rounded-lg bg-blue-700 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
                  >
                    {submitting ? 'Registrando...' : 'Confirmar Solicitação'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
