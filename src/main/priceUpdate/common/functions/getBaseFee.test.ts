import { expect, it } from 'vitest';
import getBaseFee from './getBaseFee';

it('유료 배송이면 기본 배송비를 반환한다', () => {
  expect(
    getBaseFee({ deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 }),
  ).toBe(3000);
});

it('수량별 배송이면 기본 배송비를 반환한다', () => {
  expect(
    getBaseFee({
      deliveryFeeType: 'UNIT_QUANTITY_PAID',
      deliveryFeePayType: 'PREPAID',
      repeatQuantity: 2,
      baseFee: 2500,
    }),
  ).toBe(2500);
});

it('무료 배송이면 0을 반환한다', () => {
  expect(getBaseFee({ deliveryFeeType: 'FREE' })).toBe(0);
});
