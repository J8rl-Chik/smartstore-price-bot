import type { ColumnKey } from './types';

type CellResult<T> = { value: T; errorMessage: null } | { value: undefined; errorMessage: string };

// 칸 하나를 변환하고, 실패하면 값 대신 칸 이름을 붙인 에러 메시지를 반환한다.
const parseCell = <T>(columnKey: ColumnKey, parse: () => T): CellResult<T> => {
  try {
    return { value: parse(), errorMessage: null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    return { value: undefined, errorMessage: `${columnKey}: ${reason}` };
  }
};

// 칸 변환 결과에서 실패한 칸의 에러 메시지만 넘긴 순서대로 모은다.
export const collectErrorMessages = (...cellResults: CellResult<unknown>[]): string[] =>
  cellResults.flatMap(({ errorMessage }) => (errorMessage === null ? [] : [errorMessage]));

export default parseCell;
