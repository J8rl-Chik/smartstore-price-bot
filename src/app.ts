import 'dotenv/config';

import getSaleProducts from './integrations/smartStore/getSaleProducts.js';
import getProductRows from './integrations/googleSheets/getProductRows.js';
import createPage from './integrations/puppeteer/createPage.js';
import getSellersInPuppeteer from './integrations/puppeteer/getSellersInPuppeteer.js';
import loginNaver from './integrations/puppeteer/loginNaver.js';
import updatePrice from './integrations/smartStore/updatePrice.js';
import delaySeconds from './utils/delaySeconds.js';
import delayMinutes from './utils/delayMinutes.js';
import validateEnv from './utils/validateEnv.js';
import shuffleArray from './utils/shuffleArray.js';
import findErrorInCause from './utils/findErrorInCause.js';
import { parseProductRow } from './domain/product/parseProductRow.js';
import {
  excludeNewlyRegisteredProducts,
  getOriginProductNo,
  getProductName,
} from './domain/product/saleProduct.js';
import filterExcludedSellers from './domain/seller/filterExcludedSellers.js';
import addVirtualPrice from './domain/price/addVirtualPrice.js';
import calculateTargetPrice from './domain/price/calculateTargetPrice.js';
import isPriceUpdateRequired from './domain/price/isPriceUpdateRequired.js';
import buildPriceWithDeliveryFee from './domain/delivery/buildPriceWithDeliveryFee.js';
import { UnexpectedCatalogPageError } from './integrations/puppeteer/validateCatalogPage.js';

// FIXME: 에러가 나면 프로그램이 종료되는지 확인되지 않았다. createPage와 분리할 필요가 있는지도 확인한다.
const createLoggedInPage = async (): ReturnType<typeof createPage> => {
  const { browser, page } = await createPage();

  await loginNaver(page, {
    naverId: validateEnv('NAVER_ID'),
    naverPassword: validateEnv('NAVER_PASSWORD'),
  });
  await delaySeconds(1);

  return { browser, page };
};

const start = async (): Promise<void> => {
  const myStoreName = validateEnv('SMART_STORE_NAME');
  const commerceAPICredentials = {
    clientId: validateEnv('CLIENT_ID'),
    clientSecret: validateEnv('CLIENT_SECRET'),
  };

  const googleSheetConfig = {
    sheetId: validateEnv('SHEET_ID'),
    sheetName: validateEnv('SHEET_NAME'),
    auth: { keyFile: 'config/googleSheetKey.json' },
  };

  while (true) {
    console.time('실행 시간');

    const saleProducts = shuffleArray(
      excludeNewlyRegisteredProducts(await getSaleProducts(commerceAPICredentials)),
    );

    // 변환에 성공한 행만 쓴다.
    const productRows = (await getProductRows(googleSheetConfig))
      .map(parseProductRow)
      .flatMap((result) => (result.status === 'ok' ? [result.productRow] : []));

    const { browser, page } = await createLoggedInPage();
    let productCount = 0;

    /**
     * 접속 제한을 피하려면 상품을 하나씩 기다려야 해서 고차 함수 대신 for...of를 쓴다.
     * (Airbnb 11.1 예외)
     */
    // eslint-disable-next-line no-restricted-syntax -- Airbnb 11.1 예외
    for (const saleProduct of saleProducts) {
      const productName = getProductName(saleProduct);
      const productRow = productRows.find(({ name }) => name === productName);

      if (!productRow) {
        continue;
      }

      productCount += 1;
      console.log(`${productCount}번째: ${productName}`);

      try {
        const sellers = await getSellersInPuppeteer(page, productRow.catalogURL, productName);

        // TODO: 판매처 목록 없으면 continue로 수정, else 제거.
        if (sellers.length === 0) {
          console.log(`${productName}: 가격 목록이 없습니다.`);
        } else {
          const currentMyStore = sellers.find(({ name }) => name === myStoreName);
          const sellerPrices = filterExcludedSellers(sellers, [
            ...productRow.excludedSellerNames,
            myStoreName,
          ]).map(({ price }) => price);

          const prices = addVirtualPrice(sellerPrices, productRow.virtualPrice);

          console.log(prices);

          const { freeDeliveryPrice, feeType, baseFee } = productRow;
          const targetPrice = calculateTargetPrice(prices, freeDeliveryPrice);

          if (isPriceUpdateRequired(currentMyStore, targetPrice, feeType)) {
            const { deliveryFee, salePrice } = buildPriceWithDeliveryFee(
              { feeType, baseFee },
              targetPrice,
            );

            const result = await updatePrice({
              commerceAPICredentials,
              deliveryFee,
              salePrice,
              productNo: getOriginProductNo(saleProduct),
            });

            if (Object.hasOwn(result, 'message')) {
              console.error(`${productName}: ${result.message}`);
            }
          }
        }
      } catch (error) {
        // getSellersInPuppeteer가 감싸 던지므로 cause까지 따라가 접속 제한인지 확인한다.
        if (findErrorInCause(error, UnexpectedCatalogPageError)) {
          throw error;
        }

        console.error(`${productName}: 처리 중 에러가 발생해 건너뜁니다.`, error);
      }

      await delaySeconds(10);
    }

    console.timeEnd('실행 시간');
    console.log(new Date().toLocaleString());

    await browser.close();
    await delayMinutes(5);
  }
};

await start();
