import type { DeliveryFeeType } from './common/types.js';
import DELIVERY_FEE_TYPE from './common/DELIVERY_FEE_TYPE.js';
import { ERROR_MESSAGE } from '../error/errorMessage.js';

const validateFeeType = (feeType: string): DeliveryFeeType => {
  if (!(Object.values(DELIVERY_FEE_TYPE) as string[]).includes(feeType)) {
    throw new Error(`${ERROR_MESSAGE.UNKNOWN_DELIVERY_FEE_TYPE} (feeType: ${feeType})`);
  }

  return feeType as DeliveryFeeType;
};

export default validateFeeType;
