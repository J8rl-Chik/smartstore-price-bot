import { beforeEach, expect, it } from 'vitest';
import parsePriceWithFee from './parsePriceWithFee';
import CellParser from './CellParser';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

beforeEach(() => {
  CellParser.resetErrorMessages();
});

// 넘기지 않은 칸은 기본값으로 채운 배송 유형·가격 칸 값을 만든다.
const createPriceWithFeeCellGroup = ({
  feeType = '무료',
  freeDeliveryPrice = '₩10,000',
  productPrice = '₩15,000',
  baseFee = '₩3,000',
} = {}): Parameters<typeof parsePriceWithFee>[0] => ({
  feeType,
  freeDeliveryPrice,
  productPrice,
  baseFee,
});

it('배송 유형 변환에 실패하면 가격 칸을 읽지 않고 빈 가격을 반환하고 배송 유형 에러 메시지만 쌓는다', () => {
  const cellGroup = createPriceWithFeeCellGroup({
    feeType: '정기구독',
    freeDeliveryPrice: '가격미정',
    productPrice: '가격미정',
  });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({ feeType: undefined, price: {} });
  expect(CellParser.getErrorMessages()).toEqual([
    `feeType: ${ERROR_MESSAGE.unknownDeliveryFeeType} (feeType: 정기구독)`,
  ]);
});

it('무료배송이면 무료배송가 칸만 읽고 상품가는 무료배송가로, 배송비는 0으로 둔다', () => {
  const cellGroup = createPriceWithFeeCellGroup({
    feeType: '무료',
    freeDeliveryPrice: '₩10,000',
    productPrice: '가격미정',
    baseFee: '가격미정',
  });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({
    feeType: '무료',
    price: { freeDeliveryPrice: 10_000, productPrice: 10_000, baseFee: 0 },
  });
  expect(CellParser.getErrorMessages()).toEqual([]);
});

it('유료배송이면 상품가와 배송비 칸만 읽고 무료배송가는 둘을 더한 값으로 둔다', () => {
  const cellGroup = createPriceWithFeeCellGroup({
    feeType: '유료',
    freeDeliveryPrice: '가격미정',
    productPrice: '₩15,000',
    baseFee: '₩3,000',
  });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({
    feeType: '유료',
    price: { freeDeliveryPrice: 18_000, productPrice: 15_000, baseFee: 3_000 },
  });
  expect(CellParser.getErrorMessages()).toEqual([]);
});

it('수량별 배송도 유료배송처럼 무료배송가를 상품가와 배송비를 더한 값으로 둔다', () => {
  const cellGroup = createPriceWithFeeCellGroup({
    feeType: '수량별',
    freeDeliveryPrice: '가격미정',
    productPrice: '₩15,000',
    baseFee: '₩2,500',
  });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({
    feeType: '수량별',
    price: { freeDeliveryPrice: 17_500, productPrice: 15_000, baseFee: 2_500 },
  });
  expect(CellParser.getErrorMessages()).toEqual([]);
});

it('무료배송에서 무료배송가 변환에 실패하면 무료배송가와 상품가를 비우고 에러 메시지를 쌓는다', () => {
  const cellGroup = createPriceWithFeeCellGroup({ feeType: '무료', freeDeliveryPrice: '가격미정' });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({
    feeType: '무료',
    price: { freeDeliveryPrice: undefined, productPrice: undefined, baseFee: 0 },
  });
  expect(CellParser.getErrorMessages()).toEqual([
    `freeDeliveryPrice: ${ERROR_MESSAGE.priceNotNumber} (krw: 가격미정)`,
  ]);
});

it('유료배송에서 상품가 변환에 실패하면 무료배송가를 계산하지 않고 에러 메시지를 쌓는다', () => {
  const cellGroup = createPriceWithFeeCellGroup({
    feeType: '유료',
    productPrice: '가격미정',
    baseFee: '₩3,000',
  });

  expect(parsePriceWithFee(cellGroup, CellParser)).toEqual({
    feeType: '유료',
    price: { freeDeliveryPrice: undefined, productPrice: undefined, baseFee: 3_000 },
  });
  expect(CellParser.getErrorMessages()).toEqual([
    `productPrice: ${ERROR_MESSAGE.priceNotNumber} (krw: 가격미정)`,
  ]);
});
