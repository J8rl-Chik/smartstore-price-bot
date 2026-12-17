import { afterEach, expect, it, vi } from 'vitest';
import type { WebContents } from 'electron';
import createStateSender from './createStateSender';
import type { TargetProductWithUpdate, UpdateState } from '../../common/types/product';

const mockSend = vi.fn();

// 상태를 보내는 send만 가진 가짜 sender
const fakeSender = { send: mockSend } as unknown as WebContents;

afterEach(() => {
  mockSend.mockReset();
});

const getSentStates = (): UpdateState[] => mockSend.mock.calls.map(([, state]) => state);

it('만들 때 넘긴 sender의 updateState 채널로 상태를 보낸다', () => {
  const sendState = createStateSender(fakeSender);

  sendState({});

  expect(mockSend).toHaveBeenCalledWith('updateState', expect.any(Object));
});

it('처음 호출하면 빈 초기 상태에 넘긴 값만 덮어쓴 상태 전체를 보낸다', () => {
  const sendState = createStateSender(fakeSender);

  sendState({ isPreparing: true });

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

const productA: TargetProductWithUpdate = {
  name: '상품A',
  originProductNo: 111,
  store: { salePrice: 45000, stockQuantity: 10, deliveryFee: 3000 },
  sheet: {
    catalogURL: 'https://search.shopping.naver.com/catalog/111',
    virtualPrice: 44000,
    freeDeliveryPrice: 40000,
    productPrice: 30000,
    excludedSellerNames: ['제외 스토어'],
    delivery: { feeType: '유료', baseFee: 3000 },
  },
  update: { status: 'wait' },
};

it('넘기지 않은 값은 이전에 보낸 상태의 값으로 유지한다', () => {
  const sendState = createStateSender(fakeSender);

  sendState({ targetProducts: [productA], isRunning: true });
  sendState({ currentIndex: 0 });

  expect(getSentStates().at(-1)).toEqual({
    targetProducts: [productA],
    invalidProductRows: [],
    currentIndex: 0,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('이전에 보낸 상태 객체를 바꾸지 않는다', () => {
  const sendState = createStateSender(fakeSender);

  sendState({ isRunning: true });
  sendState({ isRunning: false });

  const [firstState] = getSentStates();

  expect(firstState.isRunning).toBe(true);
});

it('새로 만들면 이전에 만든 sender의 상태를 이어받지 않고 빈 초기 상태에서 시작한다', () => {
  createStateSender(fakeSender)({ targetProducts: [productA], isRunning: true });

  createStateSender(fakeSender)({ isPreparing: true });

  expect(getSentStates().at(-1)).toEqual({
    targetProducts: [],
    invalidProductRows: [],
    currentIndex: null,
    isPreparing: true,
    isRunning: false,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('함수를 넘기면 마지막으로 보낸 상태를 인자로 호출한다', () => {
  const sendState = createStateSender(fakeSender);
  const createNextState = vi.fn().mockReturnValue({});

  sendState({ targetProducts: [productA], isRunning: true });
  sendState({ currentIndex: 0 });
  sendState(createNextState);

  expect(createNextState).toHaveBeenCalledWith({
    targetProducts: [productA],
    invalidProductRows: [],
    currentIndex: 0,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  });
});

it('함수를 넘기면 함수가 반환한 값만 덮어쓰고 나머지는 유지한 상태를 보낸다', () => {
  const sendState = createStateSender(fakeSender);

  sendState({ targetProducts: [productA], isRunning: true });
  sendState(() => ({ currentIndex: 0 }));

  expect(getSentStates().at(-1)).toEqual({
    targetProducts: [productA],
    invalidProductRows: [],
    currentIndex: 0,
    isPreparing: false,
    isRunning: true,
    errorMessage: null,
    nextRunAt: null,
  });
});
