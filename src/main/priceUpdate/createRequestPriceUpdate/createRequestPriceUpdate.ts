import updatePrice, { type UpdatePriceParam } from './updatePrice/updatePrice';
import getBaseFee from '../common/functions/getBaseFee';
import type { CommerceAPICredentials } from '../common/types/updateConfig';

export type RequestPriceUpdate = (
  param: Omit<UpdatePriceParam, 'commerceAPICredentials'>,
) => Promise<{ salePrice: number; baseFee: number }>;

interface RequestPriceUpdateOptions {
  commerceAPICredentials: CommerceAPICredentials;
  isDryRun: boolean;
}

const createRequestPriceUpdate = ({
  commerceAPICredentials,
  isDryRun,
}: RequestPriceUpdateOptions): RequestPriceUpdate =>
  isDryRun ? requestDryRunPriceUpdate : createRequestStorePriceUpdate(commerceAPICredentials);

const requestDryRunPriceUpdate: RequestPriceUpdate = ({
  originProductNo,
  deliveryFee,
  salePrice,
}) => {
  console.log(
    `[테스트 모드] ${originProductNo}번 상품의 가격 수정을 건너뜁니다. (판매가 ${salePrice})`,
  );

  return Promise.resolve({ salePrice, baseFee: getBaseFee(deliveryFee) });
};

const createRequestStorePriceUpdate =
  (commerceAPICredentials: CommerceAPICredentials): RequestPriceUpdate =>
  async (param) => {
    const { originProduct } = await updatePrice({ commerceAPICredentials, ...param });

    return {
      salePrice: originProduct.salePrice,
      baseFee: originProduct.deliveryInfo.deliveryFee.baseFee,
    };
  };

export default createRequestPriceUpdate;
