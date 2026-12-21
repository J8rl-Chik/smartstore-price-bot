import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/getSellersInPuppeteer';
import tryCatch from '../../../common/tryCatch';
import findErrorInCause from './findErrorInCause';
import type { TargetProductUpdate } from '../../../common/types/product';

interface UpdateResult {
  update: TargetProductUpdate;
  fatalError?: UnexpectedCatalogPageError;
}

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
