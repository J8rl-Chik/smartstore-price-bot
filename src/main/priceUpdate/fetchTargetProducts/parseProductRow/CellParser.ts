import type { ColumnKey } from './types';

let errorMessages: string[] = [];

const CellParser = {
  parseCell: <T>(columnKey: ColumnKey, parse: () => T): T | undefined => {
    try {
      return parse();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);

      errorMessages.push(`${columnKey}: ${reason}`);

      return undefined;
    }
  },

  getErrorMessages: (): string[] => [...errorMessages],

  resetErrorMessages: (): void => {
    errorMessages = [];
  },
};

export default CellParser;
