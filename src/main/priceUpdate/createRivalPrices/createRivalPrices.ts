import filterExcludedSellers from './filterExcludedSellers';
import addVirtualPrice from './addVirtualPrice';
import type { TargetProduct } from '../../../common/types/product';
import type { Seller } from '../common/types/seller';

// 제외 판매처와 내 스토어를 빼고 가상 가격을 더해, 목표 가격 계산에 쓸 경쟁 가격 목록을 만든다.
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
