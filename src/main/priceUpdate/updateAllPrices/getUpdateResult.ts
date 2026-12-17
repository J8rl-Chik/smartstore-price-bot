import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/getSellersInPuppeteer';
import tryCatch from '../../../common/tryCatch';
import findErrorInCause from '../common/findErrorInCause';
import type { TargetProductUpdate } from '../../../common/types/product';

interface UpdateResult {
  update: TargetProductUpdate;
  fatalError?: UnexpectedCatalogPageError;
}

// 가격 수정이 실패하면 error 상태로 바꾸고, 순회를 멈춰야 하는 에러는 fatalError로 함께 반환한다.
const getUpdateResult = async (
  updatePromise: Promise<TargetProductUpdate>,
): Promise<UpdateResult> => {
  const { error, value: update } = await tryCatch(updatePromise);

  if (!error) {
    return { update };
  }

  console.error(error);

  const fatalError = findErrorInCause(error, UnexpectedCatalogPageError);

  return {
    fatalError,
    update: { status: 'error', message: (fatalError ?? error).message, time: Date.now() },
  };
};

export default getUpdateResult;
