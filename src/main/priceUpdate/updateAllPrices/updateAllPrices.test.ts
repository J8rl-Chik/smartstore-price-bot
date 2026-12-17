import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { WebContents } from 'electron';
import updateAllPrices from './updateAllPrices';
import type { JobResult } from '../scheduler';
import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/validateCatalogPage';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { UpdateState } from '../../../common/types/product';
import type { Settings } from '../../../common/types/settings';
import type { UpdateConfig } from '../common/types/updateConfig';

const mockGetLoggedInPage = vi.fn();
const mockIsPageClosed = vi.fn();
const mockCloseBrowser = vi.fn();
const mockFetchTargetProducts = vi.fn();
const mockCreateUpdateConfig = vi.fn();
const mockCreateRequestPriceUpdate = vi.fn();
const mockUpdateTargetProductPrice = vi.fn();
const mockDelaySeconds = vi.fn();
const mockSend = vi.fn();
const mockIsDestroyed = vi.fn();

vi.mock(import('../browserSession/browserSession'), () => ({
  getLoggedInPage: (...args: unknown[]) => mockGetLoggedInPage(...args),
  isPageClosed: (...args: unknown[]) => mockIsPageClosed(...args),
  closeBrowser: (...args: unknown[]) => mockCloseBrowser(...args),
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

vi.mock(import('../common/delaySeconds'), () => ({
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

// 수정 요청 함수 자리에 넘기는 가짜 함수
const fakeRequestPriceUpdate = vi.fn();

beforeEach(() => {
  mockCreateUpdateConfig.mockResolvedValue(updateConfig);
  mockCreateRequestPriceUpdate.mockReturnValue(fakeRequestPriceUpdate);
});

afterEach(() => {
  vi.restoreAllMocks();
  mockGetLoggedInPage.mockReset();
  mockIsPageClosed.mockReset();
  mockCloseBrowser.mockReset();
  mockFetchTargetProducts.mockReset();
  mockCreateUpdateConfig.mockReset();
  mockCreateRequestPriceUpdate.mockReset();
  mockUpdateTargetProductPrice.mockReset();
  mockDelaySeconds.mockReset();
  mockSend.mockReset();
  mockIsDestroyed.mockReset();
});

// 상태를 보내는 send와 창이 닫혔는지 확인하는 isDestroyed만 가진 가짜 sender
const fakeSender = { send: mockSend, isDestroyed: mockIsDestroyed } as unknown as WebContents;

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

// 기본 설정으로 순회를 한 번 실행한다.
const runUpdate = (): Promise<JobResult> => updateAllPrices(settings, fakeSender);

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

// 로그인한 페이지 자리에 넘기는 가짜 page. 닫힘 여부는 mockIsPageClosed로 정한다.
const fakePage = {};

it('상품마다 로그인한 페이지, 상품, 내 스토어 이름, 수정 요청 함수로 가격 수정을 처리한다', async () => {
  mockFetchedTargetProducts([productA, productB]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await runUpdate();

  expect(mockFetchTargetProducts).toHaveBeenCalledWith(
    updateConfig.commerceAPICredentials,
    updateConfig.googleSheetConfig,
  );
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

it('수정 요청 함수는 순회마다 인증 정보와 테스트 모드 여부로 한 번만 만든다', async () => {
  mockFetchedTargetProducts([productA, productB]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await runUpdate();

  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledTimes(1);
  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledWith({
    commerceAPICredentials: updateConfig.commerceAPICredentials,
    isDryRun: false,
  });
});

it('받은 설정으로 순회 설정을 만들고 네이버 계정으로 로그인한 페이지를 요청한다', async () => {
  mockFetchedTargetProducts([productA]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await runUpdate();

  expect(mockCreateUpdateConfig).toHaveBeenCalledWith(settings);
  expect(mockGetLoggedInPage).toHaveBeenCalledWith(updateConfig.naverAccount);
});

it('설정의 테스트 모드로 수정 요청 함수를 만든다', async () => {
  mockFetchedTargetProducts([productA]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await updateAllPrices({ ...settings, isDryRun: true }, fakeSender);

  expect(mockCreateRequestPriceUpdate).toHaveBeenCalledWith({
    commerceAPICredentials: updateConfig.commerceAPICredentials,
    isDryRun: true,
  });
});

it('복호화에 실패하면 순회를 시작하지 않고 실패 이유를 보낸다', async () => {
  mockCreateUpdateConfig.mockRejectedValue(new Error(ERROR_MESSAGE.secretDecryptFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockFetchTargetProducts).not.toHaveBeenCalled();
  expect(mockGetLoggedInPage).not.toHaveBeenCalled();
  expect(mockSend).toHaveBeenLastCalledWith(
    'updateState',
    expect.objectContaining({
      currentIndex: null,
      isPreparing: false,
      isRunning: false,
      errorMessage: ERROR_MESSAGE.secretDecryptFailed,
    }),
  );
});

it('수정할 상품이 없으면 로그인과 순회를 하지 않고 빈 목록으로 끝난 상태를 보낸다', async () => {
  mockFetchedTargetProducts([]);

  await runUpdate();

  expect(mockGetLoggedInPage).not.toHaveBeenCalled();
  expect(mockUpdateTargetProductPrice).not.toHaveBeenCalled();
  expect(mockSend).toHaveBeenCalledWith('updateState', {
    targetProducts: [],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: null,
    nextRunAt: null,
  });
});

const invalidProductRow = { name: '상품C', errorMessages: ['productPrice: 에러'] };

it('변환에 실패한 시트 행을 담아 순회 시작 상태로 보낸다', async () => {
  mockFetchedTargetProducts([productA], [invalidProductRow]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await runUpdate();

  expect(mockSend).toHaveBeenNthCalledWith(
    2,
    'updateState',
    expect.objectContaining({ invalidProductRows: [invalidProductRow] }),
  );
});

it('수정할 상품이 없어도 변환에 실패한 시트 행을 담아 끝난 상태를 보낸다', async () => {
  mockFetchedTargetProducts([], [invalidProductRow]);

  await runUpdate();

  expect(mockSend).toHaveBeenCalledWith('updateState', {
    targetProducts: [],
    invalidProductRows: [invalidProductRow],
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: null,
    nextRunAt: null,
  });
});

const getSentStates = (): UpdateState[] => mockSend.mock.calls.map(([, state]) => state);

const getLastSentState = (): UpdateState => getSentStates().at(-1) as UpdateState;

it('목록 조회·로그인을 시작하기 전에 isPreparing이 true인 상태를 보낸다', async () => {
  mockFetchTargetProducts.mockReturnValue(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockFetchTargetProducts).toHaveBeenCalled());

  expect(getLastSentState()).toMatchObject({ isPreparing: true });
});

it('다시 시작하면 이전 순회의 상품 목록을 이어받지 않고 빈 상태로 준비 중 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA]);
  mockGetLoggedInPage.mockResolvedValue(fakePage);

  await runUpdate();
  mockSend.mockClear();
  await runUpdate();

  const [preparingState] = getSentStates();

  expect(preparingState).toEqual({
    targetProducts: [],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: true,
    isRunning: false,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('목록 조회에 실패하면 콘솔에 로깅한다', async () => {
  const error = new Error('네이버 판매 상품 목록을 가져오지 못했습니다.');
  mockFetchTargetProducts.mockRejectedValue(error);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
});

it('목록 조회에 실패하면 isPreparing을 false로 바꾼 상태를 보낸다', async () => {
  mockFetchTargetProducts.mockRejectedValue(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({ isPreparing: false });
});

it('로그인에 실패하면 순회 상태를 보내지 않고 실패 이유를 담아 끝난 상태를 보낸다', async () => {
  mockFetchedTargetProducts([productA]);
  mockGetLoggedInPage.mockRejectedValue(new Error(ERROR_MESSAGE.naverLoginFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  // 준비 시작과 준비 끝 상태만 보내고, 순회 상태는 보내지 않는다.
  expect(getSentStates().map(({ isPreparing }) => isPreparing)).toEqual([true, false]);
  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.naverLoginFailed,
  });
});

it('순회를 시작하기 전에 Error가 아닌 값이 던져지면 알 수 없는 에러 메시지를 담아 끝난 상태를 보낸다', async () => {
  mockFetchTargetProducts.mockRejectedValue('문자열 에러');
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.unknownError,
  });
});

// 순회 테스트에서 상품 목록 조회와 로그인까지 마친 상태로 만든다.
const mockLoggedInWith = (targetProducts: unknown[]): void => {
  mockFetchedTargetProducts(targetProducts);
  mockGetLoggedInPage.mockResolvedValue(fakePage);
};

it('준비를 마치면 상품 전체가 wait 상태이고 isRunning이 true인 순회 시작 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);

  await runUpdate();

  expect(mockSend).toHaveBeenNthCalledWith(2, 'updateState', {
    targetProducts: [
      { ...productA, update: { status: 'wait' } },
      { ...productB, update: { status: 'wait' } },
    ],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('상품을 처리하기 전에 currentIndex를 그 상품의 인덱스로 바꾼 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);

  await runUpdate();

  const currentIndexes = getSentStates().map(({ currentIndex }) => currentIndex);

  // 준비 중, 순회 시작, 상품마다 처리 전·결과 반영, 순회 끝 순서로 보낸다.
  expect(currentIndexes).toEqual([null, null, 0, 0, 1, 1, null]);
});

const updateTime = 1700000000000;
const completeUpdate = { status: 'complete', price: 39990, baseFee: 3000, time: updateTime };

it('가격 수정에 성공하면 그 상품만 반환된 수정 결과를 반영한 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockResolvedValue(completeUpdate);
  mockDelaySeconds.mockReturnValueOnce(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockDelaySeconds).toHaveBeenCalled());

  expect(getLastSentState().targetProducts).toEqual([
    { ...productA, update: completeUpdate },
    { ...productB, update: { status: 'wait' } },
  ]);
});

it('수정 결과를 반영해도 이전에 보낸 상품 목록은 바꾸지 않는다', async () => {
  mockLoggedInWith([productA]);
  mockUpdateTargetProductPrice.mockResolvedValue(completeUpdate);

  await runUpdate();

  // 두 번째로 보낸 상태가 상품 전체를 wait로 둔 순회 시작 상태다.
  const [, initialState] = getSentStates();

  expect(initialState.targetProducts[0].update).toEqual({ status: 'wait' });
});

it('상품 하나에서 에러가 나면 콘솔에 로깅하고 그 상품만 error로 반영한 뒤 다음 상품을 처리한다', async () => {
  const error = new Error('가격 수정 실패');
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(error).mockResolvedValueOnce(completeUpdate);
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  expect(getLastSentState().targetProducts).toEqual([
    { ...productA, update: { status: 'error', message: '가격 수정 실패', time: updateTime } },
    { ...productB, update: completeUpdate },
  ]);
});

it('원인 에러를 cause로 감싼 에러가 나면 가장 바깥 에러의 메시지만 담아 보낸다', async () => {
  const error = new Error('네이버 상품 가격을 수정하지 못했습니다.', {
    cause: new Error('네이버 접근 토큰을 발급받지 못했습니다.'),
  });

  mockLoggedInWith([productA]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(error);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState().targetProducts[0].update).toMatchObject({
    status: 'error',
    message: '네이버 상품 가격을 수정하지 못했습니다.',
  });
});

it('Error가 아닌 값이 던져지면 알 수 없는 에러 메시지를 담아 보낸다', async () => {
  mockLoggedInWith([productA]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce('문자열 에러');
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState().targetProducts[0].update).toMatchObject({
    status: 'error',
    message: ERROR_MESSAGE.unknownError,
  });
});

it('UnexpectedCatalogPageError가 나면 그 상품을 error로 반영하고 다음 상품은 처리하지 않는다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new UnexpectedCatalogPageError('네이버 쇼핑 접속이 일시적으로 제한되었습니다.'),
  );
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(1);
  expect(getLastSentState().targetProducts).toEqual([
    {
      ...productA,
      update: {
        status: 'error',
        message: '네이버 쇼핑 접속이 일시적으로 제한되었습니다.',
        time: updateTime,
      },
    },
    { ...productB, update: { status: 'wait' } },
  ]);
});

it('cause로 감싼 UnexpectedCatalogPageError가 나면 원인 에러의 메시지를 반영하고 다음 상품은 처리하지 않는다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new Error(ERROR_MESSAGE.sellersFetchFailed, {
      cause: new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked),
    }),
  );
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(1);
  expect(getLastSentState().targetProducts).toEqual([
    {
      ...productA,
      update: { status: 'error', message: ERROR_MESSAGE.catalogBlocked, time: updateTime },
    },
    { ...productB, update: { status: 'wait' } },
  ]);
});

it('사용자가 브라우저를 닫으면 다음 상품은 처리하지 않고 끝난 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);
  mockIsPageClosed.mockReturnValue(true);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockIsPageClosed).toHaveBeenCalledWith(fakePage);
  expect(mockUpdateTargetProductPrice).toHaveBeenCalledTimes(1);
  expect(getLastSentState()).toMatchObject({ currentIndex: null, isRunning: false });
});

it('상품을 처리할 때마다 설정한 대기 시간만큼 기다린다', async () => {
  mockLoggedInWith([productA, productB]);

  await runUpdate();

  expect(mockDelaySeconds).toHaveBeenCalledTimes(2);
  expect(mockDelaySeconds).toHaveBeenCalledWith(20);
});

it('순회가 끝나면 currentIndex를 null로, isRunning을 false로 바꾼 상태를 보낸다', async () => {
  mockLoggedInWith([productA]);

  await runUpdate();

  expect(getLastSentState()).toMatchObject({ currentIndex: null, isRunning: false });
});

it('치명적 실패로 중단해도 currentIndex를 null로, isRunning을 false로 바꾼 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new UnexpectedCatalogPageError('네이버 쇼핑 접속이 일시적으로 제한되었습니다.'),
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({ currentIndex: null, isRunning: false });
});

it('순회 중 예상하지 못한 에러가 나도 currentIndex를 null로, isRunning을 false로 바꾼 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);
  mockDelaySeconds.mockRejectedValueOnce(new Error('예상하지 못한 에러'));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
  });
});

it('순회가 끝나면 브라우저를 닫는다', async () => {
  mockLoggedInWith([productA]);

  await runUpdate();

  expect(mockCloseBrowser).toHaveBeenCalledOnce();
});

it('목록 조회에 실패해도 브라우저를 닫는다', async () => {
  mockFetchTargetProducts.mockRejectedValue(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockCloseBrowser).toHaveBeenCalledOnce();
});

it('치명적 실패로 중단해도 브라우저를 닫는다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked),
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockCloseBrowser).toHaveBeenCalledOnce();
});

