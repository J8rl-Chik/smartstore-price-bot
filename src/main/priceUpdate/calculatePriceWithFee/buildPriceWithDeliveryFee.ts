import type { Delivery } from '../../../common/types/delivery';
import type { DeliveryFee } from '../common/types/deliveryFee';
import DELIVERY_FEE_TYPE from '../../../common/DELIVERY_FEE_TYPE';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

export interface PriceWithDeliveryFee {
  deliveryFee: DeliveryFee;
  salePrice: number;
}

const buildPriceWithDeliveryFee = (
  delivery: Delivery,
  targetPrice: number,
): PriceWithDeliveryFee => {
  if (delivery.feeType === DELIVERY_FEE_TYPE.free) {
    return { deliveryFee: { deliveryFeeType: 'FREE' }, salePrice: targetPrice };
  }

  if (delivery.feeType === DELIVERY_FEE_TYPE.paid) {
    return {
      deliveryFee: {
        deliveryFeePayType: 'PREPAID',
        deliveryFeeType: 'PAID',
        baseFee: delivery.baseFee,
      },
      salePrice: targetPrice - delivery.baseFee,
    };
  }

  if (delivery.feeType === DELIVERY_FEE_TYPE.unitQuantityPaid) {
    // TODO: 시트에 '수량별' 칼럼 추가하기
    return {
      deliveryFee: {
        deliveryFeePayType: 'PREPAID',
        deliveryFeeType: 'UNIT_QUANTITY_PAID',
        repeatQuantity: delivery.repeatQuantity,
        baseFee: delivery.baseFee,
      },
      salePrice: targetPrice - delivery.baseFee,
    };
  }

  throw new Error(
    `${ERROR_MESSAGE.unknownDeliveryFeeType} (feeType: ${(delivery as Delivery).feeType})`,
  );
};

export default buildPriceWithDeliveryFee;
