import type { ProductRow } from '../../../../common/types/product';

// COLUMN은 값이지만 ColumnKey의 typeof로만 쓰므로, 런타임에 COLUMN.js를 불러오지 않도록 import type으로 가져온다.
import type COLUMN from '../fetchProductRows/COLUMN';

// name, catalogURL은 변환 없이 시트 값을 그대로 쓰므로 실패한 결과에도 항상 있다.
export type ProductRowParseResult =
  | { status: 'ok'; productRow: ProductRow }
  | {
      status: 'error';
      productRow: Partial<ProductRow> & Pick<ProductRow, 'name' | 'catalogURL'>;
      errorMessages: string[];
    };

export type ColumnKey = keyof typeof COLUMN;
