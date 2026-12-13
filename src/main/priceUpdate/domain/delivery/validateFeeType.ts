import type { DeliveryFeeType } from '../../../../common/types/delivery';
import DELIVERY_FEE_TYPE from '../../../../common/DELIVERY_FEE_TYPE';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

const validateFeeType = (feeType: string): DeliveryFeeType => {
  if (!(Object.values(DELIVERY_FEE_TYPE) as string[]).includes(feeType)) {
    throw new Error(`${ERROR_MESSAGE.unknownDeliveryFeeType} (feeType: ${feeType})`);
  }

  return feeType as DeliveryFeeType;
};

export default validateFeeType;
