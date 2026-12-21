import { auth, sheets, type sheets_v4 } from '@googleapis/sheets';
import COLUMN from './COLUMN';
import type { RowValues } from './types';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';
import type { GoogleSheetConfig } from '../../common/types/updateConfig';

const fetchProductRows = async ({
  sheetId,
  sheetName,
  auth,
}: GoogleSheetConfig): Promise<RowValues[]> => {
  // 첫 번째 칼럼 행(제목, URL 등등) 제외
  const range = '!A2:L';

  try {
    const sheetsResource = createSheetsResource(auth);
    const { data } = await getSheetValues(sheetsResource, sheetId, `${sheetName}${range}`);

    if (!data.values) {
      throw new Error('시트에서 데이터를 가져오지 못했습니다.');
    }

    return data.values.filter(isActiveRow).map(fillEmptyCell);
  } catch (error) {
    throw new Error(ERROR_MESSAGE.sheetFetchFailed, { cause: error });
  }
};

const createSheetsResource = (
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

const isActiveRow = (row: string[]): boolean => row[COLUMN.activate] === 'TRUE';

// range의 A~L 12칸에 맞춰 부족한 칸을 빈 문자열로 채운다.
const fillEmptyCell = (row: string[]): RowValues => {
  const columnLength = 12;
  const filledRowValues = Array.from(
    { length: columnLength },
    (_, columnIndex) => row.at(columnIndex) ?? '',
  );

  return filledRowValues as RowValues;
};

export default fetchProductRows;
