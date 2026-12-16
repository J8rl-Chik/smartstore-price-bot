import type { ProductRow } from '../../../../common/types/product';

// COLUMN은 값이지만 ColumnKey의 typeof로만 쓰므로, 런타임에 COLUMN.js를 불러오지 않도록 import type으로 가져온다.
import type COLUMN from './COLUMN';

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

// 시트 행은 빈 셀이 빠져 길이가 다르다. 빈 셀을 채워 12칸으로 고정하면 이 타입이 된다.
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
