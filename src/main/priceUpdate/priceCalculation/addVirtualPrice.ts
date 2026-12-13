const addVirtualPrice = (prices: number[], virtualPrice: number | null): number[] =>
  virtualPrice !== null ? [...prices, virtualPrice] : prices;

export default addVirtualPrice;
