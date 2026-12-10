import { useState } from 'react';
import { Cloud, Cpu, Laptop, Network, Projector, Server, ShieldCheck, Wrench } from 'lucide-react';

interface VisualMediaProps {
  src?: string;
  alt: string;
  visualKind: string;
  className?: string;
  aspectClass?: string;
}

function getFallbackSpec(kind: string) {
  switch (kind) {
    case 'software':
      return {
        label: 'Licenciamento Digital',
        sublabel: 'Entrega Imediata · Chave Oficial',
        Icon: Cpu,
      };
    case 'hosting':
      return {
        label: 'Infraestrutura Cloud Tier III',
        sublabel: 'NVMe · SSL · Monitoramento 24/7',
        Icon: Cloud,
      };
    case 'security':
      return {
        label: 'Segurança Corporativa',
        sublabel: 'NGFW · VPN · Hardening',
        Icon: ShieldCheck,
      };
    case 'consulting':
      return {
        label: 'Consultoria Estratégica',
        sublabel: 'Arquitetura · LGPD · Cloud',
        Icon: Server,
      };
    case 'support':
      return {
        label: 'Suporte & Assistência Técnica',
        sublabel: 'Diagnóstico · Manutenção · SLA',
        Icon: Wrench,
      };
    case 'cabling':
    case 'network':
    case 'router':
      return {
        label: 'Engenharia de Redes',
        sublabel: 'VLAN · Cat6A · Alta Disponibilidade',
        Icon: Network,
      };
    case 'projector':
      return {
        label: 'Projeção Corporativa 4K',
        sublabel: 'Auditórios & Eventos',
        Icon: Projector,
      };
    case 'laptop':
      return {
        label: 'Estação Portátil',
        sublabel: 'Linha Corporativa',
        Icon: Laptop,
      };
    default:
      return {
        label: 'Soluções Vértice TI',
        sublabel: 'Equipamento Corporativo',
        Icon: Server,
      };
  }
}

export function VisualMedia({
  src,
  alt,
  visualKind,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: VisualMediaProps) {
  const [hasError, setHasError] = useState(false);
  const { label, sublabel, Icon } = getFallbackSpec(visualKind);

  if (!src || hasError) {
    return (
      <div
        className={`${aspectClass} relative flex w-full flex-col items-center justify-center overflow-hidden bg-slate-100 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id={`grid-${visualKind}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#0F172A" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${visualKind})`} />
        </svg>
        <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700 shadow-xs">
          <Icon className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <p className="relative z-10 mt-3 text-xs font-semibold tracking-wide text-slate-800 uppercase">
          {label}
        </p>
        <p className="relative z-10 mt-1 text-xs text-slate-500">{sublabel}</p>
      </div>
    );
  }

  const resolvedSrc = src?.startsWith('/src/assets/')
    ? `${import.meta.env.BASE_URL}${src.slice(1)}`
    : src;

  return (
    <div className={`${aspectClass} relative w-full overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}
