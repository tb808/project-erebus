// Scale income once, before displaying or awarding it. Purchases, fees and
// balances loaded from saves are already denominated in credits.
export const payout = (base: number) => base * 3
export const rewards = {
  start: payout(40),
  enemy: payout(15),
  recorder: payout(45),
  neutrality: payout(600),
  trusteeship: payout(1000),
  relief: payout(160),
  plate: payout(10),
}
export const salePrice = (price: number) => payout(Math.floor(price * 0.18))