it('브라우저를 닫지 못하면 콘솔에 로깅하고, 끝난 상태는 그대로 보낸다', async () => {
  const closeError = new Error('브라우저 닫기 실패');
  mockLoggedInWith([productA]);
  mockCloseBrowser.mockRejectedValue(closeError);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(consoleErrorSpy).toHaveBeenCalledWith(closeError);
  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
  });
});

it('브라우저를 닫지 못해도 순회를 끝냈으면 성공으로 응답한다', async () => {
  mockLoggedInWith([productA]);
  mockCloseBrowser.mockRejectedValueOnce(new Error('브라우저 닫기 실패'));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('브라우저를 다 닫기 전에는 끝난 상태를 보내지 않는다', async () => {
  mockLoggedInWith([productA]);
  mockCloseBrowser.mockReturnValue(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockCloseBrowser).toHaveBeenCalled());

  expect(getLastSentState()).toMatchObject({ isRunning: true });
});

it('목록 조회에 실패하면 throw하지 않고 가장 바깥 에러의 메시지를 담아 끝난 상태를 보낸다', async () => {
  mockFetchTargetProducts.mockRejectedValue(
    new Error(ERROR_MESSAGE.sheetFetchFailed, { cause: new Error('원인 에러') }),
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.sheetFetchFailed,
  });
});

