// Los montos se guardan como enteros en la unidad menor (centavos) para evitar errores de redondeo.
export type CurrencyCode = 'DOP' | 'USD' | 'EUR'

export const CURRENCIES: Record<CurrencyCode, { name: string; symbol: string }> = {
  DOP: { name: 'Peso dominicano', symbol: 'RD$' },
  USD: { name: 'Dólar estadounidense', symbol: 'US$' },
  EUR: { name: 'Euro', symbol: '€' },
}

export function formatMoney(minorUnits: number, currency: CurrencyCode): string {
  const value = (minorUnits / 100).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${CURRENCIES[currency].symbol} ${value}`
}

/** Convierte texto escrito por la persona ("1,250.50") a centavos. Devuelve null si no es válido. */
export function parseToMinorUnits(input: string): number | null {
  const clean = input.replace(/[^\d.]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(parseFloat(clean) * 100)
}
