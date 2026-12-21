import parseToNumberFromKRW from '../../common/functions/parseToNumberFromKRW';

const parseVirtualPrice = (virtualPrice: string): number | null => {
  if (virtualPrice === '') {
    return null;
  }

  return parseToNumberFromKRW(virtualPrice);
};

export default parseVirtualPrice;
