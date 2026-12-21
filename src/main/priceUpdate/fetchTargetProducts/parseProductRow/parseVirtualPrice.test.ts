import { expect, it } from 'vitest';
import parseVirtualPrice from './parseVirtualPrice';
import ERROR_MESSAGE from '../../../../common/ERROR_MESSAGE';

it('virtualPrice가 빈 문자열("")이면 null을 반환한다.', () => {
  expect(parseVirtualPrice('')).toBeNull();
});

it('virtualPrice가 "10"이면 10을 반환한다', () => {
  expect(parseVirtualPrice('10')).toBe(10);
});

it('virtualPrice가 "20"(10의 배수)이면 20을 반환한다.', () => {
  expect(parseVirtualPrice('20')).toBe(20);
});

it('virtualPrice가 "0"이면 에러를 던진다', () => {
  expect(() => parseVirtualPrice('0')).toThrow(`${ERROR_MESSAGE.priceNotPositive} (krw: 0)`);
});

it('virtualPrice가 숫자로 변환할 수 없는 값이면 에러를 던진다', () => {
  expect(() => parseVirtualPrice('가격 미정')).toThrow(
    `${ERROR_MESSAGE.priceNotNumber} (krw: 가격 미정)`,
  );
});
