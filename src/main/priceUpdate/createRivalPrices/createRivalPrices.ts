import filterExcludedSellers from './filterExcludedSellers';
import addVirtualPrice from './addVirtualPrice';
import type { TargetProduct } from '../../../common/types/product';
import type { Seller } from '../common/types/seller';

const createRivalPrices = (
  sellers: Seller[],
  sheet: Pick<TargetProduct['sheet'], 'excludedSellerNames' | 'virtualPrice'>,
  myStoreName: string,
): number[] => {
  const rivals = filterExcludedSellers(sellers, [...sheet.excludedSellerNames, myStoreName]);

  return addVirtualPrice(
    rivals.map(({ price }) => price),
    sheet.virtualPrice,
  );
};

export default createRivalPrices;
