import { Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export type PreviewDeviceMode = 'mobile' | 'tablet';

interface ResponsivePreviewModalProps {
  isOpen: boolean;
  initialDevice?: PreviewDeviceMode;
  onClose: () => void;
}

const DEVICE_SPECS: Record<
  PreviewDeviceMode,
  { label: string; width: number; height: number }
> = {
  mobile: { label: 'Celular', width: 390, height: 760 },
  tablet: { label: 'Tablet', width: 768, height: 800 },
};

export function ResponsivePreviewModal({
  isOpen,
  initialDevice = 'mobile',
  onClose,
}: ResponsivePreviewModalProps) {
  const [device, setDevice] = useState<PreviewDeviceMode>(initialDevice);

  useEffect(() => {
    if (isOpen) {
      setDevice(initialDevice);
    }
  }, [isOpen, initialDevice]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentSpec = DEVICE_SPECS[device];
  const previewUrl = (() => {
    const url = new URL(window.location.href);
    url.searchParams.set('preview', 'mobile');
    return url.toString();
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F1F3F5]"
      role="dialog"
      aria-modal="true"
      aria-label="Demonstração de Responsividade"
    >
      {/* Barra superior fina estilo inspetor técnico */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-tight text-slate-900">
            Visualização Responsiva
          </span>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {currentSpec.width} × {currentSpec.height} px
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex border border-slate-200 bg-slate-50 rounded-sm">
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`inline-flex h-8 items-center gap-1.5 px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                device === 'mobile'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Celular</span>
            </button>
            <button
              type="button"
              onClick={() => setDevice('tablet')}
              className={`inline-flex h-8 items-center gap-1.5 border-l border-slate-200 px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                device === 'tablet'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
              <span>Tablet</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <Monitor className="h-3.5 w-3.5 text-slate-500" />
            <span>Desktop</span>
            <X className="ml-0.5 h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Área central com moldura fina e precisa */}
      <div className="flex flex-1 items-center justify-center overflow-auto p-6">
        <div
          style={{
            width: `${currentSpec.width}px`,
            maxWidth: '100%',
            height: `${currentSpec.height}px`,
            maxHeight: 'calc(100vh - 96px)',
          }}
          className="flex flex-col overflow-hidden rounded-md border border-slate-300 bg-white shadow-[0_16px_40px_-14px_rgba(15,23,42,0.16)] transition-[width,height] duration-200"
        >
          <div className="flex h-7 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-3">
            <span className="font-mono text-[10px] text-slate-500">
              {currentSpec.label}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-slate-400">
              {currentSpec.width}px
            </span>
          </div>
          <iframe
            title={`Pré-visualização responsiva ${currentSpec.label}`}
            src={previewUrl}
            className="h-full w-full flex-1 border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
