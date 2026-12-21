import parseToNumberFromKRW from '../../common/functions/parseToNumberFromKRW';
import type CellParser from './CellParser';
import parseFeeType from './parseFeeType';
import type { ProductRow } from '../../../../common/types/product';
import type { ColumnKey } from './types';
import DELIVERY_FEE_TYPE from '../../../../common/DELIVERY_FEE_TYPE';
import type { DeliveryFeeType } from '../../../../common/types/delivery';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

type PriceWithFeeCellGroup = Record<
  Extract<ColumnKey, 'feeType' | 'freeDeliveryPrice' | 'productPrice' | 'baseFee'>,
  string
>;

type Price = Partial<Pick<ProductRow, 'freeDeliveryPrice' | 'productPrice' | 'baseFee'>>;

interface PriceWithFeeParseResult {
  feeType: DeliveryFeeType | undefined;
  price: Price;
}

const parsePriceWithFee = (
  cellGroup: PriceWithFeeCellGroup,
  cellParser: typeof CellParser,
): PriceWithFeeParseResult => {
  const feeType = cellParser.parseCell('feeType', () => parseFeeType(cellGroup.feeType));

  // 배송 유형을 모르면 어느 가격 칸을 읽을지 정할 수 없어 가격을 비워 둔다.
  if (feeType === undefined) {
    return { feeType, price: {} };
  }

  return { feeType, price: parsePriceByFeeType(feeType, cellGroup, cellParser) };
};

const parsePriceByFeeType = (
  feeType: DeliveryFeeType,
  cellGroup: PriceWithFeeCellGroup,
  cellParser: typeof CellParser,
): Price => {
  switch (feeType) {
    case DELIVERY_FEE_TYPE.free: {
      const freeDeliveryPrice = cellParser.parseCell('freeDeliveryPrice', () =>
        parseToNumberFromKRW(cellGroup.freeDeliveryPrice),
      );

      return { freeDeliveryPrice, productPrice: freeDeliveryPrice, baseFee: 0 };
    }

    case DELIVERY_FEE_TYPE.paid:
    case DELIVERY_FEE_TYPE.unitQuantityPaid: {
      const productPrice = cellParser.parseCell('productPrice', () =>
        parseToNumberFromKRW(cellGroup.productPrice),
      );

      const baseFee = cellParser.parseCell('baseFee', () =>
        parseToNumberFromKRW(cellGroup.baseFee),
      );

      const freeDeliveryPrice =
        productPrice !== undefined && baseFee !== undefined ? productPrice + baseFee : undefined;

      return { freeDeliveryPrice, productPrice, baseFee };
    }

    // 새 배송 유형을 추가하고 위에서 처리하지 않으면 satisfies never에서 타입 에러가 난다.
    default:
      throw new Error(
        `${ERROR_MESSAGE.unknownDeliveryFeeType} (feeType: ${feeType satisfies never})`,
      );
  }
};

export default parsePriceWithFee;
