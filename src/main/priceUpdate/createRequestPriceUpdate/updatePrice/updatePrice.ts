import generateAccessToken from '../../generateAccessToken';
import checkSmartStoreAPISucceeded, {
  type SmartStoreAPIResult,
} from '../../checkSmartStoreAPISucceeded';
import fetchProduct from './fetchProduct';
import createUpdateRequestBody from './createUpdateRequestBody';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';
import type { DeliveryFee } from '../../common/types/deliveryFee';
import type { CommerceAPICredentials } from '../../common/types/updateConfig';

export interface UpdatePriceParam {
  commerceAPICredentials: CommerceAPICredentials;
  originProductNo: number;
  deliveryFee: DeliveryFee;
  salePrice: number;
}

interface UpdatePriceResult extends SmartStoreAPIResult {
  originProduct: {
    salePrice: number;
    deliveryInfo: { deliveryFee: { baseFee: number } };
  };
}

const updatePrice = async ({
  commerceAPICredentials,
  originProductNo,
  deliveryFee,
  salePrice,
}: UpdatePriceParam): Promise<UpdatePriceResult> => {
  try {
    const productURL = `https://api.commerce.naver.com/external/v2/products/origin-products/${originProductNo}`;
    const accessToken = await generateAccessToken(commerceAPICredentials);
    const headers = {
      Authorization: accessToken,
      'Content-Type': 'application/json',
    };

    const product = await fetchProduct(productURL, headers);
    const response = await fetch(productURL, {
      headers,
      method: 'PUT',
      body: JSON.stringify(createUpdateRequestBody(product, { salePrice, deliveryFee })),
    });

    const result = (await response.json()) as UpdatePriceResult;

    checkSmartStoreAPISucceeded(result);

    return result;
  } catch (error) {
    throw new Error(ERROR_MESSAGE.priceUpdateFailed, { cause: error });
  }
};

export default updatePrice;
