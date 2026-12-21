import calculatePrice from './calculatePrice';
import createPriceWithFee, { type PriceWithFee } from './createPriceWithFee';
import type { TargetProduct } from '../../../common/types/product';

const calculatePriceWithFee = (
  prices: number[],
  sheet: Pick<TargetProduct['sheet'], 'freeDeliveryPrice' | 'delivery'>,
): PriceWithFee =>
  createPriceWithFee(sheet.delivery, calculatePrice(prices, sheet.freeDeliveryPrice));

export default calculatePriceWithFee;
