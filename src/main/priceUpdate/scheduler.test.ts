import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type scheduler from './scheduler';
import type { JobResult } from './scheduler';

const mockJob = vi.fn<() => Promise<JobResult>>();
const mockNotifyRestartTime = vi.fn();

let freshScheduler: typeof scheduler;

// scheduler의 상태는 모듈에 남으므로, 앞 테스트의 잠금과 예약이 이어지지 않도록 매번 모듈을 새로 불러온다.
beforeEach(async () => {
  vi.resetModules();
  ({ default: freshScheduler } = await import('./scheduler'));

  mockJob.mockResolvedValue({ isSucceeded: true, notifyRestartTime: mockNotifyRestartTime });
});

afterEach(() => {
  vi.restoreAllMocks();
  mockJob.mockReset();
  mockNotifyRestartTime.mockReset();
});

it('받은 작업을 실행한다', async () => {
  await freshScheduler.startJob(mockJob, null);

  expect(mockJob).toHaveBeenCalledOnce();
});

it('작업이 도는 중에 다시 호출되면 새로 실행하지 않는다', async () => {
  mockJob.mockReturnValue(new Promise(() => {}));

  void freshScheduler.startJob(mockJob, null);
  await freshScheduler.startJob(mockJob, null);

  expect(mockJob).toHaveBeenCalledOnce();
});

it('작업이 끝나면 다시 호출했을 때 새로 실행한다', async () => {
  await freshScheduler.startJob(mockJob, null);
  await freshScheduler.startJob(mockJob, null);

  expect(mockJob).toHaveBeenCalledTimes(2);
});

it('작업이 에러를 던지면 콘솔에 로깅하고, 다시 호출했을 때 새로 실행한다', async () => {
  const error = new Error('작업 실패');
  mockJob.mockRejectedValueOnce(error);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await freshScheduler.startJob(mockJob, null);
  await freshScheduler.startJob(mockJob, null);

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  expect(mockJob).toHaveBeenCalledTimes(2);
});

describe('재실행 간격을 넘겨 시작하면', () => {
  const restartDelayMinutes = 30;
  const restartDelayMilliseconds = restartDelayMinutes * 60 * 1000;
  const startTime = 1700000000000;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(startTime);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('작업이 끝나면 재실행 시각을 보낸다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);

    expect(mockNotifyRestartTime).toHaveBeenCalledOnce();
    expect(mockNotifyRestartTime).toHaveBeenCalledWith(startTime + restartDelayMilliseconds);
  });

  it('간격이 지나기 전에는 다시 실행하지 않는다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds - 1);

    expect(mockJob).toHaveBeenCalledOnce();
  });

  it('간격이 지나면 같은 작업을 다시 실행한다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockJob).toHaveBeenCalledTimes(2);
  });

  it('다시 실행한 작업도 성공하면 재실행을 다시 예약한다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockNotifyRestartTime).toHaveBeenLastCalledWith(
      startTime + restartDelayMilliseconds * 2,
    );
  });

  it('다시 실행한 작업이 에러를 던지면 콘솔에 로깅한다', async () => {
    const error = new Error('작업 실패');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    mockJob.mockRejectedValueOnce(error);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  });

  it('작업이 실패로 끝나면 재실행을 예약하지 않는다', async () => {
    mockJob.mockResolvedValue({ isSucceeded: false, notifyRestartTime: mockNotifyRestartTime });

    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockNotifyRestartTime).not.toHaveBeenCalled();
    expect(mockJob).toHaveBeenCalledOnce();
  });

  it('간격이 null이면 재실행을 예약하지 않는다', async () => {
    await freshScheduler.startJob(mockJob, null);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockNotifyRestartTime).not.toHaveBeenCalled();
    expect(mockJob).toHaveBeenCalledOnce();
  });

  it('재실행을 기다리는 중에 다시 호출되면 새로 실행하지 않는다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await freshScheduler.startJob(mockJob, restartDelayMinutes);

    expect(mockJob).toHaveBeenCalledOnce();
  });

  it('cancelRestart하면 재실행 시각을 지우고 다시 실행하지 않는다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await freshScheduler.cancelRestart();
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockNotifyRestartTime).toHaveBeenLastCalledWith(null);
    expect(mockJob).toHaveBeenCalledOnce();
  });

  it('cancelRestart한 뒤에 호출하면 기다리지 않고 새로 실행한다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    await freshScheduler.cancelRestart();
    await freshScheduler.startJob(mockJob, restartDelayMinutes);

    expect(mockJob).toHaveBeenCalledTimes(2);
  });

  it('cancelRestart를 두 번 호출해도 재실행 시각은 한 번만 지운다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    mockNotifyRestartTime.mockClear();
    await freshScheduler.cancelRestart();
    await freshScheduler.cancelRestart();

    expect(mockNotifyRestartTime).toHaveBeenCalledOnce();
  });

  it('다시 실행하는 중에 cancelRestart하면 재실행 시각을 지우지 않는다', async () => {
    await freshScheduler.startJob(mockJob, restartDelayMinutes);
    mockJob.mockReturnValue(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);
    await freshScheduler.cancelRestart();

    expect(mockNotifyRestartTime).not.toHaveBeenCalledWith(null);
  });
});
