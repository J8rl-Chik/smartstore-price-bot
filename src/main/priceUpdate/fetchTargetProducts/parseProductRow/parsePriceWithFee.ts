import parseToNumberFromKRW from '../../common/functions/parseToNumberFromKRW';
import parseCell, { collectErrorMessages } from './parseCell';
import parseFeeType from './parseFeeType';
import type { ProductRow } from '../../../../common/types/product';
import type { ColumnKey } from './types';
import DELIVERY_FEE_TYPE from '../../../../common/DELIVERY_FEE_TYPE';
import type { DeliveryFeeType } from '../../../../common/types/delivery';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

// 시트에서 읽은 배송 유형과 가격 칸의 값
type PriceWithFeeCells = Record<
  Extract<ColumnKey, 'feeType' | 'freeDeliveryPrice' | 'productPrice' | 'baseFee'>,
  string
>;

type Price = Partial<Pick<ProductRow, 'freeDeliveryPrice' | 'productPrice' | 'baseFee'>>;

interface PriceParseResult {
  price: Price;
  errorMessages: string[];
}

interface PriceWithFeeParseResult extends PriceParseResult {
  feeType: DeliveryFeeType | undefined;
}

// 배송 유형 칸을 읽고, 그 유형에 맞는 가격 칸을 읽는다.
const parsePriceWithFee = (cells: PriceWithFeeCells): PriceWithFeeParseResult => {
  const feeTypeCell = parseCell('feeType', () => parseFeeType(cells.feeType));

  // 배송 유형을 모르면 어느 가격 칸을 읽을지 정할 수 없어 가격을 비워 둔다.
  if (feeTypeCell.value === undefined) {
    return { feeType: undefined, price: {}, errorMessages: collectErrorMessages(feeTypeCell) };
  }

  const { price, errorMessages } = parsePriceByFeeType(feeTypeCell.value, cells);

  return { feeType: feeTypeCell.value, price, errorMessages };
};

/**
 * 배송 유형에 필요한 가격 칸만 읽고, 나머지 가격은 계산한다.
 * 무료는 무료배송가 칸만 읽고 상품가를 같은 값으로, 배송비를 0으로 둔다.
 * 유료·수량별은 상품가와 배송비 칸만 읽고 무료배송가를 둘을 더한 값으로 둔다.
 */
const parsePriceByFeeType = (
  feeType: DeliveryFeeType,
  cells: PriceWithFeeCells,
): PriceParseResult => {
  switch (feeType) {
    case DELIVERY_FEE_TYPE.free: {
      const freeDeliveryPriceCell = parseCell('freeDeliveryPrice', () =>
        parseToNumberFromKRW(cells.freeDeliveryPrice),
      );

      const freeDeliveryPrice = freeDeliveryPriceCell.value;

      return {
        price: { freeDeliveryPrice, productPrice: freeDeliveryPrice, baseFee: 0 },
        errorMessages: collectErrorMessages(freeDeliveryPriceCell),
      };
    }

    case DELIVERY_FEE_TYPE.paid:
    case DELIVERY_FEE_TYPE.unitQuantityPaid: {
      const productPriceCell = parseCell('productPrice', () =>
        parseToNumberFromKRW(cells.productPrice),
      );

      const baseFeeCell = parseCell('baseFee', () => parseToNumberFromKRW(cells.baseFee));

      const productPrice = productPriceCell.value;
      const baseFee = baseFeeCell.value;
      const freeDeliveryPrice =
        productPrice !== undefined && baseFee !== undefined ? productPrice + baseFee : undefined;

      return {
        price: { freeDeliveryPrice, productPrice, baseFee },
        errorMessages: collectErrorMessages(productPriceCell, baseFeeCell),
      };
    }

    // 새 배송 유형을 추가하고 위에서 처리하지 않으면 satisfies never에서 타입 에러가 난다.
    default:
      throw new Error(
        `${ERROR_MESSAGE.unknownDeliveryFeeType} (feeType: ${feeType satisfies never})`,
      );
  }
};

export default parsePriceWithFee;
