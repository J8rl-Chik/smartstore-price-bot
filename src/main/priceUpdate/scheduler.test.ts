import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WebContents } from 'electron';
import type scheduler from './scheduler';
import type { UpdateJob } from './scheduler';
import type { Settings } from '../../common/types/settings';

const mockUpdateJob = vi.fn<UpdateJob>();
const mockSendNextRunAt = vi.fn();
const mockIsDestroyed = vi.fn();

let freshScheduler: typeof scheduler;

// scheduler의 상태는 모듈에 남으므로, 앞 테스트의 잠금과 예약이 이어지지 않도록 매번 모듈을 새로 불러온다.
beforeEach(async () => {
  vi.resetModules();
  ({ default: freshScheduler } = await import('./scheduler'));

  mockUpdateJob.mockResolvedValue({ isSucceeded: true, sendNextRunAt: mockSendNextRunAt });
  freshScheduler.addJob(mockUpdateJob);
});

afterEach(() => {
  vi.restoreAllMocks();
  mockUpdateJob.mockReset();
  mockSendNextRunAt.mockReset();
  mockIsDestroyed.mockReset();
});

// scheduler가 읽는 재실행 간격만 가진 설정
const settings = { restartDelayMinutes: null } as Settings;

// 창이 닫혔는지 확인하는 isDestroyed만 가진 가짜 sender
const fakeSender = { isDestroyed: mockIsDestroyed } as unknown as WebContents;

it('받은 설정과 요청한 창(sender)으로 작업을 실행한다', async () => {
  await freshScheduler.startJobWith(settings, fakeSender);

  expect(mockUpdateJob).toHaveBeenCalledOnce();
  expect(mockUpdateJob).toHaveBeenCalledWith(settings, fakeSender);
});

it('작업이 도는 중에 다시 호출되면 새로 실행하지 않는다', async () => {
  mockUpdateJob.mockReturnValue(new Promise(() => {}));

  voidfreshScheduler.startJobWith(settings, fakeSender);
  await freshScheduler.startJobWith(settings, fakeSender);

  expect(mockUpdateJob).toHaveBeenCalledOnce();
});

it('작업이 끝나면 다시 호출했을 때 새로 실행한다', async () => {
  await freshScheduler.startJobWith(settings, fakeSender);
  await freshScheduler.startJobWith(settings, fakeSender);

  expect(mockUpdateJob).toHaveBeenCalledTimes(2);
});

it('작업이 에러를 던지면 콘솔에 로깅하고, 다시 호출했을 때 새로 실행한다', async () => {
  const error = new Error('Object has been destroyed');
  mockUpdateJob.mockRejectedValueOnce(error);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  await freshScheduler.startJobWith(settings, fakeSender);
  await freshScheduler.startJobWith(settings, fakeSender);

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  expect(mockUpdateJob).toHaveBeenCalledTimes(2);
});

it('작업을 등록하지 않고 시작하면 에러를 던진다', async () => {
  vi.resetModules();
  const { default: emptyScheduler } = await import('./scheduler');

  await expect(emptyScheduler.startJobWith(settings, fakeSender)).rejects.toThrow(
    'scheduler에 실행할 작업이 등록되지 않았습니다.',
  );
});

describe('재실행 간격을 넘겨 시작하면', () => {
  const restartDelayMinutes = 30;
  const restartDelayMilliseconds = restartDelayMinutes * 60 * 1000;
  const repeatedSettings = { ...settings, restartDelayMinutes };
  const startTime = 1700000000000;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(startTime);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('작업이 끝나면 재실행 시각을 보낸다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);

    expect(mockSendNextRunAt).toHaveBeenCalledOnce();
    expect(mockSendNextRunAt).toHaveBeenCalledWith(startTime + restartDelayMilliseconds);
  });

  it('간격이 지나기 전에는 다시 실행하지 않는다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds - 1);

    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('간격이 지나면 처음 받은 설정과 창으로 다시 실행한다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockUpdateJob).toHaveBeenCalledTimes(2);
    expect(mockUpdateJob).toHaveBeenLastCalledWith(repeatedSettings, fakeSender);
  });

  it('다시 실행한 작업도 성공하면 재실행을 다시 예약한다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockSendNextRunAt).toHaveBeenLastCalledWith(startTime + restartDelayMilliseconds * 2);
  });

  it('다시 실행한 작업이 에러를 던지면 콘솔에 로깅한다', async () => {
    const error = new Error('Object has been destroyed');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    mockUpdateJob.mockRejectedValueOnce(error);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  });

  it('작업이 실패로 끝나면 재실행을 예약하지 않는다', async () => {
    mockUpdateJob.mockResolvedValue({ isSucceeded: false, sendNextRunAt: mockSendNextRunAt });

    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockSendNextRunAt).not.toHaveBeenCalled();
    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('간격이 null이면 재실행을 예약하지 않는다', async () => {
    await freshScheduler.startJobWith(settings, fakeSender);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockSendNextRunAt).not.toHaveBeenCalled();
    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('재실행을 기다리는 중에 다시 호출되면 새로 실행하지 않는다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);

    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('기다리는 동안 창이 닫히면 다시 실행하지 않는다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    mockIsDestroyed.mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('cancelRestart하면 재실행 시각을 지우고 다시 실행하지 않는다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await freshScheduler.cancelRestart();
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);

    expect(mockSendNextRunAt).toHaveBeenLastCalledWith(null);
    expect(mockUpdateJob).toHaveBeenCalledOnce();
  });

  it('cancelRestart한 뒤에 호출하면 기다리지 않고 새로 실행한다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    await freshScheduler.cancelRestart();
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);

    expect(mockUpdateJob).toHaveBeenCalledTimes(2);
  });

  it('cancelRestart를 두 번 호출해도 재실행 시각은 한 번만 지운다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    mockSendNextRunAt.mockClear();
    await freshScheduler.cancelRestart();
    await freshScheduler.cancelRestart();

    expect(mockSendNextRunAt).toHaveBeenCalledOnce();
  });

  it('다시 실행하는 중에 cancelRestart하면 재실행 시각을 지우지 않는다', async () => {
    await freshScheduler.startJobWith(repeatedSettings, fakeSender);
    mockUpdateJob.mockReturnValue(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(restartDelayMilliseconds);
    await freshScheduler.cancelRestart();

    expect(mockSendNextRunAt).not.toHaveBeenCalledWith(null);
  });
});
