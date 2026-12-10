export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatCEP(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export interface ShippingQuote {
  method: string;
  cost: number;
  etaDays: string;
  regionLabel: string;
}

export function calculateMockShipping(
  cepRaw: string,
  subtotalRequiringShipping: number,
  hasPhysicalItems: boolean,
  freeShippingThreshold = 2500
): ShippingQuote {
  if (!hasPhysicalItems) {
    return {
      method: 'Entrega Digital / Agendamento Técnico',
      cost: 0,
      etaDays: 'Ativação imediata após confirmação',
      regionLabel: 'Sem envio físico',
    };
  }

  const digits = cepRaw.replace(/\D/g, '');
  if (digits.length < 8) {
    return {
      method: 'PAC Econômico (Informe o CEP)',
      cost: subtotalRequiringShipping >= freeShippingThreshold ? 0 : 48.9,
      etaDays: '4 a 7 dias úteis',
      regionLabel: 'Estimativa nacional padrão',
    };
  }

  const firstDigit = parseInt(digits[0], 10);
  let baseCost = 42.0;
  let eta = '3 a 5 dias úteis';
  let region = 'Sudeste / Sul';

  if (firstDigit >= 0 && firstDigit <= 3) {
    baseCost = 34.9;
    eta = '2 a 4 dias úteis';
    region = 'Região Sudeste';
  } else if (firstDigit >= 8 && firstDigit <= 9) {
    baseCost = 44.5;
    eta = '3 a 5 dias úteis';
    region = 'Região Sul';
  } else if (firstDigit === 7) {
    baseCost = 52.0;
    eta = '4 a 6 dias úteis';
    region = 'Centro-Oeste';
  } else {
    baseCost = 68.0;
    eta = '5 a 8 dias úteis';
    region = 'Norte / Nordeste';
  }

  if (subtotalRequiringShipping >= freeShippingThreshold) {
    return {
      method: 'Transportadora Expressa (Frete Grátis)',
      cost: 0,
      etaDays: eta,
      regionLabel: region,
    };
  }

  return {
    method: 'Transportadora Técnica Segurada',
    cost: baseCost,
    etaDays: eta,
    regionLabel: region,
  };
}

export function formatDateBR(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
