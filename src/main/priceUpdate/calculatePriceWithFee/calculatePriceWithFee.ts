import calculatePrice from './calculatePrice';
import buildPriceWithDeliveryFee from './buildPriceWithDeliveryFee';
import type { TargetProduct } from '../../../common/types/product';
import type { PriceWithDeliveryFee } from '../common/types/deliveryFee';

// 경쟁 가격으로 목표 가격을 정하고, 배송비 설정에 맞춰 판매가와 배송비로 나눈다.
const calculatePriceWithFee = (
  prices: number[],
  sheet: Pick<TargetProduct['sheet'], 'freeDeliveryPrice' | 'delivery'>,
): PriceWithDeliveryFee =>
  buildPriceWithDeliveryFee(sheet.delivery, calculatePrice(prices, sheet.freeDeliveryPrice));

export default calculatePriceWithFee;
