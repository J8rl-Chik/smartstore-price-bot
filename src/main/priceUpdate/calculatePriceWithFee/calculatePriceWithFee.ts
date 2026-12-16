import calculatePrice from './calculatePrice';
import buildPriceWithDeliveryFee, { type PriceWithDeliveryFee } from './buildPriceWithDeliveryFee';
import type { TargetProduct } from '../../../common/types/product';

const calculatePriceWithFee = (
  prices: number[],
  sheet: Pick<TargetProduct['sheet'], 'freeDeliveryPrice' | 'delivery'>,
): PriceWithDeliveryFee =>
  buildPriceWithDeliveryFee(sheet.delivery, calculatePrice(prices, sheet.freeDeliveryPrice));

export default calculatePriceWithFee;
