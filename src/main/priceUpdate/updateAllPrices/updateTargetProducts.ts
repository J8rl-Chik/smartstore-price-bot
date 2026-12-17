import delaySeconds from '../common/functions/delaySeconds';
import createUpdateConfig from '../createUpdateConfig';
import fetchTargetProducts from '../fetchTargetProducts/fetchTargetProducts';
import createRequestPriceUpdate from '../createRequestPriceUpdate/createRequestPriceUpdate';
import updateTargetProductPrice from './updateTargetProductPrice';
import getUpdateResult from './getUpdateResult';
import { getLoggedInPage, isPageClosed } from '../browserSession/browserSession';
import type { SendState } from '../../ipc/createStateSender';
import type { Settings } from '../../../common/types/settings';

const updateTargetProducts = async (settings: Settings, sendState: SendState): Promise<void> => {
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

    const { update, fatalError } = await getUpdateResult(
      updateTargetProductPrice(page, targetProduct, settings.storeName, requestPriceUpdate),
    );

    sendState((state) => ({
      targetProducts: state.targetProducts.map((product, productIndex) =>
        productIndex === index ? { ...product, update } : product,
      ),
    }));

    if (fatalError) {
      throw fatalError;
    }

    if (isPageClosed(page)) {
      break;
    }

    await delaySeconds(settings.productDelaySeconds);
  }
};

export default updateTargetProducts;
