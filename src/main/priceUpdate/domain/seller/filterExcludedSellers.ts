import type { Seller } from '../../common/types/seller';

const filterExcludedSellers = (sellers: Seller[], excludedSellerNames: string[]): Seller[] =>
  sellers.filter(({ name }) => !excludedSellerNames.includes(name));

export default filterExcludedSellers;
