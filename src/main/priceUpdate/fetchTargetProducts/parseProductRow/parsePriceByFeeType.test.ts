import { expect, it } from 'vitest';
import parsePriceByFeeType from './parsePriceByFeeType';
import COLUMN from '../getProductRows/COLUMN';
import type { RowValues } from '../getProductRows/types';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

// parsePriceByFeeType은 가격 칸만 읽으므로 가격 칸만 채운 행을 만든다.
const createPriceRow = ({
  freeDeliveryPrice = '₩10,000',
  productPrice = '₩15,000',
  baseFee = '₩3,000',
} = {}): RowValues => {
  const row: string[] = [];
  row[COLUMN.freeDeliveryPrice] = freeDeliveryPrice;
  row[COLUMN.productPrice] = productPrice;
  row[COLUMN.baseFee] = baseFee;

  return row as unknown as RowValues;
};

it('배송 유형이 undefined면 가격 칸을 읽지 않고 빈 가격과 빈 에러 메시지를 반환한다', () => {
  const row = createPriceRow({ freeDeliveryPrice: '가격미정', productPrice: '가격미정' });
  const feeType = undefined;

  /**
   * 배송 유형은 parsePriceByFeeType 호출 이전에 검증해서 실패하면 undefined가 되고,
   * 그 에러 메시지는 parseProductRow가 따로 모은다. 그래서 여기서는 에러 메시지를 만들지 않는다.
   */
  expect(parsePriceByFeeType(feeType, row)).toEqual({ price: {}, errorMessages: [] });
});

it('무료배송이면 무료배송가 칸만 읽고 상품가는 무료배송가로, 배송비는 0으로 둔다', () => {
  const row = createPriceRow({
    freeDeliveryPrice: '₩10,000',
    productPrice: '가격미정',
    baseFee: '가격미정',
  });

  expect(parsePriceByFeeType('무료', row)).toEqual({
    price: { freeDeliveryPrice: 10_000, productPrice: 10_000, baseFee: 0 },
    errorMessages: [],
  });
});

it('유료배송이면 상품가와 배송비 칸만 읽고 무료배송가는 둘을 더한 값으로 둔다', () => {
  const row = createPriceRow({
    freeDeliveryPrice: '가격미정',
    productPrice: '₩15,000',
    baseFee: '₩3,000',
  });

  expect(parsePriceByFeeType('유료', row)).toEqual({
    price: { freeDeliveryPrice: 18_000, productPrice: 15_000, baseFee: 3_000 },
    errorMessages: [],
  });
});

it('수량별 배송도 유료배송처럼 무료배송가를 상품가와 배송비를 더한 값으로 둔다', () => {
  const row = createPriceRow({
    freeDeliveryPrice: '가격미정',
    productPrice: '₩15,000',
    baseFee: '₩2,500',
  });

  expect(parsePriceByFeeType('수량별', row)).toEqual({
    price: { freeDeliveryPrice: 17_500, productPrice: 15_000, baseFee: 2_500 },
    errorMessages: [],
  });
});

it('무료배송에서 무료배송가 변환에 실패하면 무료배송가와 상품가를 비우고 에러 메시지를 반환한다', () => {
  const row = createPriceRow({ freeDeliveryPrice: '가격미정' });

  expect(parsePriceByFeeType('무료', row)).toEqual({
    price: { freeDeliveryPrice: undefined, productPrice: undefined, baseFee: 0 },
    errorMessages: [`freeDeliveryPrice: ${ERROR_MESSAGE.priceNotNumber} (krw: 가격미정)`],
  });
});

it('유료배송에서 상품가 변환에 실패하면 무료배송가를 계산하지 않고 에러 메시지를 반환한다', () => {
  const row = createPriceRow({ productPrice: '가격미정', baseFee: '₩3,000' });

  expect(parsePriceByFeeType('유료', row)).toEqual({
    price: { freeDeliveryPrice: undefined, productPrice: undefined, baseFee: 3_000 },
    errorMessages: [`productPrice: ${ERROR_MESSAGE.priceNotNumber} (krw: 가격미정)`],
  });
});
