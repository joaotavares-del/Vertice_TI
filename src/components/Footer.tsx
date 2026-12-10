import { MoreHorizontal, Smartphone, Tablet } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppSection } from '../types';
import { PreviewDeviceMode } from './ResponsivePreviewModal';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
  onOpenMobilePreview?: (device: PreviewDeviceMode) => void;
}

export function Footer({ onNavigate, onOpenMobilePreview }: FooterProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const go = (section: AppSection) => {
    onNavigate(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-bold tracking-tight text-slate-900">
              Vértice TI
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-600">
              Plataforma completa de tecnologia: loja de hardware e softwares,
              hospedagem em nuvem, assistência técnica, cabeamento, segurança da
              informação, consultoria e locação de equipamentos corporativos.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-slate-900">Navegação</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-blue-700">
                  Página Inicial
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('catalog')} className="hover:text-blue-700">
                  Catálogo de Produtos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('services')} className="hover:text-blue-700">
                  Serviços Técnicos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('rentals')} className="hover:text-blue-700">
                  Locação de Equipamentos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('account')} className="hover:text-blue-700">
                  Painel do Cliente
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-slate-900">Atendimento & Unidades</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>Comercial e Locação: comercial@verticeti.com.br</li>
              <li>Suporte Remoto & NOC: suporte@verticeti.com.br</li>
              <li>Atendimento Nacional · Seg a Sex, 08h às 19h</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Vértice TI Soluções em Tecnologia. Todos os direitos reservados.</p>

          <div className="flex items-center gap-3">
            <p>Hardware · Softwares · Cloud · Assistência · Locação</p>

            {onOpenMobilePreview && (
              <div ref={menuRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Mais opções"
                  aria-expanded={menuOpen}
                  title="Mais opções"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 bottom-10 z-30 w-52 rounded-md border border-slate-200 bg-white p-1 shadow-lg"
                  >
                    <p className="px-2.5 py-1.5 text-[11px] font-medium text-slate-400">
                      Demonstração Responsiva
                    </p>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenMobilePreview('mobile');
                      }}
                      className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-slate-600" />
                      <span>Simular Celular (390px)</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenMobilePreview('tablet');
                      }}
                      className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Tablet className="h-3.5 w-3.5 text-slate-600" />
                      <span>Simular Tablet (768px)</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
