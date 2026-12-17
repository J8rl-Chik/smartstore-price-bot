import type { DeliveryFee } from '../types/deliveryFee';

// 무료 배송은 배송비 속성이 없어 0으로 본다.
const getBaseFee = (deliveryFee: DeliveryFee): number =>
  'baseFee' in deliveryFee ? deliveryFee.baseFee : 0;

export default getBaseFee;
