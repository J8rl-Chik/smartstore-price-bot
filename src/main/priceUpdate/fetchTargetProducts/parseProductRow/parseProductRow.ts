import parseToNumberFromKRW from '../../common/functions/parseToNumberFromKRW';
import validateFeeType from './validateFeeType';
import validateCatalogURL from './validateCatalogURL';
import COLUMN from '../getProductRows/COLUMN';
import type { ProductRow } from '../../../../common/types/product';
import type { RowValues } from '../getProductRows/types';
import type { ColumnKey, ProductRowParseResult } from './types';
import DELIVERY_FEE_TYPE from '../../../../common/DELIVERY_FEE_TYPE';
import type { DeliveryFeeType } from '../../../../common/types/delivery';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

type Price = Partial<Pick<ProductRow, 'freeDeliveryPrice' | 'productPrice' | 'baseFee'>>;

type CellResult<T> = { value: T; errorMessage: null } | { value: undefined; errorMessage: string };

interface PriceParseResult {
  price: Price;
  errorMessages: string[];
}

// 칸 하나를 변환하고, 실패하면 값 대신 칸 이름을 붙인 에러 메시지를 반환한다.
export const parseCell = <T>(columnKey: ColumnKey, parse: () => T): CellResult<T> => {
  try {
    return { value: parse(), errorMessage: null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    return { value: undefined, errorMessage: `${columnKey}: ${reason}` };
  }
};

// 칸 변환 결과에서 실패한 칸의 에러 메시지만 넘긴 순서대로 모은다.
const collectErrorMessages = (...cellResults: CellResult<unknown>[]): string[] =>
  cellResults.flatMap(({ errorMessage }) => (errorMessage === null ? [] : [errorMessage]));

/**
 * 배송 유형에 필요한 가격 칸만 읽고, 나머지 가격은 계산한다.
 * 무료는 무료배송가 칸만 읽고 상품가를 같은 값으로, 배송비를 0으로 둔다.
 * 유료·수량별은 상품가와 배송비 칸만 읽고 무료배송가를 둘을 더한 값으로 둔다.
 */
export const parsePriceByFeeType = (
  feeType: DeliveryFeeType | undefined,
  rowValues: RowValues,
): PriceParseResult => {
  switch (feeType) {
    // 배송 유형 변환에 실패하면 어느 가격 칸을 읽을지 정할 수 없어 가격을 비워 둔다.
    case undefined:
      return { price: {}, errorMessages: [] };

    case DELIVERY_FEE_TYPE.free: {
      const freeDeliveryPriceCell = parseCell('freeDeliveryPrice', () =>
        parseToNumberFromKRW(rowValues[COLUMN.freeDeliveryPrice]),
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
        parseToNumberFromKRW(rowValues[COLUMN.productPrice]),
      );

      const baseFeeCell = parseCell('baseFee', () =>
        parseToNumberFromKRW(rowValues[COLUMN.baseFee]),
      );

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

export const parseVirtualPrice = (virtualPrice: string): number | null => {
  if (virtualPrice === '') {
    return null;
  }

  return parseToNumberFromKRW(virtualPrice);
};

export const parseExcludedSellerNames = (excludedSellerName: string): string[] =>
  excludedSellerName.split(',').map((sellerName) => sellerName.trim());

/**
 * 구글 시트 행 하나를 사용하기 편리한 형태(ProductRow)로 변환한다.
 * 빈 셀 채우기와 활성화된 행 걸러내기는 getProductRows에서 이미 끝난 상태다.
 * 변환에 실패한 칸이 있어도 에러를 던지지 않고 에러 결과로 반환해, 어떤 행을 고쳐야 하는지 UI에서 볼 수 있게 한다.
 */
export const parseProductRow = (rowValues: RowValues): ProductRowParseResult => {
  /**
   * 카탈로그 주소는 네이버에 로그인된 브라우저로 열기 때문에 네이버 쇼핑 카탈로그 주소만 받는다.
   * 실패해도 어떤 행인지 화면에서 알아볼 수 있도록 productRow에는 시트 값을 그대로 둔다.
   */
  const catalogURLCell = parseCell('catalogURL', () =>
    validateCatalogURL(rowValues[COLUMN.catalogURL]),
  );

  const feeTypeCell = parseCell('feeType', () => validateFeeType(rowValues[COLUMN.feeType]));
  const { price, errorMessages: priceErrorMessages } = parsePriceByFeeType(
    feeTypeCell.value,
    rowValues,
  );

  const virtualPriceCell = parseCell('virtualPrice', () =>
    parseVirtualPrice(rowValues[COLUMN.virtualPrice]),
  );

  const excludedSellerNamesCell = parseCell('excludedSellerNames', () =>
    parseExcludedSellerNames(rowValues[COLUMN.excludedSellerNames]),
  );

  // 에러 메시지는 시트 칸을 읽는 순서대로 둔다.
  const errorMessages = [
    ...collectErrorMessages(catalogURLCell, feeTypeCell),
    ...priceErrorMessages,
    ...collectErrorMessages(virtualPriceCell, excludedSellerNamesCell),
  ];

  const productRow = {
    name: rowValues[COLUMN.name],
    catalogURL: rowValues[COLUMN.catalogURL],
    feeType: feeTypeCell.value,
    virtualPrice: virtualPriceCell.value,
    excludedSellerNames: excludedSellerNamesCell.value,
    ...price,
  };

  if (errorMessages.length > 0) {
    return { productRow, errorMessages, status: 'error' };
  }

  // 실패한 칸이 없으면 모든 값이 채워져 있다.
  return { status: 'ok', productRow: productRow as ProductRow };
};
