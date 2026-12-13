const calculateTargetPrice = (prices: number[], freeDeliveryPrice: number): number => {
  const sortedPrices = [...prices].sort((price1, price2) => price1 - price2);

  // 오름차순으로 정렬한 sortedPrices에서 freeDeliveryPrice + 10원 이상인 가격을 찾는다.
  const minPrice = sortedPrices.find((price) => price >= freeDeliveryPrice + 10);

  /**
   * 만약 freeDeliveryPrice + 10원 이상인 가격이 없으면, freeDeliveryPrice를 기준으로 판매가를 설정한다.
   * FIXME: minPrice가 10원 단위로 떨어지지 않으면 minPrice - 10도 10원 단위가 아니어서 잘못된 판매가가 될 수 있다.
   */
  return minPrice !== undefined ? minPrice - 10 : freeDeliveryPrice;
};

export default calculateTargetPrice;
