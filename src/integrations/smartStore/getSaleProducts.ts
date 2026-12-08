import type { SaleProduct } from '../../domain/product/common/types.js';
import generateAccessToken from './generateAccessToken.js';
import checkSmartStoreAPISucceeded, {
  type SmartStoreAPIResult,
} from './checkSmartStoreAPISucceeded.js';
import ERROR_MESSAGE from '../../domain/error/ERROR_MESSAGE.js';
import type { CommerceAPICredentials } from '../../domain/settings/_type.js';

interface SaleProductsResult extends SmartStoreAPIResult {
  contents: SaleProduct[];
}

const getSaleProducts = async (
  commerceAPICredentials: CommerceAPICredentials,
): Promise<SaleProduct[]> => {
  try {
    const accessToken = await generateAccessToken(commerceAPICredentials);
    const response = await fetch('https://api.commerce.naver.com/external/v1/products/search', {
      method: 'POST',
      headers: {
        Authorization: accessToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        productStatusTypes: ['SALE'],
        size: 500,
      }),
    });

    const result = (await response.json()) as SaleProductsResult;

    checkSmartStoreAPISucceeded(result);

    return result.contents;
  } catch (error) {
    throw new Error(ERROR_MESSAGE.SALE_PRODUCTS_FETCH_FAILED, { cause: error });
  }
};

export default getSaleProducts;
