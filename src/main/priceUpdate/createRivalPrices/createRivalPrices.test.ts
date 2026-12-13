import { expect, it } from 'vitest';
import createRivalPrices from './createRivalPrices';
import type { Seller } from '../common/types/seller';

const myStoreName = '내 스토어';

const sellers: Seller[] = [
  { name: myStoreName, price: 10000, deliveryFee: 0, deliveryFeeType: '무료' },
  { name: '제외 판매처', price: 9000, deliveryFee: 0, deliveryFeeType: '무료' },
  { name: '일반 판매처', price: 11000, deliveryFee: 0, deliveryFeeType: '무료' },
];

it('시트의 제외 판매처와 내 스토어를 빼고 남은 판매처 가격에 가상 가격을 더한다', () => {
  const sheet = { excludedSellerNames: ['제외 판매처'], virtualPrice: 12000 };

  expect(createRivalPrices(sellers, sheet, myStoreName)).toEqual([11000, 12000]);
});

it('가상 가격이 없으면 남은 판매처 가격만 반환한다', () => {
  const sheet = { excludedSellerNames: ['제외 판매처'], virtualPrice: null };

  expect(createRivalPrices(sellers, sheet, myStoreName)).toEqual([11000]);
});

it('제외 판매처가 없어도 내 스토어는 뺀다', () => {
  const sheet = { excludedSellerNames: [], virtualPrice: null };

  expect(createRivalPrices(sellers, sheet, myStoreName)).toEqual([9000, 11000]);
});
