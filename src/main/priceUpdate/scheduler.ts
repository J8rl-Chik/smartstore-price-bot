import type { WebContents } from 'electron';
import type { Settings } from '../../common/types/settings';

interface UpdateJobResult {
  isSucceeded: boolean;
  sendNextRunAt: (nextRunAt: number | null) => void;
}

export type UpdateJob = (settings: Settings, sender: WebContents) => Promise<UpdateJobResult>;

let updateJob: UpdateJob | null = null;
let isJobRunning = false;
let cancelScheduledRestart: (() => void) | null = null;

const scheduler = {
  addJob: (job: UpdateJob): void => {
    updateJob = job;
  },

  startJobWith: async (settings: Settings, sender: WebContents): Promise<void> => {
    // 실행 중이거나 재실행 대기 중이면 새로 시작하지 않는다.
    if (isJobRunning || cancelScheduledRestart !== null) {
      return;
    }

    if (updateJob === null) {
      throw new Error('scheduler에 실행할 작업이 등록되지 않았습니다.');
    }

    isJobRunning = true;

    try {
      const { isSucceeded, sendNextRunAt } = await updateJob(settings, sender);

      if (isSucceeded) {
        scheduleRestart(settings, sender, sendNextRunAt);
      }
    } catch (error) {
      console.error(error);
    } finally {
      isJobRunning = false;
    }
  },

  cancelRestart: async (): Promise<void> => {
    cancelScheduledRestart?.();
  },
};

const scheduleRestart = (
  settings: Settings,
  sender: WebContents,
  sendNextRunAt: UpdateJobResult['sendNextRunAt'],
): void => {
  if (settings.restartDelayMinutes === null) {
    return;
  }

  const delayMilliseconds = settings.restartDelayMinutes * 60 * 1000;

  const restartTimer = setTimeout(() => {
    cancelScheduledRestart = null;

    if (sender.isDestroyed()) {
      return;
    }

    void scheduler.startJobWith(settings, sender);
  }, delayMilliseconds);

  cancelScheduledRestart = () => {
    cancelScheduledRestart = null;

    clearTimeout(restartTimer);
    sendNextRunAt(null);
  };

  sendNextRunAt(Date.now() + delayMilliseconds);
};

export default scheduler;
