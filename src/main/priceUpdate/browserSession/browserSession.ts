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
    // 설치 폴더는 업데이트 때 지워질 수 있어, 로그인 쿠키가 남도록 userData에 프로필을 둔다.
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
  // 사용자가 창을 닫아 연결이 끊긴 브라우저는 close()가 실패할 수 있다.
  if (session?.browser.connected) {
    await session.browser.close();
  }

  session = null;
};
