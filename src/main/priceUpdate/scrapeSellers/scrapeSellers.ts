import type { Page } from 'puppeteer';

import getRawSellerItems, { SELLER_ITEM_SELECTOR } from './getRawSellerItems';
import parseSellerItem from './parseSellerItem';
import isCatalogBlocked from './isCatalogBlocked';
import type { Seller } from '../common/types/seller';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

type Referer = `https://search.shopping.naver.com/search/all?query=${string}&vertical=search`;

export class UnexpectedCatalogPageError extends Error {}

const scrapeSellers = async (
  page: Page,
  catalogURL: string,
  productName: string,
): Promise<Seller[]> => {
  try {
    const referer = createReferer(productName);

    await goToCatalog(page, catalogURL, referer);

    if (await isCatalogBlocked(page)) {
      throw new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked);
    }

    /**
     * 판매처 항목의 껍데기가 먼저 그려지고 내용은 나중에 채워져, 바로 읽으면 모든 필드가 null로 나온다.
     * 껍데기는 이미 있어 SELLER_ITEM_SELECTOR만 기다리면 바로 통과하므로, 안쪽 판매처 이름이 채워질 때까지 기다린다.
     */
    await page.waitForSelector(`${SELLER_ITEM_SELECTOR} [class*="_mall_info"] > [class*="_name"]`, {
      timeout: 10000,
    });

    const rawSellerItems = await getRawSellerItems(page);

    // 할인가가 있는 판매처는 정가·할인가 2개의 Seller가 되므로, flatMap으로 한 배열에 펼친다.
    return rawSellerItems.flatMap(parseSellerItem);
  } catch (error) {
    throw new Error(ERROR_MESSAGE.sellersScrapeFailed, { cause: error });
  }
};

export const createReferer = (productName: string): Referer => {
  // 제품명에 괄호가 포함된 경우 요청 에러가 나서 별도로 변환한다.
  const encodedName = encodeURIComponent(productName).replaceAll('(', '%28').replaceAll(')', '%29');
  const referer = `https://search.shopping.naver.com/search/all?query=${encodedName}&vertical=search`;

  return referer as Referer;
};

export const goToCatalog = async (
  page: Page,
  catalogURL: string,
  referer: string,
): Promise<void> => {
  await page.goto(catalogURL, { referer });
};

export default scrapeSellers;
