import type { SaleProduct } from '../../../domain/product/common/types';
import generateAccessToken from './generateAccessToken';
import checkSmartStoreAPISucceeded, {
  type SmartStoreAPIResult,
} from './checkSmartStoreAPISucceeded';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { CommerceAPICredentials } from '../../../domain/settings/_type';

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
    throw new Error(ERROR_MESSAGE.saleProductsFetchFailed, { cause: error });
  }
};

export default getSaleProducts;
