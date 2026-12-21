import type { Page } from 'puppeteer';

export interface RawSellerItem {
  name: string | null;
  price: string | null;
  discountPrice: string | null;
  delivery: string | null;
}

export const SELLER_ITEM_SELECTOR = '[class*="_seller_info_wrap"]';

const getRawSellerItems = (page: Page): Promise<RawSellerItem[]> =>
  page.evaluate(collectRawSellerItems, SELLER_ITEM_SELECTOR);

export const collectRawSellerItems = (selector: string): RawSellerItem[] =>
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

export default getRawSellerItems;
