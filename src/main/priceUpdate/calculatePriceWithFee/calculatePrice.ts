const calculatePrice = (prices: number[], freeDeliveryPrice: number): number => {
  const sortedPrices = [...prices].sort((price1, price2) => price1 - price2);
  const minPrice = sortedPrices.find((price) => price >= freeDeliveryPrice + 10);

  return minPrice !== undefined ? minPrice - 10 : freeDeliveryPrice;
};

export default calculatePrice;
