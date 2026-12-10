import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { AppSection } from '../types';
import { formatBRL } from '../utils/formatters';

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  cartCount: number;
  onOpenCart: () => void;
  isAuthenticated: boolean;
  storeName?: string;
  showPromoBanner?: boolean;
  freeShippingThreshold?: number;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'home', label: 'Início' },
  { id: 'catalog', label: 'Catálogo' },
  { id: 'services', label: 'Serviços' },
  { id: 'rentals', label: 'Locação' },
  { id: 'account', label: 'Minha Conta' },
];

export function Header({
  activeSection,
  onNavigate,
  cartCount,
  onOpenCart,
  isAuthenticated,
  storeName = 'Vértice TI',
  showPromoBanner = true,
  freeShippingThreshold = 2500,
}: HeaderProps) {
  const [promoVisible, setPromoVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: AppSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm">
      {showPromoBanner && promoVisible && (
        <div className="flex h-9 items-center justify-between bg-slate-900 px-4 text-xs text-slate-200 sm:px-8">
          <p className="truncate font-normal">
            Frete grátis em compras acima de {formatBRL(freeShippingThreshold)} · Suporte técnico remoto em até 30 min
          </p>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Fechar aviso promocional"
            className="ml-4 shrink-0 rounded p-1 text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-slate-200">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-8">
          {/* Zona 1: Marca (1 linha, sem badges anexados) */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            {storeName}
          </button>

          {/* Zona 2: Links de navegação concisos (1 linha) */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              const label =
                item.id === 'account' && isAuthenticated ? 'Painel do Cliente' : item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                    isActive
                      ? 'text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 -bottom-[21px] left-0 h-0.5 bg-blue-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Ação primária única */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir carrinho com ${cartCount} itens`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Carrinho</span>
              <span className="tabular-nums rounded bg-white/15 px-1.5 py-0.5 text-[11px]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navegação móvel"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                const label =
                  item.id === 'account' && isAuthenticated ? 'Painel do Cliente' : item.label;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
