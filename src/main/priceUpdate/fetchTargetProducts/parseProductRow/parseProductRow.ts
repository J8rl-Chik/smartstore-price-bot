import parseCell, { collectErrorMessages } from './parseCell';
import parsePriceWithFee from './parsePriceWithFee';
import parseExcludedSellerNames from './parseExcludedSellerNames';
import parseVirtualPrice from './parseVirtualPrice';
import parseCatalogURL from './parseCatalogURL';
import COLUMN from '../getProductRows/COLUMN';
import type { ProductRow } from '../../../../common/types/product';
import type { RowValues } from '../getProductRows/types';
import type { ProductRowParseResult } from './types';

const parseProductRow = (rowValues: RowValues): ProductRowParseResult => {
  const catalogURLCell = parseCell('catalogURL', () =>
    parseCatalogURL(rowValues[COLUMN.catalogURL]),
  );

  const priceWithFee = parsePriceWithFee({
    feeType: rowValues[COLUMN.feeType],
    freeDeliveryPrice: rowValues[COLUMN.freeDeliveryPrice],
    productPrice: rowValues[COLUMN.productPrice],
    baseFee: rowValues[COLUMN.baseFee],
  });

  const virtualPriceCell = parseCell('virtualPrice', () =>
    parseVirtualPrice(rowValues[COLUMN.virtualPrice]),
  );

  const excludedSellerNamesCell = parseCell('excludedSellerNames', () =>
    parseExcludedSellerNames(rowValues[COLUMN.excludedSellerNames]),
  );

  // 에러 메시지는 시트 칸을 읽는 순서대로 둔다.
  const errorMessages = [
    ...collectErrorMessages(catalogURLCell),
    ...priceWithFee.errorMessages,
    ...collectErrorMessages(virtualPriceCell, excludedSellerNamesCell),
  ];

  const productRow = {
    name: rowValues[COLUMN.name],
    catalogURL: rowValues[COLUMN.catalogURL],
    feeType: priceWithFee.feeType,
    virtualPrice: virtualPriceCell.value,
    excludedSellerNames: excludedSellerNamesCell.value,
    ...priceWithFee.price,
  };

  if (errorMessages.length > 0) {
    return { productRow, errorMessages, status: 'error' };
  }

  // 실패한 칸이 없으면 모든 값이 채워져 있다.
  return { status: 'ok', productRow: productRow as ProductRow };
};

export default parseProductRow;
