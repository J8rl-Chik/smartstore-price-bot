import CellParser from './CellParser';
import parsePriceWithFee from './parsePriceWithFee';
import parseExcludedSellerNames from './parseExcludedSellerNames';
import parseVirtualPrice from './parseVirtualPrice';
import parseCatalogURL from './parseCatalogURL';
import COLUMN from '../fetchProductRows/COLUMN';
import type { ProductRow } from '../../../../common/types/product';
import type { RowValues } from '../fetchProductRows/types';
import type { ProductRowParseResult } from './types';

const parseProductRow = (rowValues: RowValues): ProductRowParseResult => {
  CellParser.resetErrorMessages();

  // 에러 메시지는 칸을 읽는 순서대로 쌓는다.
  CellParser.parseCell('catalogURL', () => parseCatalogURL(rowValues[COLUMN.catalogURL]));

  const priceWithFee = parsePriceWithFee(
    {
      feeType: rowValues[COLUMN.feeType],
      freeDeliveryPrice: rowValues[COLUMN.freeDeliveryPrice],
      productPrice: rowValues[COLUMN.productPrice],
      baseFee: rowValues[COLUMN.baseFee],
    },
    CellParser,
  );

  const virtualPrice = CellParser.parseCell('virtualPrice', () =>
    parseVirtualPrice(rowValues[COLUMN.virtualPrice]),
  );

  const excludedSellerNames = CellParser.parseCell('excludedSellerNames', () =>
    parseExcludedSellerNames(rowValues[COLUMN.excludedSellerNames]),
  );

  const errorMessages = CellParser.getErrorMessages();

  const productRow = {
    virtualPrice,
    excludedSellerNames,
    name: rowValues[COLUMN.name],
    catalogURL: rowValues[COLUMN.catalogURL],
    feeType: priceWithFee.feeType,
    ...priceWithFee.price,
  };

  if (errorMessages.length > 0) {
    return { productRow, errorMessages, status: 'error' };
  }

  return { status: 'ok', productRow: productRow as ProductRow };
};

export default parseProductRow;