it('치명적 실패로 중단하면 원인 에러의 메시지를 담아 끝난 상태를 보낸다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new Error(ERROR_MESSAGE.sellersFetchFailed, {
      cause: new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked),
    }),
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.catalogBlocked,
  });
});

it('순회를 끝내면 errorMessage가 null인 끝난 상태를 보낸다', async () => {
  mockLoggedInWith([productA]);

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: null,
  });
});

it('실패한 뒤 다시 시작하면 이전 실패 이유를 지운 준비 중 상태부터 보낸다', async () => {
  mockFetchedTargetProducts([productA]);
  mockFetchTargetProducts.mockRejectedValueOnce(new Error(ERROR_MESSAGE.sheetFetchFailed));
  mockGetLoggedInPage.mockResolvedValue(fakePage);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();
  mockSend.mockClear();
  await runUpdate();

  const [preparingState] = getSentStates();

  expect(preparingState).toMatchObject({ isPreparing: true, errorMessage: null });
});

it('순회를 끝내면 성공으로 응답한다', async () => {
  mockLoggedInWith([productA]);

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('상품 하나만 실패하면 성공으로 응답한다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(new Error('가격 수정 실패'));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('수정할 상품이 없으면 성공으로 응답한다', async () => {
  mockFetchedTargetProducts([]);

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('사용자가 브라우저를 닫아 멈춰도 실패가 아니므로 성공으로 응답한다', async () => {
  mockLoggedInWith([productA]);
  mockIsPageClosed.mockReturnValue(true);

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('목록 조회에 실패하면 실패로 응답한다', async () => {
  mockFetchTargetProducts.mockRejectedValue(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(false);
});

it('치명적 실패로 중단하면 실패로 응답한다', async () => {
  mockLoggedInWith([productA, productB]);
  mockUpdateTargetProductPrice.mockRejectedValueOnce(
    new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked),
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(false);
});

it('창이 닫혔으면 상태를 보내거나 상품을 조회하지 않고 실패로 응답한다', async () => {
  mockIsDestroyed.mockReturnValue(true);

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(false);
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockFetchTargetProducts).not.toHaveBeenCalled();
});

it('응답받은 notifyRestartTime을 호출하면 끝난 상태에서 재실행 시각만 바꾼 상태를 보낸다', async () => {
  mockLoggedInWith([productA]);
  mockUpdateTargetProductPrice.mockResolvedValue(completeUpdate);

  const { notifyRestartTime } = await runUpdate();
  const endState = getLastSentState();
  notifyRestartTime(updateTime);

  expect(getLastSentState()).toEqual({ ...endState, nextRunAt: updateTime });
});
