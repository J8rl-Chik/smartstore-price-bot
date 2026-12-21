import type { ProductChannel } from '../../../common/types/product';
import type { SaleProduct } from './fetchSaleProducts/types';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

export const getProductName = (saleProduct: SaleProduct): string =>
  getFirstChannelProduct(saleProduct).name;

export const getOriginProductNo = (saleProduct: SaleProduct): number =>
  getFirstChannelProduct(saleProduct).originProductNo;

export const getSalePrice = (saleProduct: SaleProduct): number =>
  getFirstChannelProduct(saleProduct).salePrice;

export const getStockQuantity = (saleProduct: SaleProduct): number =>
  getFirstChannelProduct(saleProduct).stockQuantity;

export const getDeliveryFee = (saleProduct: SaleProduct): number =>
  getFirstChannelProduct(saleProduct).deliveryFee;

export const excludeNewlyRegisteredProducts = (saleProducts: SaleProduct[]): SaleProduct[] =>
  saleProducts.filter((saleProduct) => !isNewlyRegisteredProduct(saleProduct));

export const isNewlyRegisteredProduct = (saleProduct: SaleProduct): boolean =>
  Boolean(getFirstChannelProduct(saleProduct).sellerManagementCode?.includes('신규'));

// 현재 단일 채널로만 상품을 판매하므로 channelProducts는 요소가 1개다.
const getFirstChannelProduct = (saleProduct: SaleProduct): ProductChannel => {
  const channelProduct = saleProduct.channelProducts.at(0);

  if (!channelProduct) {
    throw new Error(`${ERROR_MESSAGE.saleProductsFetchFailed} (channelProducts가 비어 있음)`);
  }

  return channelProduct;
};
