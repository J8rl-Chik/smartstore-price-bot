import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Page } from 'puppeteer';
import scrapeSellers, {
  createReferer,
  goToCatalog,
  UnexpectedCatalogPageError,
} from './scrapeSellers';
import { SELLER_ITEM_SELECTOR, type RawSellerItem } from './getRawSellerItems';
import DELIVERY_FEE_TYPE from '../../../common/DELIVERY_FEE_TYPE';
import type { Seller } from '../common/types/seller';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

const mockIsCatalogBlocked = vi.fn();

vi.mock(import('./isCatalogBlocked'), () => ({
  default: (...args: unknown[]) => mockIsCatalogBlocked(...args),
}));

const mockParseSellerItem = vi.fn();

vi.mock(import('./parseSellerItem'), () => ({
  default: (...args: unknown[]) => mockParseSellerItem(...args),
}));

afterEach(() => {
  mockIsCatalogBlocked.mockReset();
  mockParseSellerItem.mockReset();
});

describe('createReferer', () => {
  it('제품명의 괄호는 별도로 인코딩해(%28, %29) referer에 반영한다', async () => {
    const productName = '이어폰(블랙)';

    expect(createReferer(productName)).toBe(
      'https://search.shopping.naver.com/search/all?query=%EC%9D%B4%EC%96%B4%ED%8F%B0%28%EB%B8%94%EB%9E%99%29&vertical=search',
    );
  });
});

describe('goToCatalog', () => {
  const catalogURL = 'https://example.com/catalog';

  const createMockPage = () => ({
    goto: vi.fn(),
  });

  it('catalogURL로 이동하면서 referer를 함께 넘긴다', async () => {
    const mockPage = createMockPage();
    const referer = 'https://search.shopping.naver.com/search/all?query=상품';

    await goToCatalog(mockPage as unknown as Page, catalogURL, referer);

    expect(mockPage.goto).toHaveBeenCalledTimes(1);
    expect(mockPage.goto).toHaveBeenCalledWith(catalogURL, { referer });
  });

  it('goto가 실패하면 에러를 그대로 전파한다', async () => {
    const mockPage = createMockPage();
    const gotoError = new Error('네트워크 오류');

    mockPage.goto.mockRejectedValue(gotoError);

    await expect(
      goToCatalog(mockPage as unknown as Page, catalogURL, 'https://referer.example'),
    ).rejects.toThrow(gotoError);
  });
});

