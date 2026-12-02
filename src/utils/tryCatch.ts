import { ERROR_MESSAGE } from '../domain/error/errorMessage.js';

type TryCatchResult<T> = { error: Error; value: null } | { error: null; value: T };

// Promise의 결과를 { error, value } 형태로 바꿔, 호출하는 쪽이 try/catch 없이 분기할 수 있게 한다.
const tryCatch = async <T>(promise: Promise<T>): Promise<TryCatchResult<T>> => {
  try {
    return { error: null, value: await promise };
  } catch (error) {
    // Error가 아닌 값이 던져져도 호출하는 쪽이 message를 읽을 수 있도록 Error로 감싸고, 원래 값은 cause로 남긴다.
    return {
      error:
        error instanceof Error ? error : new Error(ERROR_MESSAGE.UNKNOWN_ERROR, { cause: error }),
      value: null,
    };
  }
};

export default tryCatch;
