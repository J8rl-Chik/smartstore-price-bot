import type { WebContents } from 'electron';
import type { UpdateState } from '../../common/types/product';
import { UPDATE_STATE_CHANNEL } from '../../common/ipc/ipcChannel';

type NextState = Partial<UpdateState>;

export type SendState = (nextState: NextState | ((state: UpdateState) => NextState)) => void;

const initialState: UpdateState = {
  targetProducts: [],
  invalidProductRows: [],
  currentIndex: null,
  isPreparing: false,
  isRunning: false,
  errorMessage: null,
  nextRunAt: null,
};

/**
 * 요청한 창(sender)으로 상태를 보내는 함수를 만든다.
 * 순회를 시작할 때마다 새로 만들어, 상태는 빈 초기 상태에서 시작하고 그 순회를 시작한 창에만 보낸다.
 * 이전 순회의 결과는 여기서 이어받지 않는다.
 */
const createStateSender = (sender: WebContents): SendState => {
  let state = initialState;

  /**
   * 바뀐 값만 state에 덮어쓰고, 덮어쓴 상태 전체를 updateState 채널로 보낸다.
   * renderer는 상태를 받은 그대로 저장하므로 바뀐 값만이 아니라 상태 전체를 보낸다.
   * 마지막으로 보낸 상태를 바탕으로 바꿀 때는 값 대신 함수를 넘긴다.
   */
  return (nextState) => {
    state = { ...state, ...(typeof nextState === 'function' ? nextState(state) : nextState) };

    sender.send(UPDATE_STATE_CHANNEL, state);
  };
};

export default createStateSender;
