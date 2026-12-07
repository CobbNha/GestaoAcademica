export function toCents(amount: string) {
  return Math.round(Number(amount.replace(',', '.')) * 100)
}

export function formatMoney(cents: number) {
  return `${(cents / 100).toLocaleString('pt-PT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} MT`
}
