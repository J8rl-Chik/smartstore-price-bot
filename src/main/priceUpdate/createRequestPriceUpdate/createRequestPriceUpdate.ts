import updatePrice, { type UpdatePriceParam } from './updatePrice/updatePrice';
import getBaseFee from '../common/functions/getBaseFee';
import type { CommerceAPICredentials } from '../common/types/updateConfig';

// 상품 하나의 가격 수정을 요청하고, 수정된 판매가와 기본 배송비를 반환한다.
export type RequestPriceUpdate = (
  param: Omit<UpdatePriceParam, 'commerceAPICredentials'>,
) => Promise<{ price: number; baseFee: number }>;

interface RequestPriceUpdateOptions {
  commerceAPICredentials: CommerceAPICredentials;
  isDryRun: boolean;
}

// 테스트 모드인지에 따라 상품의 가격 수정을 처리할 함수를 정한다.
const createRequestPriceUpdate = ({
  commerceAPICredentials,
  isDryRun,
}: RequestPriceUpdateOptions): RequestPriceUpdate =>
  isDryRun ? requestDryRunPriceUpdate : createRequestStorePriceUpdate(commerceAPICredentials);

// 테스트 모드에서 실제 상품을 건드리지 않고 돌려볼 수 있도록, 요청하지 않고 계산한 값을 수정 결과처럼 반환한다.
const requestDryRunPriceUpdate: RequestPriceUpdate = ({ productNo, deliveryFee, salePrice }) => {
  console.log(`[테스트 모드] ${productNo}번 상품의 가격 수정을 건너뜁니다. (판매가 ${salePrice})`);

  return Promise.resolve({ price: salePrice, baseFee: getBaseFee(deliveryFee) });
};

// 인증 정보를 미리 받아 두고, 스토어에 실제로 수정을 요청하는 함수를 만든다.
const createRequestStorePriceUpdate =
  (commerceAPICredentials: CommerceAPICredentials): RequestPriceUpdate =>
  async (param) => {
    const { originProduct } = await updatePrice({ commerceAPICredentials, ...param });

    return {
      price: originProduct.salePrice,
      baseFee: originProduct.deliveryInfo.deliveryFee.baseFee,
    };
  };

export default createRequestPriceUpdate;
