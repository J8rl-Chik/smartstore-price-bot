import type { WebContents } from 'electron';
import tryCatch from '../../../common/tryCatch';
import updateTargetProducts from './updateTargetProducts';
import createStateSender from '../../ipc/createStateSender';
import { closeBrowser } from '../browserSession/browserSession';
import type { JobResult } from '../Scheduler';
import type { Settings } from '../../../common/types/settings';

const updateAllPrices = async (settings: Settings, sender: WebContents): Promise<JobResult> => {
  const sendState = createStateSender(sender);
  const notifyRestartTime = (restartTime: number | null): void =>
    sendState({ nextRunAt: restartTime });

  if (sender.isDestroyed()) {
    return { notifyRestartTime, isSucceeded: false };
  }

  sendState({ isPreparing: true });

  const { error } = await tryCatch(updateTargetProducts(settings, sendState));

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
