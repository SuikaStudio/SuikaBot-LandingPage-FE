const nf = new Intl.NumberFormat('id-ID')

export function formatNumber(n: number): string {
  return nf.format(n)
}

export function formatRupiah(n: number): string {
  return `Rp${nf.format(n)}`
}
