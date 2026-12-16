import type { DeliveryFee } from '../common/types/deliveryFee';
import type { CommerceAPICredentials } from '../common/types/updateConfig';

export interface UpdatePriceParam {
  commerceAPICredentials: CommerceAPICredentials;
  productNo: number;
  deliveryFee: DeliveryFee;
  salePrice: number;
}

export interface OriginProduct {
  detailContent?: unknown;
  stockQuantity?: unknown;
  deliveryInfo?: {
    deliveryFee?: Record<string, unknown>;
    [key: string]: unknown;
  };

  [key: string]: unknown;
}

export interface ProductResult {
  originProduct: OriginProduct;
  smartstoreChannelProduct: unknown;
  windowChannelProduct: unknown;
}
