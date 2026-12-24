import type { Page } from 'puppeteer';

export interface RawSellerItem {
  name: string | null;
  price: string | null;
  discountPrice: string | null;
  delivery: string | null;
}

export const SELLER_ITEM_SELECTOR = '[class*="_seller_info_wrap"]';
export const SELLER_NAME_SELECTOR = '[class*="_mall_info"] > [class*="_name"]';
export const SELLER_RENDER_TIMEOUT_MS = 10000;

const getRawSellerItems = async (page: Page): Promise<RawSellerItem[]> => {
  /**
   * 판매처 항목의 껍데기가 먼저 그려지고 내용은 나중에 채워져, 바로 읽으면 모든 필드가 null로 나온다.
   * 껍데기는 이미 있어 SELLER_ITEM_SELECTOR만 기다리면 바로 통과하므로, 안쪽 판매처 이름을 기다린다.
   */
  await page.waitForSelector(`${SELLER_ITEM_SELECTOR} ${SELLER_NAME_SELECTOR}`, {
    timeout: SELLER_RENDER_TIMEOUT_MS,
  });

  return page.evaluate(collectRawSellerItems, SELLER_ITEM_SELECTOR, SELLER_NAME_SELECTOR);
};

/**
 * page.evaluate가 이 함수를 문자열로 바꿔 브라우저에서 실행하므로 모듈 상수를 직접 쓸 수 없다.
 * 그래서 셀렉터를 인자로 받는다.
 */
export const collectRawSellerItems = (selector: string, nameSelector: string): RawSellerItem[] =>
  Array.from(document.querySelectorAll(selector), (sellerItem) => ({
    name: sellerItem.querySelector(nameSelector)?.textContent ?? null,
    price:
      sellerItem.querySelector('[class*="_price_area"] strong[class*="_num"]')?.textContent ?? null,
    discountPrice: sellerItem.querySelector('[class*="_discount_price"] b')?.textContent ?? null,
    delivery:
      sellerItem.querySelector(
        '[class*="_price_area"] > [class*="_delivery_fee"]:not([class*="_discount"])',
      )?.textContent ?? null,
  }));

export default getRawSellerItems;
