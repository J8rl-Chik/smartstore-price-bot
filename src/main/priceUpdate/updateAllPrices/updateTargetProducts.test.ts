import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { WebContents } from 'electron';
import updateTargetProducts from './updateTargetProducts';
import createStateSender from '../../ipc/createStateSender';
import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/getSellersInPuppeteer';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { UpdateState } from '../../../common/types/product';
import type { Settings } from '../../../common/types/settings';
import type { UpdateConfig } from '../common/types/updateConfig';

const mockGetLoggedInPage = vi.fn();
const mockIsPageClosed = vi.fn();
const mockFetchTargetProducts = vi.fn();
const mockCreateUpdateConfig = vi.fn();
const mockCreateRequestPriceUpdate = vi.fn();
const mockUpdateTargetProductPrice = vi.fn();
const mockDelaySeconds = vi.fn();
const mockSend = vi.fn();

vi.mock(import('../browserSession/browserSession'), () => ({
  getLoggedInPage: (...args: unknown[]) => mockGetLoggedInPage(...args),
  isPageClosed: (...args: unknown[]) => mockIsPageClosed(...args),
}));

vi.mock(import('../fetchTargetProducts/fetchTargetProducts'), () => ({
  default: (...args: unknown[]) => mockFetchTargetProducts(...args),
}));

vi.mock(import('../createUpdateConfig'), () => ({
  default: (...args: unknown[]) => mockCreateUpdateConfig(...args),
}));

vi.mock(import('../createRequestPriceUpdate/createRequestPriceUpdate'), () => ({
  default: (...args: unknown[]) => mockCreateRequestPriceUpdate(...args),
}));

vi.mock(import('../common/functions/delaySeconds'), () => ({
  default: (...args: unknown[]) => mockDelaySeconds(...args),
}));

vi.mock(import('./updateTargetProductPrice'), () => ({
  default: (...args: unknown[]) => mockUpdateTargetProductPrice(...args),
}));

const updateConfig: UpdateConfig = {
  naverAccount: { naverId: 'naver-id', naverPassword: 'plain-password' },
  commerceAPICredentials: { clientId: 'client-id', clientSecret: 'plain-client-secret' },
  googleSheetConfig: {
    sheetId: 'sheet-id',
    sheetName: '상품 목록',
    auth: { credentials: { client_email: 'bot@example.com', private_key: 'private-key' } },
  },
};

// 로그인한 페이지 자리에 넘기는 가짜 page. 닫힘 여부는 mockIsPageClosed로 정한다.
const fakePage = {};

// 수정 요청 함수 자리에 넘기는 가짜 함수
const fakeRequestPriceUpdate = vi.fn();

beforeEach(() => {
  mockCreateUpdateConfig.mockResolvedValue(updateConfig);
  mockGetLoggedInPage.mockResolvedValue(fakePage);
  mockCreateRequestPriceUpdate.mockReturnValue(fakeRequestPriceUpdate);
});

afterEach(() => {
  vi.restoreAllMocks();
  mockGetLoggedInPage.mockReset();
  mockIsPageClosed.mockReset();
  mockFetchTargetProducts.mockReset();
  mockCreateUpdateConfig.mockReset();
  mockCreateRequestPriceUpdate.mockReset();
  mockUpdateTargetProductPrice.mockReset();
  mockDelaySeconds.mockReset();
  mockSend.mockReset();
});

const settings: Settings = {
  naverId: 'naver-id',
  storeName: '내 스토어',
  clientId: 'client-id',
  sheetId: 'sheet-id',
  sheetName: '상품 목록',
  restartDelayMinutes: null,
  productDelaySeconds: 20,
  autoStartDelayMinutes: 3,
  isDryRun: false,
  encryptedNaverPassword: 'encrypted-password',
  encryptedClientSecret: 'encrypted-client-secret',
  encryptedServiceAccountKey: 'encrypted-key',
};

// 상태를 보내는 send만 가진 가짜 sender
const fakeSender = { send: mockSend } as unknown as WebContents;

// 빈 초기 상태에서 시작하는 sendState로 순회를 한 번 실행한다.
const runUpdate = (updateSettings = settings): Promise<void> =>
  updateTargetProducts(updateSettings, createStateSender(fakeSender));

