export type DeliveryFee = FreeDeliveryFee | PaidDeliveryFee | UnitQuantityPaidDeliveryFee;

interface FreeDeliveryFee {
  deliveryFeeType: 'FREE';
}

interface PaidDeliveryFee {
  deliveryFeeType: 'PAID';
  deliveryFeePayType: 'PREPAID';
  baseFee: number;
}

interface UnitQuantityPaidDeliveryFee {
  deliveryFeeType: 'UNIT_QUANTITY_PAID';
  deliveryFeePayType: 'PREPAID';
  repeatQuantity: number | undefined;
  baseFee: number;
}
