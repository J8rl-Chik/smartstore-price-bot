import type { OriginProduct, ProductResult } from './fetchProduct';
import type { DeliveryFee } from '../../common/types/deliveryFee';

const createUpdateRequestBody = (
  { originProduct, smartstoreChannelProduct, windowChannelProduct }: ProductResult,
  { salePrice, deliveryFee }: { salePrice: number; deliveryFee: DeliveryFee },
): ProductResult => {
  const sanitizedProduct = sanitizeProductForUpdate(originProduct);

  return {
    smartstoreChannelProduct,
    windowChannelProduct,
    originProduct: {
      ...sanitizedProduct,
      salePrice,
      deliveryInfo: {
        ...sanitizedProduct.deliveryInfo,
        deliveryFee: {
          ...sanitizedProduct.deliveryInfo?.deliveryFee,
          ...deliveryFee,
          differentialFeeByArea: '3000',
        },
      },
    },
  };
};

/**
 * 조회한 원본 상품 데이터를 수정 요청 바디에 그대로 사용할 경우, 특정 키가 문제를 일으켜 제거한다.
 * detailContent: 그대로 보내면 네이버 쪽에서 HTML이 강제로 수정됨
 * stockQuantity: 그대로 보내면 재고 오차가 발생할 수 있음
 */
const sanitizeProductForUpdate = (product: OriginProduct): OriginProduct => {
  const { detailContent, stockQuantity, ...sanitizedProduct } = product;

  return sanitizedProduct;
};

export default createUpdateRequestBody;
