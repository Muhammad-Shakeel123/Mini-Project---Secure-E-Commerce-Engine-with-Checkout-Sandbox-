export const computeSubtotal = (items, productPriceMap) => {
  return items.reduce(
    (sum, i) => sum + productPriceMap[i.productId] * i.quantity,
    0,
  );
};
