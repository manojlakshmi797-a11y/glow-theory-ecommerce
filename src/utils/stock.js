export const isOutOfStock = stock => {
  const quantity = Number(stock)
  return !Number.isFinite(quantity) || quantity <= 0
}
