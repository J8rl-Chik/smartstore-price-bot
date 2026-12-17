import { afterEach, expect, it, vi } from 'vitest';
import type { WebContents } from 'electron';
import updateAllPrices from './updateAllPrices';
import type { JobResult } from '../scheduler';
import type { StateSender } from '../../ipc/createStateSender';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { UpdateState } from '../../../common/types/product';
import type { Settings } from '../../../common/types/settings';

const mockUpdateTargetProducts = vi.fn();
const mockCloseBrowser = vi.fn();
const mockSend = vi.fn();
const mockIsDestroyed = vi.fn();

vi.mock(import('./updateTargetProducts'), () => ({
  default: (...args: unknown[]) => mockUpdateTargetProducts(...args),
}));

vi.mock(import('../browserSession/browserSession'), () => ({
  closeBrowser: (...args: unknown[]) => mockCloseBrowser(...args),
}));

afterEach(() => {
  vi.restoreAllMocks();
  mockUpdateTargetProducts.mockReset();
  mockCloseBrowser.mockReset();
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

const getSentStates = (): UpdateState[] => mockSend.mock.calls.map(([, state]) => state);

const getLastSentState = (): UpdateState => getSentStates().at(-1) as UpdateState;

it('상품 수정을 시작하기 전에 isPreparing이 true인 상태를 보낸다', async () => {
  mockUpdateTargetProducts.mockReturnValue(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockUpdateTargetProducts).toHaveBeenCalled());

  expect(getSentStates()).toEqual([
    {
      targetProducts: [],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: true,
      isRunning: false,
      errorMessage: null,
      nextRunAt: null,
    },
  ]);
});

// 상품 수정이 순회 시작 상태를 보내고 끝나게 한다.
const mockStartedUpdate = (): void => {
  mockUpdateTargetProducts.mockImplementation(
    async (_settings: Settings, { sendState }: StateSender) => {
      sendState({
        invalidProductRows: [{ name: '상품C', errorMessages: ['productPrice: 에러'] }],
        currentIndex: 0,
        isPreparing: false,
        isRunning: true,
      });
    },
  );
};

it('받은 설정과 창으로 상태를 보내는 함수를 상품 수정에 넘긴다', async () => {
  mockStartedUpdate();

  await runUpdate();

  expect(mockUpdateTargetProducts).toHaveBeenCalledWith(settings, expect.any(Object));
  expect(mockSend).toHaveBeenNthCalledWith(
    2,
    'updateState',
    expect.objectContaining({ currentIndex: 0, isPreparing: false, isRunning: true }),
  );
});

it('상품 수정을 끝내면 상품 수정이 보낸 값은 유지하고 errorMessage가 null인 끝난 상태를 보낸다', async () => {
  mockStartedUpdate();

  await runUpdate();

  expect(getLastSentState()).toEqual({
    targetProducts: [],
    invalidProductRows: [{ name: '상품C', errorMessages: ['productPrice: 에러'] }],
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('다시 시작하면 이전 순회의 상태를 이어받지 않고 빈 상태로 준비 중 상태를 보낸다', async () => {
  mockStartedUpdate();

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

it('상품 수정에 실패하면 콘솔에 로깅하고 가장 바깥 에러의 메시지를 담아 끝난 상태를 보낸다', async () => {
  const error = new Error(ERROR_MESSAGE.sheetFetchFailed, { cause: new Error('원인 에러') });
  mockUpdateTargetProducts.mockRejectedValue(error);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.sheetFetchFailed,
  });
});

it('Error가 아닌 값이 던져지면 알 수 없는 에러 메시지를 담아 끝난 상태를 보낸다', async () => {
  mockUpdateTargetProducts.mockRejectedValue('문자열 에러');
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: ERROR_MESSAGE.unknownError,
  });
});

it('실패한 뒤 다시 시작하면 이전 실패 이유를 지운 준비 중 상태부터 보낸다', async () => {
  mockUpdateTargetProducts.mockRejectedValueOnce(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();
  mockSend.mockClear();
  await runUpdate();

  const [preparingState] = getSentStates();

  expect(preparingState).toMatchObject({ isPreparing: true, errorMessage: null });
});

it('상품 수정을 끝내면 브라우저를 닫는다', async () => {
  await runUpdate();

  expect(mockCloseBrowser).toHaveBeenCalledOnce();
});

it('상품 수정에 실패해도 브라우저를 닫는다', async () => {
  mockUpdateTargetProducts.mockRejectedValue(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await runUpdate();

  expect(mockCloseBrowser).toHaveBeenCalledOnce();
});

it('브라우저를 다 닫기 전에는 끝난 상태를 보내지 않는다', async () => {
  mockStartedUpdate();
  mockCloseBrowser.mockReturnValue(new Promise(() => {}));

  void runUpdate();
  await vi.waitFor(() => expect(mockCloseBrowser).toHaveBeenCalled());

  expect(getLastSentState()).toMatchObject({ isRunning: true });
});

it('브라우저를 닫지 못하면 콘솔에 로깅하고, 끝난 상태를 보낸 뒤 성공으로 응답한다', async () => {
  const closeError = new Error('브라우저 닫기 실패');
  mockStartedUpdate();
  mockCloseBrowser.mockRejectedValue(closeError);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(consoleErrorSpy).toHaveBeenCalledWith(closeError);
  expect(getLastSentState()).toMatchObject({
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
    errorMessage: null,
  });
  expect(isSucceeded).toBe(true);
});

it('상품 수정을 끝내면 성공으로 응답한다', async () => {
  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(true);
});

it('상품 수정에 실패하면 실패로 응답한다', async () => {
  mockUpdateTargetProducts.mockRejectedValue(new Error(ERROR_MESSAGE.sheetFetchFailed));
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(false);
});

it('창이 닫혔으면 상태를 보내거나 상품을 수정하지 않고 실패로 응답한다', async () => {
  mockIsDestroyed.mockReturnValue(true);

  const { isSucceeded } = await runUpdate();

  expect(isSucceeded).toBe(false);
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockUpdateTargetProducts).not.toHaveBeenCalled();
});

it('응답받은 notifyRestartTime을 호출하면 끝난 상태에서 재실행 시각만 바꾼 상태를 보낸다', async () => {
  mockStartedUpdate();

  const { notifyRestartTime } = await runUpdate();
  const endState = getLastSentState();
  notifyRestartTime(1700000000000);

  expect(getLastSentState()).toEqual({ ...endState, nextRunAt: 1700000000000 });
});
