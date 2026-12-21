import { afterEach, expect, it, vi } from 'vitest';
import fetchProduct from './fetchProduct';

const mockFetch = vi.fn();

vi.stubGlobal('fetch', mockFetch);

afterEach(() => {
  mockFetch.mockReset();
});

const productURL = 'https://api.commerce.naver.com/external/v2/products/origin-products/123';
const headers = { Authorization: 'token-abc', 'Content-Type': 'application/json' };

it('전달받은 URL과 헤더로 GET 요청을 보내고 응답 상품을 그대로 반환한다', async () => {
  const product = {
    originProduct: { name: '기존 상품' },
    smartstoreChannelProduct: { channelProductNo: 1 },
    windowChannelProduct: null,
  };

  mockFetch.mockResolvedValue({ json: () => Promise.resolve(product) });

  await expect(fetchProduct(productURL, headers)).resolves.toEqual(product);
  expect(mockFetch).toHaveBeenCalledWith(productURL, { headers, method: 'GET' });
});

it('요청이 실패하면 에러를 그대로 던진다', async () => {
  const error = new Error('조회 실패');
  mockFetch.mockRejectedValue(error);

  await expect(fetchProduct(productURL, headers)).rejects.toBe(error);
});
