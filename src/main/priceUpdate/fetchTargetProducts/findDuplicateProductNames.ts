import type { ProductRow } from '../../../common/types/product';

const findDuplicateProductNames = (productRows: ProductRow[]): string[] => {
  const names = productRows.map(({ name }) => name);
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);

  return [...new Set(duplicates)];
};

export default findDuplicateProductNames;
