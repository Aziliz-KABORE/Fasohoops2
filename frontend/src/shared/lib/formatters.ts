export function formatFcfa(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(amount)} FCFA`;
}

export function formatHeightCm(heightCm: number | null | undefined): string {
  if (!heightCm || heightCm <= 0) {
    return '—';
  }
  return `${String(heightCm)} cm`;
}

export function formatDateFr(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function maskBurkinaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) {
    return '****';
  }
  const lastTwo = digits.slice(-2);
  return `+226 ** ** ** ${lastTwo}`;
}
