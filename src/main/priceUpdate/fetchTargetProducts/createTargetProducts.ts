import {
  getDeliveryFee,
  getOriginProductNo,
  getProductName,
  getSalePrice,
  getStockQuantity,
} from './saleProduct';
import type { ProductRow, TargetProduct } from '../../../common/types/product';
import type { SaleProduct } from './fetchSaleProducts/types';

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
    .filter((targetProduct) => targetProduct !== null);

export default createTargetProducts;
