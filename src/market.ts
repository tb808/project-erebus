import { prices, type Stock } from './data.ts'
import { add, count, limit, weight, type Game } from './state.ts'

export const shipmentInterval = 600
// Merchants draw from the same incoming shipment. Count sales in packs, not individual rounds.
export const stockLimit: Stock = {
  Eisen: 16,
  Kupfer: 12,
  Aluminium: 8,
  Titan: 5,
  Wolfram: 3,
  Legierung: 3,
  Artefakt: 1,
  Eisgas: 5,
  Brennstoff: 8,
  Fasern: 10,
  Biomasse: 10,
  Heilkraut: 6,
  Sauerstoff: 9,
  Medikit: 5,
  Platten: 6,
  Elektronik: 5,
  Munition: 12,
  Zellen: 8,
  Filter: 2,
  Panzerung: 1,
}
export const shipment = (s: Game) => Math.floor(s.clock / shipmentInterval)
export const batchSize = (key: string) => (key === 'Munition' || key === 'Zellen' ? 30 : 1)
export const unitPrice = (key: string) =>
  prices[key] ?? (key === 'Filter' ? 185 : key === 'Panzerung' ? 420 : 110)
export const availableStock = (s: Game, key: string) => {
  const sold = s.shipment === shipment(s) ? count(s.marketSales, key) : 0
  return Math.max(0, (stockLimit[key] ?? 0) - sold)
}
export const tradeDiscount = (s: Game) => Math.min(0.25, (s.rep[5] + s.rep[0]) / 300)
export function marketBuy(s: Game, key: string) {
  if (s.mode !== 'station' || s.tour >= 0 || !Object.hasOwn(stockLimit, key) || !availableStock(s, key))
    return false
  const amount = batchSize(key),
    cost = Math.ceil(unitPrice(key) * amount * (1 - tradeDiscount(s)))
  if (s.credits < cost || weight(s.inv) + weight({ [key]: amount }) > limit(s)) return false
  if (s.shipment !== shipment(s)) {
    s.shipment = shipment(s)
    s.marketSales = {}
  }
  add(s.marketSales, key, 1)
  add(s.inv, key, amount)
  s.credits -= cost
  return true
}

export const merchants = [
  {
    id: 'smelter',
    name: 'Metallhandel',
    keeper: 'Jaro',
    color: 0xff9863,
    items: ['Eisen', 'Kupfer', 'Aluminium'],
  },
  {
    id: 'rare',
    name: 'Spezialmetalle',
    keeper: 'Nevi',
    color: 0xc4a0ff,
    items: ['Titan', 'Wolfram', 'Legierung'],
  },
  { id: 'fuel', name: 'Treibstoff', keeper: 'Tarek', color: 0x60d9ff, items: ['Brennstoff', 'Eisgas'] },
  {
    id: 'botanic',
    name: 'Hydroponik',
    keeper: 'Lio',
    color: 0x84ffab,
    items: ['Fasern', 'Heilkraut', 'Biomasse'],
  },
  {
    id: 'outdoor',
    name: 'Expedition',
    keeper: 'Uma',
    color: 0xffc466,
    items: ['Filter', 'Panzerung', 'Sauerstoff'],
  },
  {
    id: 'salvager',
    name: 'Bergung',
    keeper: 'Enya',
    color: 0x69f1da,
    items: ['Artefakt', 'Elektronik', 'Platten'],
  },
].map((shop, i) => ({ ...shop, x: (i < 3 ? -1 : 1) * (30 + 22 * (i % 3)), z: -22 }))
