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

export type DeliveryFee = FreeDeliveryFee | PaidDeliveryFee | UnitQuantityPaidDeliveryFee;

export interface PriceWithDeliveryFee {
  deliveryFee: DeliveryFee;
  salePrice: number;
}
