import { describe, expect, it } from 'vitest';
import checkSmartStoreAPISucceeded from './checkSmartStoreAPISucceeded.js';
import ERROR_MESSAGE from '../../domain/error/ERROR_MESSAGE.js';

describe('checkSmartStoreAPISucceeded', () => {
  it('message가 없으면 통과한다(에러를 던지지 않는다)', () => {
    expect(() => checkSmartStoreAPISucceeded({ access_token: 'token-abc' })).not.toThrow();
  });

  it('message가 있으면 API 실패 메시지 뒤에 그 메시지를 붙여 에러를 던진다', () => {
    expect(() => checkSmartStoreAPISucceeded({ message: '유효하지 않은 요청입니다.' })).toThrow(
      `${ERROR_MESSAGE.SMART_STORE_API_FAILED} (message: 유효하지 않은 요청입니다.)`,
    );
  });

  it('message가 빈 문자열이면 실패로 보지 않는다', () => {
    expect(() => checkSmartStoreAPISucceeded({ message: '' })).not.toThrow();
  });
});
