import type { ColumnKey } from './types';

// 행 하나를 읽는 동안 실패한 칸의 에러 메시지를 읽은 순서대로 쌓는다.
let errorMessages: string[] = [];

const CellParser = {
  // 칸 하나를 변환하고, 실패하면 칸 이름을 붙인 에러 메시지를 쌓은 뒤 undefined를 반환한다.
  parseCell: <T>(columnKey: ColumnKey, parse: () => T): T | undefined => {
    try {
      return parse();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);

      errorMessages.push(`${columnKey}: ${reason}`);

      return undefined;
    }
  },

  // 바깥에서 고쳐도 쌓인 에러 메시지가 바뀌지 않도록 복사본을 반환한다.
  getErrorMessages: (): string[] => [...errorMessages],

  // 이전 행의 에러 메시지가 섞이지 않도록 새 행을 읽기 전에 비운다.
  resetErrorMessages: (): void => {
    errorMessages = [];
  },
};

export default CellParser;
