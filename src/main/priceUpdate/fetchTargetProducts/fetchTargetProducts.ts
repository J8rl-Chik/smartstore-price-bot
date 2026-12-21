import fetchSaleProducts from './fetchSaleProducts/fetchSaleProducts';
import fetchProductRows from './fetchProductRows/fetchProductRows';
import { excludeNewlyRegisteredProducts, getProductName } from './saleProduct';
import parseProductRow from './parseProductRow/parseProductRow';
import createTargetProducts from './createTargetProducts';
import findDuplicateProductNames from './findDuplicateProductNames';
import shuffleArray from './shuffleArray';
import type { InvalidProductRow, TargetProduct } from '../../../common/types/product';
import type { CommerceAPICredentials, GoogleSheetConfig } from '../common/types/updateConfig';

const fetchTargetProducts = async (
  commerceAPICredentials: CommerceAPICredentials,
  googleSheetConfig: GoogleSheetConfig,
): Promise<{
  targetProducts: TargetProduct[];
  duplicateProductNames: string[];
  invalidProductRows: InvalidProductRow[];
}> => {
  const [saleProducts, rawProductRows] = await Promise.all([
    fetchSaleProducts(commerceAPICredentials),
    fetchProductRows(googleSheetConfig),
  ]);

  const shuffledSaleProducts = shuffleArray(excludeNewlyRegisteredProducts(saleProducts));
  const productRowResults = rawProductRows.map(parseProductRow);

  const validProductRows = productRowResults
    .filter((result) => result.status === 'ok')
    .map(({ productRow }) => productRow);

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
