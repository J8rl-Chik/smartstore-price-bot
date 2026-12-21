import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

const parseCatalogURL = (catalogURL: string): string => {
  if (!URL.canParse(catalogURL)) {
    throw new Error(`${ERROR_MESSAGE.catalogURLInvalid} (catalogURL: ${catalogURL})`);
  }

  /**
   * 카탈로그 번호 경로만 받는다. 뒤에 붙는 ?query= 같은 검색어는 pathname에 들어가지 않아 그대로 허용된다.
   * 예: '/catalog/60675915720' ○, '/catalog/60675915720/' ○, '/catalog/abc' ✕, '/search/all' ✕
   */
  const catalogPathPattern = /^\/catalog\/\d+\/?$/;
  const catalogHost = 'search.shopping.naver.com';
  const { protocol, hostname, pathname } = new URL(catalogURL);

  if (protocol !== 'https:' || hostname !== catalogHost || !catalogPathPattern.test(pathname)) {
    throw new Error(`${ERROR_MESSAGE.catalogURLInvalid} (catalogURL: ${catalogURL})`);
  }

  return catalogURL;
};

export default parseCatalogURL;
