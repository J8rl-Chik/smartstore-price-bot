import type { Page } from 'puppeteer';

export interface SellerItemTexts {
  name: string | null;
  price: string | null;
  discountPrice: string | null;
  delivery: string | null;
}

export const SELLER_ITEM_SELECTOR = '[class*="_seller_info_wrap"]';

const getSellerItemTexts = (page: Page): Promise<SellerItemTexts[]> =>
  page.evaluate(collectSellerItemTexts, SELLER_ITEM_SELECTOR);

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
