// Importes en pesos argentinos enteros (sin centavos). Redondeo: entero más cercano.
const fmt = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
export const redondear = (n) => Math.round(n)
export const pesos = (n) => `$${fmt.format(redondear(n))}`
