import { describe, expect, it } from 'vitest';
import parseCell, { collectErrorMessages } from './parseCell';

describe('parseCell', () => {
  it('변환에 성공하면 결과를 value로, errorMessage는 null로 반환한다', () => {
    expect(parseCell('virtualPrice', () => 1_000)).toEqual({ value: 1_000, errorMessage: null });
  });

  it('변환에 실패하면 value는 undefined, errorMessage는 칸 이름을 붙인 에러 메시지로 반환한다', () => {
    expect(
      parseCell('productPrice', () => {
        throw new Error('변환 실패');
      }),
    ).toEqual({ value: undefined, errorMessage: 'productPrice: 변환 실패' });
  });

  it('Error가 아닌 값을 던지면 문자열로 바꿔 에러 메시지를 만든다', () => {
    const { errorMessage } = parseCell('baseFee', () => {
      throw '변환 실패';
    });

    expect(errorMessage).toBe('baseFee: 변환 실패');
  });
});

describe('collectErrorMessages', () => {
  it('실패한 칸의 에러 메시지만 넘긴 순서대로 모은다', () => {
    const errorMessages = collectErrorMessages(
      { value: undefined, errorMessage: 'productPrice: 변환 실패' },
      { value: 1_000, errorMessage: null },
      { value: undefined, errorMessage: 'baseFee: 변환 실패' },
    );

    expect(errorMessages).toEqual(['productPrice: 변환 실패', 'baseFee: 변환 실패']);
  });

  it('실패한 칸이 없으면 빈 배열을 반환한다', () => {
    expect(collectErrorMessages({ value: 1_000, errorMessage: null })).toEqual([]);
  });
});
