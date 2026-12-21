import parseToNumberFromKRW from '../../common/functions/parseToNumberFromKRW';
import parseCell, { collectErrorMessages } from './parseCell';
import parsePriceByFeeType from './parsePriceByFeeType';
import validateFeeType from './validateFeeType';
import validateCatalogURL from './validateCatalogURL';
import COLUMN from '../getProductRows/COLUMN';
import type { ProductRow } from '../../../../common/types/product';
import type { RowValues } from '../getProductRows/types';
import type { ProductRowParseResult } from './types';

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
