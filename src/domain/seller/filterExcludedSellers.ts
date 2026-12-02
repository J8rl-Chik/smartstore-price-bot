import type { Seller } from './_type.js';

const filterExcludedSellers = (sellers: Seller[], excludedSellerNames: string[]): Seller[] =>
  sellers.filter(({ name }) => !excludedSellerNames.includes(name));

export default filterExcludedSellers;
