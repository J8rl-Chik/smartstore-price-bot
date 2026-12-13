import type { ProductRow } from '../../../../common/types/product';

// 두 번째로 나온 순서대로, 이름마다 한 번씩 돌려준다.
const findDuplicateProductNames = (productRows: ProductRow[]): string[] => {
  const names = productRows.map(({ name }) => name);
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);

  return [...new Set(duplicates)];
};

export default findDuplicateProductNames;
