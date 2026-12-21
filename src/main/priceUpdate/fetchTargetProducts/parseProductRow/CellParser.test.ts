import { beforeEach, expect, it } from 'vitest';
import CellParser from './CellParser';

beforeEach(() => {
  CellParser.resetErrorMessages();
});

it('변환에 성공하면 결과를 반환하고 에러 메시지를 쌓지 않는다', () => {
  expect(CellParser.parseCell('virtualPrice', () => 1_000)).toBe(1_000);
  expect(CellParser.getErrorMessages()).toEqual([]);
});

it('변환에 실패하면 undefined를 반환하고 칸 이름을 붙인 에러 메시지를 쌓는다', () => {
  const value = CellParser.parseCell('productPrice', () => {
    throw new Error('변환 실패');
  });

  expect(value).toBeUndefined();
  expect(CellParser.getErrorMessages()).toEqual(['productPrice: 변환 실패']);
});

it('Error가 아닌 값을 던지면 문자열로 바꿔 에러 메시지를 만든다', () => {
  CellParser.parseCell('baseFee', () => {
    throw '변환 실패';
  });

  expect(CellParser.getErrorMessages()).toEqual(['baseFee: 변환 실패']);
});

it('실패한 칸의 에러 메시지만 변환한 순서대로 쌓는다', () => {
  CellParser.parseCell('productPrice', () => {
    throw new Error('변환 실패');
  });
  CellParser.parseCell('virtualPrice', () => 1_000);
  CellParser.parseCell('baseFee', () => {
    throw new Error('변환 실패');
  });

  expect(CellParser.getErrorMessages()).toEqual(['productPrice: 변환 실패', 'baseFee: 변환 실패']);
});

it('resetErrorMessages를 호출하면 쌓인 에러 메시지를 비운다', () => {
  CellParser.parseCell('baseFee', () => {
    throw new Error('변환 실패');
  });

  CellParser.resetErrorMessages();

  expect(CellParser.getErrorMessages()).toEqual([]);
});

it('getErrorMessages가 반환한 배열을 고쳐도 쌓인 에러 메시지는 바뀌지 않는다', () => {
  CellParser.getErrorMessages().push('baseFee: 변환 실패');

  expect(CellParser.getErrorMessages()).toEqual([]);
});
