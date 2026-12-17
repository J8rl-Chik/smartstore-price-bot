import type { WebContents } from 'electron';
import { UnexpectedCatalogPageError } from '../getSellersInPuppeteer/validateCatalogPage';
import delaySeconds from '../common/delaySeconds';
import tryCatch from '../../../common/tryCatch';
import findErrorInCause from '../common/findErrorInCause';
import createUpdateConfig from '../createUpdateConfig';
import fetchTargetProducts from '../fetchTargetProducts/fetchTargetProducts';
import createRequestPriceUpdate from '../createRequestPriceUpdate/createRequestPriceUpdate';
import updateTargetProductPrice from './updateTargetProductPrice';
import createStateSender, { type StateSender } from '../../ipc/createStateSender';
import { closeBrowser, getLoggedInPage, isPageClosed } from '../browserSession/browserSession';
import type { JobResult } from '../scheduler';
import type { Settings } from '../../../common/types/settings';

// 상품 전체의 가격을 한 번 수정한다. 실패해도 throw하지 않고 errorMessage를 담은 끝난 상태를 보낸다.
const updateAllPrices = async (settings: Settings, sender: WebContents): Promise<JobResult> => {
  const stateSender = createStateSender(sender);
  const { sendState } = stateSender;
  const notifyRestartTime = (restartTime: number | null): void =>
    sendState({ nextRunAt: restartTime });

  // 재실행을 기다리는 동안 창이 닫혔으면 상태를 보낼 곳이 없으므로 수정하지 않는다.
  if (sender.isDestroyed()) {
    return { notifyRestartTime, isSucceeded: false };
  }

  sendState({ isPreparing: true });

  const { error } = await tryCatch(updateTargetProducts(settings, stateSender));

  if (error) {
    console.error(error);
  }

  const { error: closeError } = await tryCatch(closeBrowser());

  if (closeError) {
    console.error(closeError);
  }

  sendState({
    errorMessage: error?.message ?? null,
    currentIndex: null,
    isPreparing: false,
    isRunning: false,
  });

  return { notifyRestartTime, isSucceeded: error === null };
};

const updateTargetProducts = async (
  settings: Settings,
  { sendState, sendUpdate }: StateSender,
): Promise<void> => {
  const { naverAccount, commerceAPICredentials, googleSheetConfig } =
    await createUpdateConfig(settings);

  const { targetProducts, invalidProductRows } = await fetchTargetProducts(
    commerceAPICredentials,
    googleSheetConfig,
  );

  if (targetProducts.length === 0) {
    sendState({ invalidProductRows });

    return;
  }

  const page = await getLoggedInPage(naverAccount);

  sendState({
    invalidProductRows,
    targetProducts: targetProducts.map((targetProduct) => ({
      ...targetProduct,
      update: { status: 'wait' },
    })),
    currentIndex: null,
    isPreparing: false,
    isRunning: true,
  });

  const requestPriceUpdate = createRequestPriceUpdate({
    commerceAPICredentials,
    isDryRun: settings.isDryRun,
  });

  // eslint-disable-next-line no-restricted-syntax -- Airbnb 11.1 예외
  for (const [index, targetProduct] of targetProducts.entries()) {
    sendState({ currentIndex: index });

    const { error, value: update } = await tryCatch(
      updateTargetProductPrice(page, targetProduct, settings.storeName, requestPriceUpdate),
    );

    if (error) {
      console.error(error);
    }

    const fatalError = findErrorInCause(error, UnexpectedCatalogPageError);

    sendUpdate(
      index,
      error
        ? { status: 'error', message: (fatalError ?? error).message, time: Date.now() }
        : update,
    );

    if (fatalError) {
      throw fatalError;
    }

    if (isPageClosed(page)) {
      break;
    }

    await delaySeconds(settings.productDelaySeconds);
  }
};

export default updateAllPrices;
