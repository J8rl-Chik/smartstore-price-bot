/**
 * Fisher-Yates(Durstenfeld) 알고리즘으로 배열을 무작위로 섞는다. 원본 배열은 변경하지 않는다.
 */
const shuffleArray = <T>(array: T[]): T[] => {
  // 마지막 인덱스부터 1까지 내려가며 바꿀 자리를 정한다. Math.random 호출 순서는 루프로 쓸 때와 같다.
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
