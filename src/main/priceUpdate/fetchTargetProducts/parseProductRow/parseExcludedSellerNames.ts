const parseExcludedSellerNames = (excludedSellerNamesCell: string): string[] =>
  excludedSellerNamesCell.split(',').map((sellerName) => sellerName.trim());

export default parseExcludedSellerNames;
