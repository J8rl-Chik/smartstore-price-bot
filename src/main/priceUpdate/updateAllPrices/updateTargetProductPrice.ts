import type { Page } from 'puppeteer';
import getSellersInPuppeteer from '../getSellersInPuppeteer/getSellersInPuppeteer';
import createRivalPrices from '../createRivalPrices/createRivalPrices';
import calculatePriceWithFee from '../calculatePriceWithFee/calculatePriceWithFee';
import getBaseFee from '../common/functions/getBaseFee';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { RequestPriceUpdate } from '../createRequestPriceUpdate/createRequestPriceUpdate';
import type { TargetProduct, TargetProductUpdate } from '../../../common/types/product';

// 판매처 조회부터 가격 수정까지 상품 하나를 처리하고, 수정 결과를 complete 상태로 반환한다.
const updateTargetProductPrice = async (
  page: Page,
  targetProduct: TargetProduct,
  myStoreName: string,
  requestPriceUpdate: RequestPriceUpdate,
): Promise<TargetProductUpdate> => {
  const sellers = await getSellersInPuppeteer(
    page,
    targetProduct.sheet.catalogURL,
    targetProduct.name,
  );

  if (sellers.length === 0) {
    throw new Error(`${ERROR_MESSAGE.sellersEmpty} (name: ${targetProduct.name})`);
  }

  const prices = createRivalPrices(sellers, targetProduct.sheet, myStoreName);
  const { deliveryFee, salePrice } = calculatePriceWithFee(prices, targetProduct.sheet);
  const baseFee = getBaseFee(deliveryFee);

  /**
   * 커머스 API 요청 수를 줄이도록, 계산한 판매가와 배송비가 순회를 시작할 때 받아 온 스토어의 값과 같으면 수정 요청을 보내지 않는다.
   * 스토어 값에는 배송비 유형이 없어 금액만 비교한다.
   */
  if (targetProduct.store.salePrice === salePrice && targetProduct.store.deliveryFee === baseFee) {
    return { baseFee, status: 'complete', price: salePrice, time: Date.now() };
  }

  const updatedPrice = await requestPriceUpdate({
    deliveryFee,
    salePrice,
    productNo: targetProduct.originProductNo,
  });

  return { ...updatedPrice, status: 'complete', time: Date.now() };
};

export default updateTargetProductPrice;
