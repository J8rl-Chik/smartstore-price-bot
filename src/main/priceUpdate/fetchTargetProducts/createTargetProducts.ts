import {
  getDeliveryFee,
  getOriginProductNo,
  getProductName,
  getSalePrice,
  getStockQuantity,
} from './getSaleProducts/saleProduct';
import type { ProductRow, TargetProduct } from '../../../common/types/product';
import type { SaleProduct } from './getSaleProducts/types';

/**
 * saleProducts마다 이름이 같은 첫 번째 productRow를 찾아 TargetProduct로 만든다.
 * 일치하는 productRow가 없는 saleProduct는 결과에서 제외하고, saleProducts의 순서를 유지한다.
 */
const createTargetProducts = (
  saleProducts: SaleProduct[],
  productRows: ProductRow[],
): TargetProduct[] =>
  saleProducts
    .map((saleProduct): TargetProduct | null => {
      const name = getProductName(saleProduct);
      const productRow = productRows.find((row) => row.name === name);

      if (!productRow) {
        return null;
      }

      return {
        name,
        originProductNo: getOriginProductNo(saleProduct),
        store: {
          salePrice: getSalePrice(saleProduct),
          stockQuantity: getStockQuantity(saleProduct),
          deliveryFee: getDeliveryFee(saleProduct),
        },
        sheet: {
          catalogURL: productRow.catalogURL,
          delivery: { feeType: productRow.feeType, baseFee: productRow.baseFee },
          freeDeliveryPrice: productRow.freeDeliveryPrice,
          productPrice: productRow.productPrice,
          virtualPrice: productRow.virtualPrice,
          excludedSellerNames: productRow.excludedSellerNames,
        },
      };
    })

    // 일치하는 productRow가 없어 null이 된 saleProduct를 뺀다.
    .filter((targetProduct) => targetProduct !== null);

export default createTargetProducts;
