import { afterEach, describe, expect, it, vi } from 'vitest';
import getRequiredEnv from './getRequiredEnv';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

describe('getRequiredEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const key = 'TEST_KEY';
  const value = 'GET_REQUIRED_ENV_TEST_KEY';

  it('환경 변수 값이 있으면 그대로 반환한다', () => {
    vi.stubEnv(key, value);

    expect(getRequiredEnv(key)).toBe(value);
  });

  it('환경 변수가 설정되지 않았으면 키 이름을 포함한 에러를 던진다', () => {
    expect(() => getRequiredEnv(key)).toThrow(`${ERROR_MESSAGE.envNotSet} (key: ${key})`);
  });

  it('환경 변수가 빈 문자열이면 에러를 던진다', () => {
    vi.stubEnv(key, '');

    expect(() => getRequiredEnv(key)).toThrow(`${ERROR_MESSAGE.envNotSet} (key: ${key})`);
  });
});
