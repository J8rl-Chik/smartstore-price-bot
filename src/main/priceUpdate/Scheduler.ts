export interface JobResult {
  isSucceeded: boolean;
  notifyRestartTime: (restartTime: number | null) => void;
}

type Job = () => Promise<JobResult>;

let isJobRunning = false;
let cancelScheduledRestart: (() => void) | null = null;

const Scheduler = {
  startJob: async (job: Job, restartDelayMinutes: number | null): Promise<void> => {
    // 실행 중이거나 재실행 대기 중이면 새로 시작하지 않는다.
    if (isJobRunning || cancelScheduledRestart !== null) {
      return;
    }

    isJobRunning = true;

    try {
      const { isSucceeded, notifyRestartTime } = await job();

      if (isSucceeded && restartDelayMinutes !== null) {
        const restartTime = scheduleRestart(job, restartDelayMinutes, () =>
          notifyRestartTime(null),
        );

        notifyRestartTime(restartTime);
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

const scheduleRestart = (job: Job, restartDelayMinutes: number, onCancel: () => void): number => {
  const delayMilliseconds = restartDelayMinutes * 60 * 1000;

  const restartTimer = setTimeout(() => {
    cancelScheduledRestart = null;

    void Scheduler.startJob(job, restartDelayMinutes);
  }, delayMilliseconds);

  cancelScheduledRestart = () => {
    cancelScheduledRestart = null;

    clearTimeout(restartTimer);
    onCancel();
  };

  return Date.now() + delayMilliseconds;
};

export default Scheduler;
