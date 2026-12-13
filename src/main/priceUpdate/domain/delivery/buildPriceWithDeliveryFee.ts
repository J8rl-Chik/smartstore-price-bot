import type { Delivery } from '../../../../common/types/delivery';
import type { PriceWithDeliveryFee } from '../../common/types/deliveryFee';
import DELIVERY_FEE_TYPE from '../../../../common/DELIVERY_FEE_TYPE';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

const buildPriceWithDeliveryFee = (
  delivery: Delivery,
  targetPrice: number,
): PriceWithDeliveryFee => {
  // TODO: 현재는 조건문으로 처리하고 있지만 리팩토링 시 팩토리(Factory) + 전략(Strategy) 패턴 고려.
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
