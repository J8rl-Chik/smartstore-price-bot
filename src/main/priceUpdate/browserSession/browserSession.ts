import { join } from 'node:path';
import { app } from 'electron';
import type { Browser, Page } from 'puppeteer';
import createPage from './createPage';
import loginNaver from './loginNaver/loginNaver';
import tryCatch from '../../../common/tryCatch';
import { BROWSER_WINDOW_BOUNDS } from '../../window/windowLayout';
import type { NaverAccount } from '../common/types/updateConfig';

let session: { browser: Browser; page: Page } | null = null;

export const isPageClosed = (page: Page): boolean => page.isClosed() || !page.browser().connected;

export const getLoggedInPage = async (naverAccount: NaverAccount): Promise<Page> => {
  if (!session || isPageClosed(session.page)) {
    const { browser, page } = await createPage(
      join(app.getPath('userData'), 'chrome-profile'),
      BROWSER_WINDOW_BOUNDS,
    );

    const { error } = await tryCatch(loginNaver(page, naverAccount));

    if (error) {
      await browser.close();
      throw error;
    }

    session = { browser, page };
  }

  return session.page;
};

export const closeBrowser = async (): Promise<void> => {
  if (session?.browser.connected) {
    await session.browser.close();
  }

  session = null;
};
