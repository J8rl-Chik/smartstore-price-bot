import { expect, it } from 'vitest';
import parseSellerItem from './parseSellerItem';

const createRawSellerItem = ({
  name = '쿠팡',
  price = '30,000',
  discountPrice = null,
  delivery = '무료배송',
}: {
  name?: string | null;
  price?: string | null;
  discountPrice?: string | null;
  delivery?: string | null;
} = {}) => ({ name, price, discountPrice, delivery });

it('할인가가 없으면 판매처 1개를 반환한다', () => {
  const rawSellerItem = createRawSellerItem({ name: '쿠팡', price: '30,000' });

  expect(parseSellerItem(rawSellerItem)).toEqual([
    { name: '쿠팡', price: 30000, deliveryFee: 0, deliveryFeeType: '무료' },
  ]);
});

it('할인가가 있으면 정가/할인가 두 판매처로 분리해 반환한다', () => {
  const rawSellerItem = createRawSellerItem({
    name: '쿠팡',
    price: '30,000',
    discountPrice: '27,000',
  });

  expect(parseSellerItem(rawSellerItem)).toEqual([
    { name: '쿠팡', price: 30000, deliveryFee: 0, deliveryFeeType: '무료' },
    { name: '쿠팡', price: 27000, deliveryFee: 0, deliveryFeeType: '무료' },
  ]);
});

it('무료배송이면 deliveryFee 0, deliveryFeeType "무료"를 반환한다', () => {
  const rawSellerItem = createRawSellerItem({ delivery: '무료' });

  expect(parseSellerItem(rawSellerItem)[0]).toMatchObject({
    deliveryFee: 0,
    deliveryFeeType: '무료',
  });
});

it('착불이면 실제 배송비를 알 수 없으므로 deliveryFee 0, deliveryFeeType "무료"로 취급한다', () => {
  const rawSellerItem = createRawSellerItem({ delivery: '착불' });

  expect(parseSellerItem(rawSellerItem)[0]).toMatchObject({
    deliveryFee: 0,
    deliveryFeeType: '무료',
  });
});

it('배송비 표시가 없으면 실제 배송비를 알 수 없으므로 deliveryFee 0, deliveryFeeType "무료"로 취급한다', () => {
  const rawSellerItem = createRawSellerItem({ delivery: null });

  expect(parseSellerItem(rawSellerItem)[0]).toMatchObject({
    deliveryFee: 0,
    deliveryFeeType: '무료',
  });
});

it('"포함"이 있으면 유료배송으로 보고 배송비 금액을 파싱해 deliveryFee에 담는다', () => {
  const rawSellerItem = createRawSellerItem({ delivery: '2,500원 포함' });

  expect(parseSellerItem(rawSellerItem)[0]).toMatchObject({
    deliveryFee: 2500,
    deliveryFeeType: '유료',
  });
});

it('가격 콤마를 제거하고 숫자로 변환한다', () => {
  const rawSellerItem = createRawSellerItem({ price: '1,234,000' });

  expect(parseSellerItem(rawSellerItem)[0]?.price).toBe(1234000);
});

it('필수 텍스트(판매처명)가 없으면 원인을 보존한 채 에러를 던진다', () => {
  const rawSellerItem = createRawSellerItem({ name: null });

  expect(() => parseSellerItem(rawSellerItem)).toThrow(
    expect.objectContaining({
      message: '판매처 정보를 파싱하지 못했습니다.',
      cause: expect.objectContaining({
        message: expect.stringContaining('해당하는 요소를 찾지 못했습니다'),
      }),
    }),
  );
});

it('"포함"은 있는데 배송비 숫자를 찾지 못하면 원인을 보존한 채 에러를 던진다', () => {
  const rawSellerItem = createRawSellerItem({ delivery: '포함' });

  expect(() => parseSellerItem(rawSellerItem)).toThrow(
    expect.objectContaining({
      message: '판매처 정보를 파싱하지 못했습니다.',
      cause: expect.anything(),
    }),
  );
});
