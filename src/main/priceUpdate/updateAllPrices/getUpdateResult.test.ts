import { afterEach, expect, it, vi } from 'vitest';
import getUpdateResult from './getUpdateResult';
import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/getSellersInPuppeteer';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

afterEach(() => {
  vi.restoreAllMocks();
});

const updateTime = 1700000000000;

it('가격 수정에 성공하면 수정 결과를 그대로 반환한다', async () => {
  const completeUpdate = {
    status: 'complete',
    price: 39990,
    baseFee: 3000,
    time: updateTime,
  } as const;

  const result = await getUpdateResult(Promise.resolve(completeUpdate));

  expect(result).toEqual({ update: completeUpdate });
});

it('가격 수정에 실패하면 콘솔에 로깅하고 가장 바깥 에러의 메시지를 담은 error 상태를 반환한다', async () => {
  const error = new Error('네이버 상품 가격을 수정하지 못했습니다.', {
    cause: new Error('네이버 접근 토큰을 발급받지 못했습니다.'),
  });

  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  const { update, fatalError } = await getUpdateResult(Promise.reject(error));

  expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  expect(update).toEqual({
    status: 'error',
    message: '네이버 상품 가격을 수정하지 못했습니다.',
    time: updateTime,
  });
  expect(fatalError).toBeUndefined();
});

it('Error가 아닌 값이 던져지면 알 수 없는 에러 메시지를 담은 error 상태를 반환한다', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { update } = await getUpdateResult(Promise.reject('문자열 에러'));

  expect(update).toEqual({
    status: 'error',
    message: ERROR_MESSAGE.unknownError,
    time: updateTime,
  });
});

it('UnexpectedCatalogPageError가 나면 그 에러를 fatalError로 함께 반환한다', async () => {
  const error = new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked);
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { update, fatalError } = await getUpdateResult(Promise.reject(error));

  expect(update).toEqual({
    status: 'error',
    message: ERROR_MESSAGE.catalogBlocked,
    time: updateTime,
  });
  expect(fatalError).toBe(error);
});

it('cause로 감싼 UnexpectedCatalogPageError가 나면 원인 에러의 메시지를 담고 원인 에러를 fatalError로 반환한다', async () => {
  const cause = new UnexpectedCatalogPageError(ERROR_MESSAGE.catalogBlocked);
  const error = new Error(ERROR_MESSAGE.sellersFetchFailed, { cause });
  vi.spyOn(Date, 'now').mockReturnValue(updateTime);
  vi.spyOn(console, 'error').mockImplementation(() => {});

  const { update, fatalError } = await getUpdateResult(Promise.reject(error));

  expect(update).toEqual({
    status: 'error',
    message: ERROR_MESSAGE.catalogBlocked,
    time: updateTime,
  });
  expect(fatalError).toBe(cause);
});
