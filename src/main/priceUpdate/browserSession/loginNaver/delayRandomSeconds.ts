const delayRandomSeconds = (minSeconds: number, maxSeconds: number): Promise<void> => {
  if (minSeconds > maxSeconds) {
    throw new Error('minSeconds는 maxSeconds보다 클 수 없습니다.');
  }

  const randomSeconds = minSeconds + Math.random() * (maxSeconds - minSeconds);

  return new Promise((resolve) => {
    setTimeout(resolve, randomSeconds * 1000);
  });
};

export default delayRandomSeconds;
