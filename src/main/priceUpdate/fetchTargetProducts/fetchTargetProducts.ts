import getSaleProducts from './getSaleProducts/getSaleProducts';
import getProductRows from './getProductRows/getProductRows';
import { excludeNewlyRegisteredProducts, getProductName } from './getSaleProducts/saleProduct';
import { parseProductRow } from './parseProductRow/parseProductRow';
import createTargetProducts from './createTargetProducts';
import findDuplicateProductNames from './findDuplicateProductNames';
import shuffleArray from './shuffleArray';
import type { InvalidProductRow, TargetProduct } from '../../../common/types/product';
import type { CommerceAPICredentials, GoogleSheetConfig } from '../common/types/updateConfig';

// 네이버 판매 상품과 구글 시트 행을 합쳐 가격 수정 대상 목록, 중복된 상품명, 변환에 실패한 시트 행을 만든다.
const fetchTargetProducts = async (
  commerceAPICredentials: CommerceAPICredentials,
  googleSheetConfig: GoogleSheetConfig,
): Promise<{
  targetProducts: TargetProduct[];
  duplicateProductNames: string[];
  invalidProductRows: InvalidProductRow[];
}> => {
  const [saleProducts, rawProductRows] = await Promise.all([
    getSaleProducts(commerceAPICredentials),
    getProductRows(googleSheetConfig),
  ]);

  const shuffledSaleProducts = shuffleArray(excludeNewlyRegisteredProducts(saleProducts));
  const productRowResults = rawProductRows.map(parseProductRow);

  // 변환에 성공한 행은 가격 수정에 쓰고, 실패한 행은 어떤 행을 왜 고쳐야 하는지 renderer에 보여주도록 모은다.
  const validProductRows = productRowResults
    .filter((result) => result.status === 'ok')
    .map(({ productRow }) => productRow);

  // 판매 중이 아닌 상품의 행은 고쳐도 가격 수정 대상이 되지 않으므로, 판매 상품에 이름이 있는 실패 행만 보낸다.
  const saleProductNames = new Set(shuffledSaleProducts.map(getProductName));
  const invalidProductRows = productRowResults
    .filter((result) => result.status === 'error')
    .filter(({ productRow }) => saleProductNames.has(productRow.name))
    .map(({ productRow, errorMessages }) => ({ errorMessages, name: productRow.name }));

  const duplicateProductNames = findDuplicateProductNames(validProductRows);
  const targetProducts = createTargetProducts(shuffledSaleProducts, validProductRows);

  return { targetProducts, duplicateProductNames, invalidProductRows };
};

export default fetchTargetProducts;
