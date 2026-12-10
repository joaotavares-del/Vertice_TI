import { Check, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RENTAL_EQUIPMENTS } from '../data/catalog';
import { RentalCategory, RentalEquipment, RentalPeriod } from '../types';
import { formatBRL } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

interface RentalsViewProps {
  onAddRentalToCart: (
    equipment: RentalEquipment,
    period: RentalPeriod,
    durationCount: number,
    units: number
  ) => void;
}

const RENTAL_CATEGORIES: (RentalCategory | 'Todos')[] = [
  'Todos',
  'Notebooks',
  'Projetores',
  'Servidores',
  'Roteadores',
];

const PERIOD_LABELS: Record<RentalPeriod, { singular: string; plural: string; tab: string }> = {
  diaria: { singular: 'dia', plural: 'dias', tab: 'Diária' },
  semanal: { singular: 'semana', plural: 'semanas', tab: 'Semanal' },
  mensal: { singular: 'mês', plural: 'meses', tab: 'Mensal' },
};

export function RentalsView({ onAddRentalToCart }: RentalsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<RentalCategory | 'Todos'>('Todos');
  const [configs, setConfigs] = useState<
    Record<string, { period: RentalPeriod; duration: number; units: number }>
  >({});

  const filteredRentals = useMemo(() => {
    if (selectedCategory === 'Todos') return RENTAL_EQUIPMENTS;
    return RENTAL_EQUIPMENTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const getConfig = (id: string) =>
    configs[id] ?? { period: 'semanal' as RentalPeriod, duration: 1, units: 1 };

  const updateConfig = (
    id: string,
    patch: Partial<{ period: RentalPeriod; duration: number; units: number }>
  ) => {
    setConfigs((prev) => ({
      ...prev,
      [id]: { ...getConfig(id), ...patch },
    }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">
          Locação Corporativa & Eventos
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Locação de Equipamentos de TI
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Configure o período (diária, semanal ou mensal) e a quantidade de
          notebooks, projetores 4K, servidores ou roteadores. Todos os contratos
          incluem suporte e substituição técnica rápida.
        </p>
      </div>

      {/* Filtros */}
      <div className="mt-8 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
        {RENTAL_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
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

      {/* Grade de Locação */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {filteredRentals.map((item) => {
          const cfg = getConfig(item.id);
          const rate =
            cfg.period === 'diaria'
              ? item.dailyRate
              : cfg.period === 'semanal'
                ? item.weeklyRate
                : item.monthlyRate;
          const totalEstimate = rate * cfg.duration * cfg.units;
          const unitWord =
            cfg.duration === 1
              ? PERIOD_LABELS[cfg.period].singular
              : PERIOD_LABELS[cfg.period].plural;

          return (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white sm:flex-row"
            >
              <div className="shrink-0 overflow-hidden sm:w-2/5">
                <VisualMedia
                  src={item.image}
                  alt={item.name}
                  visualKind={item.visualKind}
                  aspectClass="aspect-[4/3] w-full sm:aspect-auto sm:h-full"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{item.category}</span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{item.rating.toFixed(1)}</span>
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-slate-900">{item.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.shortDescription}
                  </p>

                  <ul className="mt-4 space-y-1 text-xs text-slate-600">
                    {item.specs.map((spec) => (
                      <li key={spec} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Simulador de Locação */}
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    {(['diaria', 'semanal', 'mensal'] as RentalPeriod[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateConfig(item.id, { period: p })}
                        className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                          cfg.period === p
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {PERIOD_LABELS[p].tab}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500">
                        Duração ({PERIOD_LABELS[cfg.period].plural})
                      </label>
                      <select
                        value={cfg.duration}
                        onChange={(e) =>
                          updateConfig(item.id, { duration: Number(e.target.value) })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                      >
                        {[1, 2, 3, 4, 6, 8, 12].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? PERIOD_LABELS[cfg.period].singular : PERIOD_LABELS[cfg.period].plural}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-500">
                        Unidades (disp. {item.availableUnits})
                      </label>
                      <select
                        value={cfg.units}
                        onChange={(e) =>
                          updateConfig(item.id, { units: Number(e.target.value) })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 10].map((u) => (
                          <option key={u} value={u}>
                            {u} {u === 1 ? 'unidade' : 'unidades'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {cfg.units}x · {cfg.duration} {unitWord} ({formatBRL(rate)}/unid.)
                      </p>
                      <p className="tabular-nums text-xl font-bold text-slate-900">
                        {formatBRL(totalEstimate)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onAddRentalToCart(item, cfg.period, cfg.duration, cfg.units)
                      }
                      className="h-10 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                    >
                      Adicionar Locação
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
