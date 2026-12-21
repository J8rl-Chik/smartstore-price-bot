import { expect, it } from 'vitest';
import parseExcludedSellerNames from './parseExcludedSellerNames';

it('제외 판매처 목록을 콤마 기준으로 분리하고 공백을 제거한다', () => {
  expect(parseExcludedSellerNames('판매처A, 판매처B,판매처C')).toEqual([
    '판매처A',
    '판매처B',
    '판매처C',
  ]);
});

it('제외 판매처가 없으면 빈 문자열 하나를 담은 배열을 반환한다', () => {
  expect(parseExcludedSellerNames('')).toEqual(['']);
});

it('마지막에 콤마가 남아있으면 끝에 빈 문자열이 추가된다', () => {
  expect(parseExcludedSellerNames('판매처A, 판매처B,판매처C, ')).toEqual([
    '판매처A',
    '판매처B',
    '판매처C',
    '',
  ]);
});

it('콤마가 없으면 그대로 판매처 이름으로 사용한다', () => {
  const excludedSellerName = '판매처A 판매처B';
  expect(parseExcludedSellerNames('판매처A 판매처B')).toEqual([excludedSellerName]);
});
