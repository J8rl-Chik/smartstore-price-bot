import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Page } from 'puppeteer';
import updateTargetProductPrice from './updateTargetProductPrice';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { TargetProduct, TargetProductUpdate } from '../../../common/types/product';

const mockGetSellersInPuppeteer = vi.fn();
const mockCreateRivalPrices = vi.fn();
const mockCalculatePriceWithFee = vi.fn();
const mockRequestPriceUpdate = vi.fn();

vi.mock(import('../getSellersInPuppeteer/getSellersInPuppeteer'), () => ({
  default: (...args: unknown[]) => mockGetSellersInPuppeteer(...args),
}));

vi.mock(import('../createRivalPrices/createRivalPrices'), () => ({
  default: (...args: unknown[]) => mockCreateRivalPrices(...args),
}));

vi.mock(import('../calculatePriceWithFee/calculatePriceWithFee'), () => ({
  default: (...args: unknown[]) => mockCalculatePriceWithFee(...args),
}));

const updateTime = 1700000000000;

beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);

  mockGetSellersInPuppeteer.mockResolvedValue([
    { name: '다른 스토어', price: 43000, deliveryFee: 0, deliveryFeeType: '무료' },
  ]);
  mockCreateRivalPrices.mockReturnValue([43000, 44000]);
  mockCalculatePriceWithFee.mockReturnValue({
    deliveryFee: { deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 },
    salePrice: 39990,
  });
  mockRequestPriceUpdate.mockResolvedValue({ price: 39990, baseFee: 3000 });
});

afterEach(() => {
  vi.restoreAllMocks();
  mockGetSellersInPuppeteer.mockReset();
  mockCreateRivalPrices.mockReset();
  mockCalculatePriceWithFee.mockReset();
  mockRequestPriceUpdate.mockReset();
});

const page = { name: 'fake-page' } as unknown as Page;
const myStoreName = '내 스토어';

const targetProduct: TargetProduct = {
  name: '상품A',
  originProductNo: 111,
  store: { salePrice: 45000, stockQuantity: 10, deliveryFee: 3000 },
  sheet: {
    catalogURL: 'https://search.shopping.naver.com/catalog/111',
    virtualPrice: 44000,
    freeDeliveryPrice: 40000,
    productPrice: 30000,
    excludedSellerNames: ['제외 스토어'],
    delivery: { feeType: '유료', baseFee: 3000 },
  },
};

const run = (product = targetProduct): Promise<TargetProductUpdate> =>
  updateTargetProductPrice(page, product, myStoreName, mockRequestPriceUpdate);

it('상품의 카탈로그 URL과 상품명으로 판매처를 조회한다', async () => {
  await run();

  expect(mockGetSellersInPuppeteer).toHaveBeenCalledWith(
    page,
    targetProduct.sheet.catalogURL,
    targetProduct.name,
  );
});

it('판매처가 없으면 가격을 수정하지 않고 에러를 던진다', async () => {
  mockGetSellersInPuppeteer.mockResolvedValue([]);

  await expect(run()).rejects.toThrow(`${ERROR_MESSAGE.sellersEmpty} (name: 상품A)`);
  expect(mockRequestPriceUpdate).not.toHaveBeenCalled();
});

it('조회한 판매처와 시트 설정, 내 스토어 이름으로 경쟁 가격 목록을 만든다', async () => {
  const sellers = [{ name: '다른 스토어', price: 43000, deliveryFee: 0, deliveryFeeType: '무료' }];
  mockGetSellersInPuppeteer.mockResolvedValue(sellers);

  await run();

  expect(mockCreateRivalPrices).toHaveBeenCalledWith(sellers, targetProduct.sheet, myStoreName);
});

it('경쟁 가격 목록과 시트 설정으로 판매가와 배송비를 계산한다', async () => {
  await run();

  expect(mockCalculatePriceWithFee).toHaveBeenCalledWith([43000, 44000], targetProduct.sheet);
});

it('계산한 판매가와 배송비로 가격 수정을 요청한다', async () => {
  await run();

  expect(mockRequestPriceUpdate).toHaveBeenCalledWith({
    productNo: targetProduct.originProductNo,
    deliveryFee: { deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 },
    salePrice: 39990,
  });
});

it('가격 수정에 성공하면 요청 결과의 판매가와 기본 배송비로 complete 상태를 반환한다', async () => {
  mockRequestPriceUpdate.mockResolvedValue({ price: 38990, baseFee: 2500 });

  expect(await run()).toEqual({
    status: 'complete',
    price: 38990,
    baseFee: 2500,
    time: updateTime,
  });
});

it('가격 수정 요청이 실패하면 에러를 그대로 던진다', async () => {
  const error = new Error('가격 수정 실패');
  mockRequestPriceUpdate.mockRejectedValue(error);

  await expect(run()).rejects.toBe(error);
});

const unchangedProduct: TargetProduct = {
  ...targetProduct,
  store: { salePrice: 39990, stockQuantity: 10, deliveryFee: 3000 },
};

it('계산한 판매가와 배송비가 스토어의 현재 값과 같으면 가격 수정을 요청하지 않고 complete 상태를 반환한다', async () => {
  expect(await run(unchangedProduct)).toEqual({
    status: 'complete',
    price: 39990,
    baseFee: 3000,
    time: updateTime,
  });
  expect(mockRequestPriceUpdate).not.toHaveBeenCalled();
});

it('판매가가 같아도 배송비가 다르면 가격 수정을 요청한다', async () => {
  await run({ ...unchangedProduct, store: { ...unchangedProduct.store, deliveryFee: 2500 } });

  expect(mockRequestPriceUpdate).toHaveBeenCalled();
});

it('배송비가 같아도 판매가가 다르면 가격 수정을 요청한다', async () => {
  await run({ ...unchangedProduct, store: { ...unchangedProduct.store, salePrice: 45000 } });

  expect(mockRequestPriceUpdate).toHaveBeenCalled();
});

it('무료 배송이고 스토어 배송비가 0이며 판매가가 같으면 가격 수정을 요청하지 않는다', async () => {
  mockCalculatePriceWithFee.mockReturnValue({
    deliveryFee: { deliveryFeeType: 'FREE' },
    salePrice: 42990,
  });

  await run({ ...targetProduct, store: { salePrice: 42990, stockQuantity: 10, deliveryFee: 0 } });

  expect(mockRequestPriceUpdate).not.toHaveBeenCalled();
});
