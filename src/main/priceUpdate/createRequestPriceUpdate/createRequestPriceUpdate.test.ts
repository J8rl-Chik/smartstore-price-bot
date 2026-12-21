import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import createRequestPriceUpdate from './createRequestPriceUpdate';

const mockUpdatePrice = vi.fn();

vi.mock(import('./updatePrice/updatePrice'), () => ({
  default: (...args: unknown[]) => mockUpdatePrice(...args),
}));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  mockUpdatePrice.mockResolvedValue({
    originProduct: { salePrice: 38990, deliveryInfo: { deliveryFee: { baseFee: 2500 } } },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  mockUpdatePrice.mockReset();
});

const commerceAPICredentials = { clientId: 'test-client-id', clientSecret: 'test-client-secret' };

const param = {
  originProductNo: 111,
  deliveryFee: { deliveryFeeType: 'PAID', deliveryFeePayType: 'PREPAID', baseFee: 3000 },
  salePrice: 39990,
} as const;

describe('테스트 모드가 아니면', () => {
  const requestPriceUpdate = createRequestPriceUpdate({ commerceAPICredentials, isDryRun: false });

  it('미리 받은 인증 정보를 더해 가격 수정을 요청한다', async () => {
    await requestPriceUpdate(param);

    expect(mockUpdatePrice).toHaveBeenCalledWith({ commerceAPICredentials, ...param });
  });

  it('응답 originProduct의 판매가와 기본 배송비를 반환한다', async () => {
    expect(await requestPriceUpdate(param)).toEqual({ salePrice: 38990, baseFee: 2500 });
  });

  it('가격 수정 요청이 실패하면 에러를 그대로 던진다', async () => {
    const error = new Error('가격 수정 실패');
    mockUpdatePrice.mockRejectedValue(error);

    await expect(requestPriceUpdate(param)).rejects.toBe(error);
  });
});

describe('테스트 모드이면', () => {
  const requestPriceUpdate = createRequestPriceUpdate({ commerceAPICredentials, isDryRun: true });

  it('가격 수정을 요청하지 않고 계산한 판매가와 기본 배송비를 수정 결과처럼 반환한다', async () => {
    expect(await requestPriceUpdate(param)).toEqual({ salePrice: 39990, baseFee: 3000 });
    expect(mockUpdatePrice).not.toHaveBeenCalled();
  });

  it('무료 배송이면 기본 배송비를 0으로 반환한다', async () => {
    const result = await requestPriceUpdate({
      originProductNo: 111,
      deliveryFee: { deliveryFeeType: 'FREE' },
      salePrice: 42990,
    });

    expect(result).toEqual({ salePrice: 42990, baseFee: 0 });
  });

  it('가격 수정을 건너뛴 상품 번호와 판매가를 로그로 남긴다', async () => {
    await requestPriceUpdate(param);

    expect(console.log).toHaveBeenCalledWith(
      '[테스트 모드] 111번 상품의 가격 수정을 건너뜁니다. (판매가 39990)',
    );
  });
});
