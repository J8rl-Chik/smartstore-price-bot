import type { Page } from 'puppeteer';

import parseSellerItem, { collectSellerItemTexts, type SellerItemTexts } from './parseSellerItem';
import type { Seller } from '../../domain/seller/_type';
import validateCatalogPage from './validateCatalogPage';
import ERROR_MESSAGE from '../../domain/error/ERROR_MESSAGE';

/**
 * 네이버가 클래스명의 해시 위치를 바꾼 적이 있어서(product_seller_info_wrap__4Prtd → YRMdEq_seller_info_wrap),
 * 해시를 빼고 이름 부분만 포함 여부로 매칭한다.
 */
export const SELLER_ITEM_SELECTOR = '[class*="_seller_info_wrap"]';

export const goToCatalog = async (
  page: Page,
  catalogURL: string,
  referer: string,
): Promise<void> => {
  await page.goto(catalogURL, { referer });
};

type Referer = `https://search.shopping.naver.com/search/all?query=${string}&vertical=search`;

export const createReferer = (productName: string): Referer => {
  // 제품명에 괄호가 포함된 경우 요청 에러가 나서 별도로 인코딩한다.
  const encodedName = encodeURIComponent(productName).replaceAll('(', '%28').replaceAll(')', '%29');
  const referer = `https://search.shopping.naver.com/search/all?query=${encodedName}&vertical=search`;

  return referer as Referer;
};

export const getSellerItemTexts = async (
  page: Page,
  catalogURL: string,
  referer: Referer,
): Promise<SellerItemTexts[]> => {
  await goToCatalog(page, catalogURL, referer);
  await validateCatalogPage(page);

  // 요소 객체는 Node로 가져올 수 없어, 브라우저 안에서 필요한 텍스트만 꺼내 온다.
  return page.evaluate(collectSellerItemTexts, SELLER_ITEM_SELECTOR);
};

const getSellersInPuppeteer = async (
  page: Page,
  catalogURL: string,
  productName: string,
): Promise<Seller[]> => {
  try {
    const referer = createReferer(productName);
    const sellerItemTexts = await getSellerItemTexts(page, catalogURL, referer);

    return sellerItemTexts.flatMap(parseSellerItem);
  } catch (error) {
    /**
     * 카탈로그 접속 제한(UnexpectedCatalogPageError)도 같이 감싼다.
     * 호출하는 쪽은 findErrorInCause로 cause를 따라가 이 에러를 구분한다.
     */
    throw new Error(ERROR_MESSAGE.sellersFetchFailed, { cause: error });
  }
};

export default getSellersInPuppeteer;