// 조회할 가격 수정 대상 목록과 변환에 실패한 시트 행을 정한다.
const mockFetchedTargetProducts = (
  targetProducts: unknown[],
  invalidProductRows: unknown[] = [],
): void => {
  mockFetchTargetProducts.mockResolvedValue({
    targetProducts,
    invalidProductRows,
    duplicateProductNames: [],
  });
};

const productA = { name: '상품A', originProductNo: 111 };
const productB = { name: '상품B', originProductNo: 222 };

it('상품마다 로그인한 페이지, 상품, 내 스토어 이름, 수정 요청 함수로 가격 수정을 처리한다', async () => {
  mockFetchedTargetProducts([productA, productB]);

  await runUpdate();

  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(2);
  expect(mockUpdateTargetProductPrice).toHaveBeenNthCalledWith(
    1,
    fakePage,
    productA,
    '내 스토어',
    fakeRequestPriceUpdate,
  );
  expect(mockUpdateTargetProductPrice).toHaveBeenNthCalledWith(
    2,
    fakePage,
    productB,
    '내 스토어',
    fakeRequestPriceUpdate,
  );
});

it('받은 설정으로 만든 순회 설정으로 상품을 조회하고 로그인한 페이지를 요청한다', async () => {
  mockFetchedTargetProducts([productA]);

  await runUpdate();

  expect(mockCreateUpdateConfig).toHaveBeenCalledWith(settings);
  expect(mockFetchTargetProducts).toHaveBeenCalledWith(
    updateConfig.commerceAPICredentials,
    updateConfig.googleSheetConfig,
  );
  expect(mockGetLoggedInPage).toHaveBeenCalledWith(updateConfig.naverAccount);
});

it('수정 요청 함수는 순회마다 인증 정보와 테스트 모드 여부로 한 번만 만든다', async () => {
  mockFetchedTargetProducts([productA, productB]);

  await runUpdate();

  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledTimes(1);
  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledWith({
    commerceAPICredentials: updateConfig.commerceAPICredentials,
    isDryRun: false,
  });
});

it('설정의 테스트 모드로 수정 요청 함수를 만든다', async () => {
  mockFetchedTargetProducts([productA]);

  await runUpdate({ ...settings, isDryRun: true });

  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledWith({
    commerceAPICredentials: updateConfig.commerceAPICredentials,
    isDryRun: true,
  });
});

it('복호화에 실패하면 상품 조회와 로그인을 하지 않고 에러를 던진다', async () => {
  const error = new Error(ERROR_MESSAGE.secretDecryptFailed);
  mockCreateUpdateConfig.mockRejectedValue(error);

  await expect(runUpdate()).rejects.toBe(error);

  expect(mockFetchTargetProducts).not.toHaveBeenCalled();
  expect(mockGetLoggedInPage).not.toHaveBeenCalled();
});

it('상품 조회에 실패하면 로그인하지 않고 에러를 던진다', async () => {
  const error = new Error(ERROR_MESSAGE.sheetFetchFailed);
  mockFetchTargetProducts.mockRejectedValue(error);

  await expect(runUpdate()).rejects.toBe(error);

  expect(mockGetLoggedInPage).not.toHaveBeenCalled();
});

it('로그인에 실패하면 순회 시작 상태를 보내지 않고 에러를 던진다', async () => {
  const error = new Error(ERROR_MESSAGE.naverLoginFailed);
  mockFetchedTargetProducts([productA]);
  mockGetLoggedInPage.mockRejectedValue(error);

  await expect(runUpdate()).rejects.toBe(error);

  expect(mockSend).not.toHaveBeenCalled();
});

const invalidProductRow = { name: '상품C', errorMessages: ['productPrice: 에러'] };

const getSentStates = (): UpdateState[] => mockSend.mock.calls.map(([, state]) => state);

it('수정할 상품이 없으면 변환에 실패한 시트 행만 보내고 로그인과 순회를 하지 않는다', async () => {
  mockFetchedTargetProducts([], [invalidProductRow]);

  await runUpdate();

  expect(getSentStates()).toEqual([
    {
      targetProducts: [],
      invalidProductRows: [invalidProductRow],
      currentIndex: null,
      isPreparing: false,
      isRunning: false,
      errorMessage: null,
      nextRunAt: null,
    },
  ]);
  expect(mockGetLoggedInPage).not.toHaveBeenCalled();
  expect(mockUpdateTargetProductPrice).not.toHaveBeenCalled();
});

