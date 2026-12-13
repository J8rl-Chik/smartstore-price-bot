import { expect, it } from 'vitest';
import calculatePriceWithFee from './calculatePriceWithFee';

it('무료 배송이면 경쟁 가격으로 정한 목표 가격을 판매가로 그대로 쓴다', () => {
  const result = calculatePriceWithFee([43000, 44000], {
    freeDeliveryPrice: 40000,
    delivery: { feeType: '무료' },
  });

  expect(result).toEqual({
    deliveryFee: { deliveryFeeType: 'FREE' },
    salePrice: 42990,
  });
});

it('유료 배송이면 경쟁 가격으로 정한 목표 가격에서 배송비를 뺀 값을 판매가로 쓴다', () => {
  const result = calculatePriceWithFee([43000, 44000], {
    freeDeliveryPrice: 40000,
    delivery: { feeType: '유료', baseFee: 3000 },
  });

  expect(result).toEqual({
    deliveryFee: { deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 },
    salePrice: 39990,
  });
});
