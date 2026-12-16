import { expect, it } from 'vitest';
import createUpdateRequestBody from './createUpdateRequestBody';

it('detailContent와 stockQuantity는 제거하고 나머지 상품 정보는 유지한 채 salePrice를 반영한다', () => {
  const { originProduct } = createUpdateRequestBody(
    {
      originProduct: {
        name: '기존 상품',
        detailContent: '<div>상세페이지</div>',
        stockQuantity: 100,
        salePrice: 45000,
      },
      smartstoreChannelProduct: null,
      windowChannelProduct: null,
    },
    { salePrice: 50000, deliveryFee: { deliveryFeeType: 'FREE' } },
  );

  expect(originProduct).not.toHaveProperty('detailContent');
  expect(originProduct).not.toHaveProperty('stockQuantity');
  expect(originProduct.name).toBe('기존 상품');
  expect(originProduct.salePrice).toBe(50000);
});

it('원본 배송 정보와 배송비는 유지하고, 수정할 배송비와 지역별 차등 배송비를 덮어쓴다', () => {
  const { originProduct } = createUpdateRequestBody(
    {
      originProduct: {
        deliveryInfo: {
          deliveryType: 'DELIVERY',
          deliveryFee: {
            deliveryFeeType: 'PAID',
            deliveryFeePayType: 'PREPAID',
            baseFee: 2500,
            deliveryFeeByArea: { deliveryAreaType: 'AREA_2', area2extraFee: 5000 },
          },
        },
      },
      smartstoreChannelProduct: null,
      windowChannelProduct: null,
    },
    {
      salePrice: 50000,
      deliveryFee: { deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 },
    },
  );

  expect(originProduct.deliveryInfo).toEqual({
    deliveryType: 'DELIVERY',
    deliveryFee: {
      deliveryFeeType: 'PAID',
      deliveryFeePayType: 'PREPAID',
      baseFee: 3000,
      deliveryFeeByArea: { deliveryAreaType: 'AREA_2', area2extraFee: 5000 },
      differentialFeeByArea: '3000',
    },
  });
});

it('채널 상품 정보는 조회한 값을 그대로 담는다', () => {
  const { smartstoreChannelProduct, windowChannelProduct } = createUpdateRequestBody(
    {
      originProduct: {},
      smartstoreChannelProduct: { channelProductNo: 1 },
      windowChannelProduct: { channelProductNo: 2 },
    },
    { salePrice: 50000, deliveryFee: { deliveryFeeType: 'FREE' } },
  );

  expect(smartstoreChannelProduct).toEqual({ channelProductNo: 1 });
  expect(windowChannelProduct).toEqual({ channelProductNo: 2 });
});
