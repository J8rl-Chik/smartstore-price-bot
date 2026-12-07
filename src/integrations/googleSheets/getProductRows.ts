import { auth, sheets, type sheets_v4 } from '@googleapis/sheets';
import COLUMN from '../../domain/product/common/COLUMN.js';
import type { RowValues } from '../../domain/product/common/types.js';
import { ERROR_MESSAGE } from '../../domain/error/errorMessage.js';
import type { GoogleSheetConfig } from '../../domain/settings/_type.js';

const getSheetsResource = (
  sheetAuth: GoogleSheetConfig['auth'],
): sheets_v4.Resource$Spreadsheets => {
  const googleAuth = new auth.GoogleAuth({
    ...sheetAuth,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const { spreadsheets: sheetsResource } = sheets({ version: 'v4', auth: googleAuth });

  return sheetsResource;
};

const getSheetValues = async (
  sheetsResource: sheets_v4.Resource$Spreadsheets,
  spreadsheetId: string,
  range: string,
): Promise<{ data: sheets_v4.Schema$ValueRange }> =>
  sheetsResource.values.get({ spreadsheetId, range });

/**
 * Sheets API는 행 끝의 빈 셀을 생략해 행마다 길이가 다르다.
 * range의 A~L 12칸에 맞춰 부족한 칸을 빈 문자열로 채운다.
 */
const fillEmptyCell = (row: string[]): RowValues => {
  const columnLength = 12;
  const filledRowValues = Array.from(
    { length: columnLength },
    (_, columnIndex) => row.at(columnIndex) ?? '',
  );

  return filledRowValues as RowValues;
};

/**
 * 시트의 activate 칸이 TRUE인 행만 가격 수정 대상이다.
 * 도메인 규칙이지만, 쓰지 않을 행까지 빈 셀을 채우지 않도록 시트를 읽는 단계에서 먼저 거른다.
 */
const isActiveRow = (row: string[]): boolean => row[COLUMN.activate] === 'TRUE';

const getProductRows = async ({
  sheetId,
  sheetName,
  auth,
}: GoogleSheetConfig): Promise<RowValues[]> => {
  // 첫 번째 칼럼 행(제목, URL 등등) 제외
  const range = '!A2:L';

  try {
    const sheetsResource = getSheetsResource(auth);
    const { data } = await getSheetValues(sheetsResource, sheetId, `${sheetName}${range}`);

    if (!data.values) {
      throw new Error('시트에서 데이터를 가져오지 못했습니다.');
    }

    return data.values.filter(isActiveRow).map(fillEmptyCell);
  } catch (error) {
    throw new Error(ERROR_MESSAGE.SHEET_FETCH_FAILED, { cause: error });
  }
};

export default getProductRows;
