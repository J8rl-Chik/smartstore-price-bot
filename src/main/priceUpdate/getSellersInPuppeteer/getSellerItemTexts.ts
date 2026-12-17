import type { Page } from 'puppeteer';

/**
 * 네이버가 클래스명의 해시 위치를 바꾼 적이 있어서(product_seller_info_wrap__4Prtd → YRMdEq_seller_info_wrap),
 * 해시를 빼고 이름 부분만 포함 여부로 매칭한다.
 */
export const SELLER_ITEM_SELECTOR = '[class*="_seller_info_wrap"]';

/**
 * 판매처 한 항목에서 꺼낸 텍스트. 요소가 없으면 null이다.
 * 브라우저에서 Node로 넘어오는 값이라 직렬화할 수 있는 문자열과 null만 담는다.
 */
export interface SellerItemTexts {
  name: string | null;
  price: string | null;
  discountPrice: string | null;
  delivery: string | null;
}

// 요소 객체는 Node로 가져올 수 없어, 브라우저 안에서 필요한 텍스트만 꺼내 온다.
const getSellerItemTexts = (page: Page): Promise<SellerItemTexts[]> =>
  page.evaluate(collectSellerItemTexts, SELLER_ITEM_SELECTOR);

/**
 * 네이버 가격비교 페이지에서 판매처 항목마다 필요한 텍스트를 꺼낸다.
 * page.evaluate로 브라우저 안에서 실행되고 함수 본문만 직렬화돼 전달되므로, 바깥 변수나 import를 쓰지 않는다.
 * 클래스명의 해시 위치가 바뀔 수 있어서 SELLER_ITEM_SELECTOR처럼 이름 부분만 포함 여부로 매칭한다.
 * 할인가 요소에도 "_include_delivery_fee" 클래스가 붙어 있어서, 배송비는 "_discount"가 들어간 요소를 뺀다.
 */
export const collectSellerItemTexts = (selector: string): SellerItemTexts[] =>
  Array.from(document.querySelectorAll(selector), (sellerItem) => ({
    name: sellerItem.querySelector('[class*="_mall_info"] > [class*="_name"]')?.textContent ?? null,
    price:
      sellerItem.querySelector('[class*="_price_area"] strong[class*="_num"]')?.textContent ?? null,
    discountPrice: sellerItem.querySelector('[class*="_discount_price"] b')?.textContent ?? null,
    delivery:
      sellerItem.querySelector(
        '[class*="_price_area"] > [class*="_delivery_fee"]:not([class*="_discount"])',
      )?.textContent ?? null,
  }));

export default getSellerItemTexts;
