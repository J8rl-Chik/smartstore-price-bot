// Fisher-Yates(Durstenfeld) 알고리즘.
const shuffleArray = <T>(array: T[]): T[] => {
  const swapIndexes = Array.from(
    { length: array.length - 1 },
    (_, index) => array.length - 1 - index,
  );

  return swapIndexes.reduce((shuffled, index) => {
    const current = shuffled.at(index);
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const swapTarget = shuffled.at(randomIndex);

    if (current === undefined || swapTarget === undefined) {
      throw new Error('배열 인덱스 범위를 벗어났습니다.');
    }

    return shuffled.with(index, swapTarget).with(randomIndex, current);
  }, array);
};

export default shuffleArray;
