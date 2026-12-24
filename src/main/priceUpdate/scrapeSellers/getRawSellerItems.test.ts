// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import type { Page } from 'puppeteer';
import getRawSellerItems, {
  collectRawSellerItems,
  SELLER_ITEM_SELECTOR,
  SELLER_NAME_SELECTOR,
  SELLER_RENDER_TIMEOUT_MS,
  type RawSellerItem,
} from './getRawSellerItems';
import parseSellerItem from './parseSellerItem';
import sellerItemsHTML from './_sellerItemsHTML.fixture';

describe('getRawSellerItems', () => {
  const rawSellerItems: RawSellerItem[] = [
    { name: '판매처1', price: '1,000', discountPrice: null, delivery: '무료배송' },
    { name: '판매처2', price: '2,000', discountPrice: '1,800', delivery: '2,500원 포함' },
  ];

  const createMockPage = () => ({
    waitForSelector: vi.fn(),
    evaluate: vi.fn().mockResolvedValue(rawSellerItems),
  });

  it('판매처 셀렉터로 collectRawSellerItems를 브라우저에서 실행해 그 결과를 반환한다', async () => {
    const mockPage = createMockPage();
    const result = await getRawSellerItems(mockPage as unknown as Page);

    expect(mockPage.evaluate).toHaveBeenCalledTimes(1);
    expect(mockPage.evaluate).toHaveBeenCalledWith(
      collectRawSellerItems,
      SELLER_ITEM_SELECTOR,
      SELLER_NAME_SELECTOR,
    );
    expect(result).toEqual(rawSellerItems);
  });

  it('판매처 텍스트를 수집하기 전에 판매처 이름 요소가 렌더링될 때까지 기다린다', async () => {
    const mockPage = createMockPage();

    await getRawSellerItems(mockPage as unknown as Page);

    expect(mockPage.waitForSelector).toHaveBeenCalledTimes(1);
    expect(mockPage.waitForSelector).toHaveBeenCalledWith(
      `${SELLER_ITEM_SELECTOR} ${SELLER_NAME_SELECTOR}`,
      { timeout: SELLER_RENDER_TIMEOUT_MS },
    );

    // 껍데기만 그려진 상태에서 읽으면 모든 필드가 null이 되므로 순서가 중요하다.
    const [waitOrder] = mockPage.waitForSelector.mock.invocationCallOrder;
    const [evaluateOrder] = mockPage.evaluate.mock.invocationCallOrder;
    expect(waitOrder).toBeLessThan(evaluateOrder as number);
  });

  it('판매처 이름 요소를 기다리다 실패하면 텍스트를 수집하지 않고 에러를 그대로 전파한다', async () => {
    const mockPage = createMockPage();
    const timeoutError = new Error('Waiting for selector failed');

    mockPage.waitForSelector.mockRejectedValue(timeoutError);

    await expect(getRawSellerItems(mockPage as unknown as Page)).rejects.toThrow(timeoutError);
    expect(mockPage.evaluate).not.toHaveBeenCalled();
  });
});

describe('collectRawSellerItems', () => {
  it('판매처 항목마다 판매처명, 가격, 할인가, 배송비 텍스트를 꺼낸다', () => {
    document.body.innerHTML = `
      <div class="YRMdEq_seller_info_wrap">
        <div class="YRMdEq_mall_info"><span class="YRMdEq_name">쿠팡</span></div>
        <div class="YRMdEq_price_area YRMdEq_include_delivery_fee">
          <div class="YRMdEq_price"><strong class="YRMdEq_num">30,000</strong>원</div>
          <div class="AjGRra_coupon_discount AjGRra_include_delivery_fee YRMdEq_discount_price">
            최대할인가 <span class="AjGRra_discount_price"><b>27,000</b>원</span>
          </div>
          <div class="KSevkG_delivery_fee KSevkG_include_delivery_fee YRMdEq_delivery_fee"><span class="blind">배송비</span>2,500원 포함</div>
        </div>
      </div>
    `;

    expect(collectRawSellerItems(SELLER_ITEM_SELECTOR, SELLER_NAME_SELECTOR)).toEqual([
      { name: '쿠팡', price: '30,000', discountPrice: '27,000', delivery: '배송비2,500원 포함' },
    ]);
  });

  it('항목 안에 해당 요소가 없으면 그 텍스트는 null이다', () => {
    document.body.innerHTML = '<div class="YRMdEq_seller_info_wrap"></div>';

    expect(collectRawSellerItems(SELLER_ITEM_SELECTOR, SELLER_NAME_SELECTOR)).toEqual([
      { name: null, price: null, discountPrice: null, delivery: null },
    ]);
  });

  it('판매처 항목이 없으면 빈 배열을 반환한다', () => {
    document.body.innerHTML = '<div>판매처 없음</div>';

    expect(collectRawSellerItems(SELLER_ITEM_SELECTOR, SELLER_NAME_SELECTOR)).toEqual([]);
  });

  /**
   * 네이버 가격비교 페이지에서 실제로 캡처한 HTML(_sellerItemsHTML.fixture.ts)로 검증한다.
   * scrapeSellers가 실제로 하는 것과 같은 순서(collectRawSellerItems → parseSellerItem)로
   * 변환해서, 합성 데이터만으로는 놓칠 수 있는 실제 마크업과의 불일치를 잡아낸다.
   */
  describe('실제 캡처된 페이지 HTML이면', () => {
    const collectSellers = () => {
      document.body.innerHTML = sellerItemsHTML;

      return collectRawSellerItems(SELLER_ITEM_SELECTOR, SELLER_NAME_SELECTOR).flatMap(
        parseSellerItem,
      );
    };

    it('실제 페이지에 있는 10개 판매처를 모두 파싱한다', () => {
      expect(collectSellers()).toHaveLength(10);
    });

    it('각 판매처의 이름/가격/배송비를 정확히 파싱한다', () => {
      expect(collectSellers()).toEqual([
        { name: '무신사', price: 16000, deliveryFee: 0, deliveryFeeType: '무료' },
        { name: 'G마켓', price: 17700, deliveryFee: 2500, deliveryFeeType: '유료' },
        { name: '아레스유통', price: 18280, deliveryFee: 0, deliveryFeeType: '무료' },
        { name: '소마레', price: 18290, deliveryFee: 0, deliveryFeeType: '무료' },
        { name: '신세계V', price: 18300, deliveryFee: 2500, deliveryFeeType: '유료' },
        { name: '롯데ON', price: 18800, deliveryFee: 0, deliveryFeeType: '무료' },
        { name: '마몽드', price: 19400, deliveryFee: 2500, deliveryFeeType: '유료' },
        { name: '옥션', price: 19410, deliveryFee: 2500, deliveryFeeType: '유료' },
        { name: '29CM', price: 20000, deliveryFee: 0, deliveryFeeType: '무료' },
        { name: 'CJ온스타일', price: 15200, deliveryFee: 0, deliveryFeeType: '무료' },
      ]);
    });
  });
});
