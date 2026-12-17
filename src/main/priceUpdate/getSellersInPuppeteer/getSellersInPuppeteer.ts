import type { Page } from 'puppeteer';

import getSellerItemTexts from './getSellerItemTexts';
import parseSellerItem from './parseSellerItem';
import isCatalogBlocked from './isCatalogBlocked';
import type { Seller } from '../common/types/seller';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

type Referer = `https://search.shopping.naver.com/search/all?query=${string}&vertical=search`;

export class UnexpectedCatalogPageError extends Error {}

const getSellersInPuppeteer = async (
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

    const sellerItemTexts = await getSellerItemTexts(page);

    // 할인가가 있는 판매처는 정가·할인가 2개의 Seller가 되므로, flatMap으로 한 배열에 펼친다.
    return sellerItemTexts.flatMap(parseSellerItem);
  } catch (error) {
    /**
     * 카탈로그 접속 제한(UnexpectedCatalogPageError)도 같이 감싼다.
     * 호출하는 쪽은 findErrorInCause로 cause를 따라가 이 에러를 구분한다.
     */
    throw new Error(ERROR_MESSAGE.sellersFetchFailed, { cause: error });
  }
};

export const createReferer = (productName: string): Referer => {
  // 제품명에 괄호가 포함된 경우 요청 에러가 나서 별도로 인코딩한다.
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

export default getSellersInPuppeteer;
