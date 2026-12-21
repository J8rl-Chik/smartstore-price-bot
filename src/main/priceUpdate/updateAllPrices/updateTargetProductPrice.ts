import type { Page } from 'puppeteer';
import getSellersInPuppeteer from '../getSellersInPuppeteer/getSellersInPuppeteer';
import createRivalPrices from '../createRivalPrices/createRivalPrices';
import calculatePriceWithFee from '../calculatePriceWithFee/calculatePriceWithFee';
import getBaseFee from '../common/functions/getBaseFee';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { RequestPriceUpdate } from '../createRequestPriceUpdate/createRequestPriceUpdate';
import type { TargetProduct, TargetProductUpdate } from '../../../common/types/product';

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
