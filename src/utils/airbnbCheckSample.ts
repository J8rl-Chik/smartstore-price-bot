// 13.4 위반: 조기 return 경로에서도 계산된다
export const formatLabel = (name: string, isHidden: boolean): string => {
  const label = name.trim().toUpperCase();

  if (isHidden) {
    return '';
  }

  return label;
};

// 24.3 위반: 불리언을 반환하는 함수가 is/has로 시작하지 않는다
export const checkReady = (count: number): boolean => count > 0;

// 6.2 위반: 문자열 리터럴끼리 +로 줄을 나눠 이었다
export const message =
  'first part of a long message that should stay on one line for the reader ' +
  'second part of the same message';
