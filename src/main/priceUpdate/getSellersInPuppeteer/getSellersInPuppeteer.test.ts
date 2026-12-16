import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Page } from 'puppeteer';
import getSellersInPuppeteer, { createReferer, goToCatalog } from './getSellersInPuppeteer';
import { UnexpectedCatalogPageError } from './validateCatalogPage';
import type { SellerItemTexts } from './getSellerItemTexts/getSellerItemTexts';
import DELIVERY_FEE_TYPE from '../../../common/DELIVERY_FEE_TYPE';
import type { Seller } from '../common/types/seller';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

const mockValidateCatalogPage = vi.fn();

vi.mock('./validateCatalogPage', async () => {
  const originalModule = await vi.importActual('./validateCatalogPage');

  return {
    ...originalModule,
    default: (...args: unknown[]) => mockValidateCatalogPage(...args),
  };
});

const mockParseSellerItem = vi.fn();

vi.mock(import('./parseSellerItem'), () => ({
  default: (...args: unknown[]) => mockParseSellerItem(...args),
}));

afterEach(() => {
  mockValidateCatalogPage.mockReset();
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

describe('getSellersInPuppeteer', () => {
  const catalogURL = 'https://example.com/catalog';
  const productName = '제품';

  const createMockPage = (sellerItemTexts: SellerItemTexts[] = []) => ({
    goto: vi.fn(),
    evaluate: vi.fn().mockResolvedValue(sellerItemTexts),
  });

  it('제품명으로 만든 referer와 함께 catalogURL로 이동한다', async () => {
    const mockPage = createMockPage();

    await getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName);

    expect(mockPage.goto).toHaveBeenCalledWith(catalogURL, {
      referer: createReferer(productName),
    });
  });

  it('카탈로그로 이동한 뒤에 카탈로그 페이지인지 검증한다', async () => {
    const mockPage = createMockPage();

    await getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName);

    expect(mockValidateCatalogPage).toHaveBeenCalledTimes(1);
    expect(mockValidateCatalogPage).toHaveBeenCalledWith(mockPage);

    // 이동 전에 검증하면 이전 페이지를 검사하게 되므로 순서가 중요하다.
    const [gotoOrder] = mockPage.goto.mock.invocationCallOrder;
    const [validateOrder] = mockValidateCatalogPage.mock.invocationCallOrder;
    expect(gotoOrder).toBeLessThan(validateOrder as number);
  });

  it('카탈로그 페이지가 아니면 판매처 텍스트를 수집하지 않는다', async () => {
    const mockPage = createMockPage();

    mockValidateCatalogPage.mockRejectedValue(new UnexpectedCatalogPageError('접속 제한'));

    await expect(
      getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toThrow(ERROR_MESSAGE.sellersFetchFailed);
    expect(mockPage.evaluate).not.toHaveBeenCalled();
  });

  const createSellerItemTexts = (name: string): SellerItemTexts => ({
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
    const sellerItem1Texts = createSellerItemTexts('판매처1');
    const sellerItem2Texts = createSellerItemTexts('판매처2');
    const mockPage = createMockPage([sellerItem1Texts, sellerItem2Texts]);
    const seller1 = createSeller('판매처1');
    const seller2 = createSeller('판매처2');
    const seller2Discounted = createSeller('판매처2');

    mockParseSellerItem
      .mockReturnValueOnce([seller1])
      .mockReturnValueOnce([seller2, seller2Discounted]);

    const result = await getSellersInPuppeteer(
      mockPage as unknown as Page,
      catalogURL,
      productName,
    );

    expect(mockParseSellerItem.mock.calls[0]?.[0]).toBe(sellerItem1Texts);
    expect(mockParseSellerItem.mock.calls[1]?.[0]).toBe(sellerItem2Texts);
    expect(result).toEqual([seller1, seller2, seller2Discounted]);
  });

  it('판매처 항목이 없으면 parseSellerItem을 호출하지 않고 빈 배열을 반환한다', async () => {
    const mockPage = createMockPage([]);
    const result = await getSellersInPuppeteer(
      mockPage as unknown as Page,
      catalogURL,
      productName,
    );

    expect(result).toEqual([]);
    expect(mockParseSellerItem).not.toHaveBeenCalled();
  });

  it('페이지 이동이 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const mockPage = createMockPage();
    const gotoError = new Error('네트워크 오류');
    mockPage.goto.mockRejectedValue(gotoError);

    await expect(
      getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersFetchFailed,
      cause: gotoError,
    });
  });

  it('parseSellerItem이 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const mockPage = createMockPage([createSellerItemTexts('판매처1')]);
    const parseError = new Error('파싱 실패');

    mockParseSellerItem.mockImplementation(() => {
      throw parseError;
    });

    await expect(
      getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersFetchFailed,
      cause: parseError,
    });
  });

  // 호출하는 쪽은 findErrorInCause로 cause를 따라가 UnexpectedCatalogPageError를 구분한다.
  it('카탈로그 검증 에러(UnexpectedCatalogPageError)도 cause에 담아 감싸서 던진다', async () => {
    const mockPage = createMockPage();
    const catalogError = new UnexpectedCatalogPageError('접속 제한');

    mockValidateCatalogPage.mockRejectedValue(catalogError);

    await expect(
      getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersFetchFailed,
      cause: catalogError,
    });
  });

  it('카탈로그 검증 중 그 외 에러가 나면 원인을 보존한 채 감싸서 던진다', async () => {
    const mockPage = createMockPage();
    const evaluateError = new Error('Execution context was destroyed');

    mockValidateCatalogPage.mockRejectedValue(evaluateError);

    await expect(
      getSellersInPuppeteer(mockPage as unknown as Page, catalogURL, productName),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.sellersFetchFailed,
      cause: evaluateError,
    });
  });
});