describe('scrapeSellers', () => {
  const catalogURL = 'https://example.com/catalog';
  const productName = '제품';

  const createMockPage = (rawSellerItems: RawSellerItem[] = []) => ({
    goto: vi.fn(),
    waitForSelector: vi.fn(),
    evaluate: vi.fn().mockResolvedValue(rawSellerItems),
  });

  it('제품명으로 만든 referer와 함께 catalogURL로 이동한다', async () => {
    const mockPage = createMockPage();

    await scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    expect(mockPage.goto).toHaveBeenCalledWith(catalogURL, {
      referer: createReferer(productName),
    });
  });

  it('카탈로그로 이동한 뒤에 접속이 막혔는지 확인한다', async () => {
    const mockPage = createMockPage();

    await scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    expect(mockIsCatalogBlocked).toHaveBeenCalledTimes(1);
    expect(mockIsCatalogBlocked).toHaveBeenCalledWith(mockPage);

    // 이동 전에 확인하면 이전 페이지를 검사하게 되므로 순서가 중요하다.
    const [gotoOrder] = mockPage.goto.mock.invocationCallOrder;
    const [checkOrder] = mockIsCatalogBlocked.mock.invocationCallOrder;
    expect(gotoOrder).toBeLessThan(checkOrder as number);
  });

  it('접속이 막혔으면 판매처 텍스트를 수집하지 않는다', async () => {
    const mockPage = createMockPage();

    mockIsCatalogBlocked.mockResolvedValue(true);

    await expect(
      scrapeSellers(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toThrow(ERROR_MESSAGE.sellersScrapeFailed);
    expect(mockPage.waitForSelector).not.toHaveBeenCalled();
    expect(mockPage.evaluate).not.toHaveBeenCalled();
  });

  it('판매처 텍스트를 수집하기 전에 판매처 이름 요소가 렌더링될 때까지 기다린다', async () => {
    const mockPage = createMockPage();

    await scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    expect(mockPage.waitForSelector).toHaveBeenCalledTimes(1);
    expect(mockPage.waitForSelector).toHaveBeenCalledWith(
      `${SELLER_ITEM_SELECTOR} [class*="_mall_info"] > [class*="_name"]`,
      { timeout: 10000 },
    );

    // 껍데기만 그려진 상태에서 읽으면 모든 필드가 null이 되므로 순서가 중요하다.
    const [waitOrder] = mockPage.waitForSelector.mock.invocationCallOrder;
    const [evaluateOrder] = mockPage.evaluate.mock.invocationCallOrder;
    expect(waitOrder).toBeLessThan(evaluateOrder as number);
  });

  it('판매처 이름 요소를 기다리다 시간이 초과되면 원인을 보존한 채 에러를 던진다', async () => {
    const mockPage = createMockPage();
    const timeoutError = new Error('Waiting for selector failed');

    mockPage.waitForSelector.mockRejectedValue(timeoutError);

    await expect(
      scrapeSellers(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersScrapeFailed,
      cause: timeoutError,
    });
    expect(mockPage.evaluate).not.toHaveBeenCalled();
  });

  const createRawSellerItem = (name: string): RawSellerItem => ({
    name,
    price: '1,000',
    discountPrice: null,
    delivery: '무료배송',
  });

  const createSeller = (name: string): Seller => ({
    name,
    price: 1000,
    deliveryFee: 0,
    deliveryFeeType: DELIVERY_FEE_TYPE.free,
  });

  it('수집한 텍스트를 parseSellerItem으로 변환한 뒤 하나의 배열로 합친다', async () => {
    const rawSellerItem1 = createRawSellerItem('판매처1');
    const rawSellerItem2 = createRawSellerItem('판매처2');
    const mockPage = createMockPage([rawSellerItem1, rawSellerItem2]);
    const seller1 = createSeller('판매처1');
    const seller2 = createSeller('판매처2');
    const seller2Discounted = createSeller('판매처2');

    mockParseSellerItem
      .mockReturnValueOnce([seller1])
      .mockReturnValueOnce([seller2, seller2Discounted]);

    const result = await scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    expect(mockParseSellerItem.mock.calls[0]?.[0]).toBe(rawSellerItem1);
    expect(mockParseSellerItem.mock.calls[1]?.[0]).toBe(rawSellerItem2);
    expect(result).toEqual([seller1, seller2, seller2Discounted]);
  });

  it('판매처 항목이 없으면 parseSellerItem을 호출하지 않고 빈 배열을 반환한다', async () => {
    const mockPage = createMockPage([]);
    const result = await scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    expect(result).toEqual([]);
    expect(mockParseSellerItem).not.toHaveBeenCalled();
  });

  it('페이지 이동이 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const mockPage = createMockPage();
    const gotoError = new Error('네트워크 오류');
    mockPage.goto.mockRejectedValue(gotoError);

    await expect(
      scrapeSellers(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersScrapeFailed,
      cause: gotoError,
    });
  });

  it('parseSellerItem이 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const mockPage = createMockPage([createRawSellerItem('판매처1')]);
    const parseError = new Error('파싱 실패');

    mockParseSellerItem.mockImplementation(() => {
      throw parseError;
    });

    await expect(
      scrapeSellers(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersScrapeFailed,
      cause: parseError,
    });
  });

  // 호출하는 쪽은 findErrorInCause로 cause를 따라가 UnexpectedCatalogPageError를 구분한다.
  it('접속이 막혔으면 접속 제한 메시지의 UnexpectedCatalogPageError를 cause에 담아 던진다', async () => {
    const mockPage = createMockPage();

    mockIsCatalogBlocked.mockResolvedValue(true);

    const sellersPromise = scrapeSellers(mockPage as unknown as Page, catalogURL, productName);

    await expect(sellersPromise).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersScrapeFailed,
      cause: expect.any(UnexpectedCatalogPageError),
    });
    await expect(sellersPromise).rejects.toHaveProperty(
      'cause.message',
      ERROR_MESSAGE.catalogBlocked,
    );
  });

  it('접속이 막혔는지 확인하다 에러가 나면 원인을 보존한 채 감싸서 던진다', async () => {
    const mockPage = createMockPage();
    const evaluateError = new Error('Execution context was destroyed');

    mockIsCatalogBlocked.mockRejectedValue(evaluateError);

    await expect(
      scrapeSellers(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersScrapeFailed,
      cause: evaluateError,
    });
  });
});