it('로그인을 마치면 상품 전체가 wait이고 변환에 실패한 시트 행을 담은 순회 시작 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA, productB], [invalidProductRow]);

  await runUpdate();

  const [startState] = getSentStates();

  expect(startState).toEqual({
    targetProducts: [
      { ...productA, update: { status: 'wait' } },
      { ...productB, update: { status: 'wait' } },
    ],
    invalidProductRows: [invalidProductRow],
    currentIndex: null,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('상품을 처리하기 전에 currentIndex를 그 상품의 인덱스로 바꾼 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA, productB]);

  // 첫 상품의 처리를 끝내지 않아, 처리 전에 보낸 상태만 남긴다.
  mockUpdateTargetProductPrice.mockReturnValueOnce(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockUpdateTargetProductPrice).toHaveBeenCalled());

  expect(getSentStates().at(-1)).toMatchObject({ currentIndex: 0 });
});

it('다음 상품으로 넘어가면 currentIndex를 다음 상품의 인덱스로 바꾼 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA, productB]);

  await runUpdate();

  const currentIndexes = getSentStates().map(({ currentIndex }) => currentIndex);

  // 순회 시작, 상품마다 처리 전·결과 반영 순서로 보낸다.
  expect(currentIndexes).toEqual([null, 0, 0, 1, 1]);
});

const updateTime = 1700000000000;
const completeUpdate = { status: 'complete', price: 39990, baseFee: 3000, time: updateTime };

it('가격 수정에 성공하면 그 상품만 반환된 수정 결과로 바꾼 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA, productB]);
  mockUpdateTargetProductPrice.mockResolvedValue(completeUpdate);

  // 첫 상품만 처리하고 멈춘다.
  mockIsPageClosed.mockReturnValue(true);

  await runUpdate();

  expect(getSentStates().at(-1)?.targetProducts).toEqual([
    { ...productA, update: completeUpdate },
    { ...productB, update: { status: 'wait' } },
  ]);
});

it('수정 결과를 반영해도 이전에 보낸 상품 목록은 바꾸지 않는다', async () => {
  mockFetchedTargetProducts([productA]);
  mockUpdateTargetProductPrice.mockResolvedValue(completeUpdate);

  await runUpdate();

  const [startState] = getSentStates();

  expect(startState.targetProducts).toEqual([{ ...productA, update: { status: 'wait' } }]);
});

it('상품 하나에서 에러가 나면 그 상품만 error로 바꾼 뒤 다음 상품을 처리한다', async () => {
  mockFetchedTargetProducts([productA, productB]);
  mockUpdateTargetProductPrice
    .mockRejectedValueOnce(new Error('가격 수정 실패'))
    .mockResolvedValueOnce(completeUpdate);
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getSentStates().at(-1)?.targetProducts).toEqual([
    { ...productA, update: { status: 'error', message: '가격 수정 실패', time: updateTime } },
    { ...productB, update: completeUpdate },
  ]);
});

it('UnexpectedCatalogPageError가 나면 그 상품을 error로 바꾸고 다음 상품은 처리하지 않고 던진다', async () => {
  const error = new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked);
  mockFetchedTargetProducts([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(error);
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await expect(runUpdate()).rejects.toBe(error);

  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(1);
  expect(getSentStates().at(-1)?.targetProducts).toEqual([
    {
      ...productA,
      update: { status: 'error', message: ERROR_MESSAGE.catalogBlocked, time: updateTime },
    },
    { ...productB, update: { status: 'wait' } },
  ]);
});

it('사용자가 브라우저를 닫으면 에러를 던지지 않고 다음 상품을 처리하지 않는다', async () => {
  mockFetchedTargetProducts([productA, productB]);
  mockIsPageClosed.mockReturnValue(true);

  await runUpdate();

  expect(mockIsPageClosed).toHaveBeenCalledWith(fakePage);
  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(1);
});

it('상품을 처리할 때마다 설정한 대기 시간만큼 기다린다', async () => {
  mockFetchedTargetProducts([productA, productB]);

  await runUpdate();

  expect(mockDelaySeconds).toHaveBeenCalledTimes(2);
  expect(mockDelaySeconds).toHaveBeenCalledWith(20);
});
