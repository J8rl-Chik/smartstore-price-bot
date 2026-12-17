import type { WebContents } from 'electron';
import tryCatch from '../../../common/tryCatch';
import updateTargetProducts from './updateTargetProducts';
import createStateSender from '../../ipc/createStateSender';
import { closeBrowser } from '../browserSession/browserSession';
import type { JobResult } from '../scheduler';
import type { Settings } from '../../../common/types/settings';

// 상품 전체의 가격을 한 번 수정한다. 실패해도 throw하지 않고 errorMessage를 담은 끝난 상태를 보낸다.
const updateAllPrices = async (settings: Settings, sender: WebContents): Promise<JobResult> => {
  const stateSender = createStateSender(sender);
  const { sendState } = stateSender;
  const notifyRestartTime = (restartTime: number | null): void =>
    sendState({ nextRunAt: restartTime });

  // 재실행을 기다리는 동안 창이 닫혔으면 상태를 보낼 곳이 없으므로 수정하지 않는다.
  if (sender.isDestroyed()) {
    return { notifyRestartTime, isSucceeded: false };
  }

  sendState({ isPreparing: true });

  const { error } = await tryCatch(updateTargetProducts(settings, stateSender));

  if (error) {
    console.error(error);
  }

  const { error: closeError } = await tryCatch(closeBrowser());

  if (closeError) {
    console.error(closeError);
  }

  sendState({
    errorMessage: error?.message ?? null,
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
  });

  return { notifyRestartTime, isSucceeded: error === null };
};

export default updateAllPrices;
