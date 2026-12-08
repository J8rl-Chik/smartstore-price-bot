import { beforeEach, expect, test, vi } from 'vitest';
import { renderHook } from 'vitest-browser-react';
import useTargetProductsUpdate from './useTargetProductsUpdate';
import type {
  TargetProduct,
  TargetProductWithUpdate,
  UpdateState,
} from '../../../domain/product/common/types';
import type { IPCInvoke, IPCListener } from '../../../preload/_type';
import type { Settings } from '../../../domain/settings/_type';

const mockStartUpdate = vi.fn<IPCInvoke['startUpdate']>();
const mockStopUpdate = vi.fn<IPCInvoke['stopUpdate']>();
const mockOnUpdateState = vi.fn<IPCListener['onUpdateState']>();
const mockUnsubscribe = vi.fn();

window.api = {
  startUpdate: mockStartUpdate,
  stopUpdate: mockStopUpdate,
  encryptSecret: vi.fn<IPCInvoke['encryptSecret']>(),
  isOpenAtLoginEnabled: vi.fn<IPCInvoke['isOpenAtLoginEnabled']>(),
  setOpenAtLogin: vi.fn<IPCInvoke['setOpenAtLogin']>(),
  isOpenedAtLogin: vi.fn<IPCInvoke['isOpenedAtLogin']>(),
  onUpdateState: mockOnUpdateState,
};

beforeEach(() => {
  vi.resetAllMocks();

  mockOnUpdateState.mockReturnValue(mockUnsubscribe);
});

test('처음에는 상품과 진행 상태가 비어 있다', async () => {
  const { result } = await renderHook(() => useTargetProductsUpdate());

  expect(result.current.targetProducts).toEqual([]);
  expect(result.current.invalidProductRows).toEqual([]);
  expect(result.current.isPreparing).toBe(false);
  expect(result.current.isRunning).toBe(false);
  expect(result.current.currentProduct).toBeUndefined();
  expect(result.current.currentOrder).toBe(0);
  expect(result.current.errorMessage).toBeNull();
  expect(result.current.nextRunAt).toBeNull();
});

test('렌더링하면 updateState 구독을 등록하고, 언마운트하면 해제한다', async () => {
  const { unmount } = await renderHook(() => useTargetProductsUpdate());

  expect(mockOnUpdateState).toHaveBeenCalledOnce();
  expect(mockUnsubscribe).not.toHaveBeenCalled();

  await unmount();

  expect(mockUnsubscribe).toHaveBeenCalledOnce();
});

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

test('startUpdate를 호출하면 설정을 담아 window.api.startUpdate를 호출한다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => result.current.startUpdate(settings));

  expect(mockStartUpdate).toHaveBeenCalledOnce();
  expect(mockStartUpdate).toHaveBeenCalledWith(settings);
});

test('stopUpdate를 호출하면 window.api.stopUpdate를 호출한다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => result.current.stopUpdate());

  expect(mockStopUpdate).toHaveBeenCalledOnce();
});

const createTargetProduct = (
  overrides: Partial<Pick<TargetProduct, 'name' | 'originProductNo'>> = {},
): TargetProductWithUpdate => ({
  name: '무선 이어폰 프로',
  originProductNo: 1,
  store: {
    salePrice: 42900,
    stockQuantity: 10,
    deliveryFee: 0,
  },
  sheet: {
    catalogURL: 'https://catalog.example/1',
    delivery: { feeType: '무료' },
    freeDeliveryPrice: 0,
    productPrice: 42900,
    virtualPrice: null,
    excludedSellerNames: [],
  },
  update: { status: 'wait' },
  ...overrides,
});

const firstProduct = createTargetProduct();
const secondProduct = createTargetProduct({ name: '블루투스 스피커 미니', originProductNo: 2 });

// 훅이 onUpdateState에 등록한 callback을 꺼내, main이 상태를 보낸 것처럼 호출한다.
const emitUpdateState = (state: UpdateState): void => {
  const [callback] = mockOnUpdateState.mock.calls[0];

  callback(state);
};

test('main이 보낸 상태의 상품 목록을 targetProducts에 반영한다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct, secondProduct],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.targetProducts).toEqual([firstProduct, secondProduct]);
});

test('main이 보낸 상태의 변환에 실패한 시트 행을 invalidProductRows에 반영한다', async () => {
  const invalidProductRows = [{ name: '무선 충전기', errorMessages: ['productPrice: 에러'] }];
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      invalidProductRows,
      targetProducts: [firstProduct],
      currentIndex: null,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.invalidProductRows).toEqual(invalidProductRows);
});

test('main이 보낸 상태의 currentIndex로 현재 상품과 순서를 알려준다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct, secondProduct],
      invalidProductRows: [],
      currentIndex: 1,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.currentOrder).toBe(2);
  expect(result.current.currentProduct).toEqual(secondProduct);
});

test('main이 보낸 상태의 currentIndex가 null이면 현재 상품과 순서를 초기화한다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct],
      invalidProductRows: [],
      currentIndex: 0,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: false,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.currentOrder).toBe(0);
  expect(result.current.currentProduct).toBeUndefined();
});

test('main이 보낸 상태의 isPreparing을 그대로 알려준다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: true,
      isRunning: false,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.isPreparing).toBe(true);
});

test('main이 보낸 상태의 isPreparing이 false로 바뀌면 isPreparing도 false로 바뀐다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: true,
      isRunning: false,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.isPreparing).toBe(false);
});

test('main이 보낸 상태의 isRunning을 그대로 알려준다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [firstProduct],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: true,
      errorMessage: null,
      nextRunAt: null,
    });
  });

  expect(result.current.isRunning).toBe(true);
});

test('main이 보낸 상태의 errorMessage를 그대로 알려준다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: false,
      errorMessage: '네이버 로그인에 실패했습니다.',
      nextRunAt: null,
    });
  });

  expect(result.current.errorMessage).toBe('네이버 로그인에 실패했습니다.');
});

test('main이 보낸 상태의 nextRunAt을 그대로 알려준다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());

  await act(() => {
    emitUpdateState({
      targetProducts: [],
      invalidProductRows: [],
      currentIndex: null,
      isPreparing: false,
      isRunning: false,
      errorMessage: null,
      nextRunAt: 1700000000000,
    });
  });

  expect(result.current.nextRunAt).toBe(1700000000000);
});

test('main이 내용이 같은 상품을 다시 보내면 이전 상품 객체를 그대로 쓴다', async () => {
  const { result, act } = await renderHook(() => useTargetProductsUpdate());
  const state: UpdateState = {
    targetProducts: [firstProduct, secondProduct],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  };

  await act(() => {
    emitUpdateState(state);
  });

  const [prevFirstProduct, prevSecondProduct] = result.current.targetProducts;

  // IPC로 받은 것처럼 내용은 같고 참조만 다른 상태를 보낸다.
  await act(() => {
    emitUpdateState({ ...structuredClone(state), currentIndex: 0 });
  });

  expect(result.current.targetProducts[0]).toBe(prevFirstProduct);
  expect(result.current.targetProducts[1]).toBe(prevSecondProduct);
});
