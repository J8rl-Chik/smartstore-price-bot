const calculatePrice = (prices: number[], freeDeliveryPrice: number): number => {
  const sortedPrices = [...prices].sort((price1, price2) => price1 - price2);
  const minPrice = sortedPrices.find((price) => price >= freeDeliveryPrice + 10);

  // FIXME: minPrice가 10원 단위로 떨어지지 않으면 minPrice - 10도 10원 단위가 아니어서 잘못된 판매가가 될 수 있다.
  return minPrice !== undefined ? minPrice - 10 : freeDeliveryPrice;
};

export default calculatePrice;
