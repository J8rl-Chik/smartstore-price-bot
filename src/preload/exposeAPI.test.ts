import { afterEach, expect, it, vi } from 'vitest';
import exposeAPI from './exposeAPI';
import type { UpdateState } from '../common/types/product';
import type { Settings } from '../common/types/settings';
import type { IPCInvoke, IPCListener } from '../common/ipc/_type';

// preload가 renderer에 노출하는 api의 형태. IPCInvoke와 IPCListener를 합친 모양이다.
type API = IPCInvoke & IPCListener;

const mockInvoke = vi.fn();
const mockOn = vi.fn();
const mockRemoveListener = vi.fn();
const mockExposeInMainWorld = vi.fn();

vi.mock('electron', () => ({
  contextBridge: {
    exposeInMainWorld: (...args: unknown[]) => mockExposeInMainWorld(...args),
  },
  ipcRenderer: {
    invoke: (...args: unknown[]) => mockInvoke(...args),
    on: (...args: unknown[]) => mockOn(...args),
    removeListener: (...args: unknown[]) => mockRemoveListener(...args),
  },
}));

afterEach(() => {
  mockInvoke.mockReset();
  mockOn.mockReset();
  mockRemoveListener.mockReset();
  mockExposeInMainWorld.mockReset();
});

it('api만 renderer에 노출한다', () => {
  exposeAPI();

  expect(mockExposeInMainWorld).toHaveBeenCalledTimes(1);
  expect(mockExposeInMainWorld).toHaveBeenCalledWith('api', expect.any(Object));
});

// exposeAPI()를 실행한 뒤, exposeInMainWorld('api', api)로 노출된 api 객체를 꺼낸다.
const getExposedAPI = (): API => {
  exposeAPI();

  const call = mockExposeInMainWorld.mock.calls.find(([key]) => key === 'api');

  if (!call) {
    throw new Error('api가 노출되지 않았습니다.');
  }

  const [, api] = call;

  return api;
};

const settings: Settings = {
  naverId: 'naver-id',
  storeName: '내 스토어',
  clientId: 'client-id',
  sheetId: 'sheet-id',
  sheetName: '상품 목록',
  restartDelayMinutes: 30,
  productDelaySeconds: 20,
  autoStartDelayMinutes: 3,
  isDryRun: true,
  encryptedNaverPassword: 'encrypted-password',
  encryptedClientSecret: 'encrypted-client-secret',
  encryptedServiceAccountKey: 'encrypted-key',
};

it('startUpdate를 호출하면 설정을 담아 startUpdate 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.startUpdate(settings);

  expect(mockInvoke).toHaveBeenCalledWith('startUpdate', settings);
});

it('stopUpdate를 호출하면 stopUpdate 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.stopUpdate();

  expect(mockInvoke).toHaveBeenCalledWith('stopUpdate');
});

it('encryptSecret을 호출하면 비밀값을 담아 encryptSecret 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.encryptSecret('secret');

  expect(mockInvoke).toHaveBeenCalledWith('encryptSecret', 'secret');
});

it('isOpenAtLoginEnabled를 호출하면 isOpenAtLoginEnabled 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.isOpenAtLoginEnabled();

  expect(mockInvoke).toHaveBeenCalledWith('isOpenAtLoginEnabled');
});

it('setOpenAtLogin을 호출하면 켤지 여부를 담아 setOpenAtLogin 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.setOpenAtLogin(true);

  expect(mockInvoke).toHaveBeenCalledWith('setOpenAtLogin', true);
});

it('isOpenedAtLogin을 호출하면 isOpenedAtLogin 채널로 invoke를 호출한다', async () => {
  const api = getExposedAPI();
  await api.isOpenedAtLogin();

  expect(mockInvoke).toHaveBeenCalledWith('isOpenedAtLogin');
});

it('onUpdateState를 호출하면 updateState 채널에 listener를 등록한다', () => {
  const api = getExposedAPI();
  api.onUpdateState(vi.fn());

  expect(mockOn).toHaveBeenCalledWith('updateState', expect.any(Function));
});

it('updateState 채널로 상태가 오면 onUpdateState에 넘긴 callback에 상태만 전달한다', () => {
  const state: UpdateState = {
    targetProducts: [],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  };

  const callback = vi.fn();
  const api = getExposedAPI();
  api.onUpdateState(callback);

  const [[, listener]] = mockOn.mock.calls;
  listener({ name: 'fake-ipc-event' }, state);

  expect(callback).toHaveBeenCalledWith(state);
});

it('onUpdateState가 반환한 함수를 호출하면 등록한 listener를 updateState 채널에서 해제한다', () => {
  const api = getExposedAPI();
  const unsubscribe = api.onUpdateState(vi.fn());
  unsubscribe();

  const [[, listener]] = mockOn.mock.calls;

  expect(mockRemoveListener).toHaveBeenCalledWith('updateState', listener);
});

it('contextBridge 노출 중 예외가 발생하면 콘솔에 로깅한다', () => {
  const error = new Error('노출 실패');
  mockExposeInMainWorld.mockImplementation(() => {
    throw error;
  });

  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  exposeAPI();

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);

  consoleErrorSpy.mockRestore();
});
