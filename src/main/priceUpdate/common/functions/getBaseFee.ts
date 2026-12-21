import type { DeliveryFee } from '../types/deliveryFee';

const getBaseFee = (deliveryFee: DeliveryFee): number =>
  'baseFee' in deliveryFee ? deliveryFee.baseFee : 0;

export default getBaseFee;
