import calculatePrice from './calculatePrice';
import buildPriceWithDeliveryFee from './buildPriceWithDeliveryFee';
import type { TargetProduct } from '../../../common/types/product';
import type { PriceWithDeliveryFee } from '../common/types/deliveryFee';

const calculatePriceWithFee = (
  prices: number[],
  sheet: Pick<TargetProduct['sheet'], 'freeDeliveryPrice' | 'delivery'>,
): PriceWithDeliveryFee =>
  buildPriceWithDeliveryFee(sheet.delivery, calculatePrice(prices, sheet.freeDeliveryPrice));

export default calculatePriceWithFee;
