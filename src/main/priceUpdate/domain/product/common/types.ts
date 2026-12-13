import type { ProductChannel, ProductRow } from '../../../../../common/types/product';

// COLUMN은 값이지만 ColumnKey의 typeof로만 쓰므로, 런타임에 COLUMN.js를 불러오지 않도록 import type으로 가져온다.
import type COLUMN from './COLUMN';

export interface SaleProduct {
  channelProducts: ProductChannel[];
}

/**
 * 시트 행 하나를 ProductRow로 변환한 결과.
 * 변환에 실패한 칸이 있으면 변환에 성공한 값만 담고, 실패한 칸마다 이유를 errorMessages에 모은다.
 * name, catalogURL은 변환 없이 시트 값을 그대로 쓰므로 실패한 결과에도 항상 있다.
 */
export type ProductRowParseResult =
  | { status: 'ok'; productRow: ProductRow }
  | {
      status: 'error';
      productRow: Partial<ProductRow> & Pick<ProductRow, 'name' | 'catalogURL'>;
      errorMessages: string[];
    };

export type ColumnKey = keyof typeof COLUMN;

// 값이 빈 셀은 행에 포함되지 않는다. 그래서 크기가 고정이 아니다.
export type EmptyRowValues = string[];

// 값이 빈 셀로 인해 크기를 고정시키는 과정을 거칠 경우 아래 타입이된다.
export type RowValues = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];
