import puppeteerExtra, { type PuppeteerExtra } from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import type { Browser, Page, WindowBounds } from 'puppeteer';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';

interface BrowserPage {
  browser: Browser;
  page: Page;
}

const puppeteer = puppeteerExtra as unknown as PuppeteerExtra;
const stealth = StealthPlugin();

/**
 * 기본 언어가 영어로 설정되기 때문에,
 * 서버가 받는 Accept-Language와 navigator.languages를 한국어로 일치시키기 위해 두 설정을 제거한다.
 */
stealth.enabledEvasions.delete('user-agent-override');
stealth.enabledEvasions.delete('navigator.languages');

// use()는 중복 등록을 걸러내지 않아, 프로세스당 한 번만 등록하도록 모듈 최상위에 둔다.
puppeteer.use(stealth);

const createPage = async (
  userDataDir = 'config/userData',
  windowBounds?: WindowBounds,
): Promise<BrowserPage> => {
  try {
    const browser = await puppeteer.launch({
      userDataDir,
      headless: false,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',

      /**
       * Puppeteer와 Chrome의 원격 디버깅(CDP) 통신을 localhost 포트 대신 프로세스 파이프로 연결한다.
       * 포트로 열면 같은 PC의 다른 프로그램도 접속해 로그인된 브라우저를 조종하고 네이버 쿠키를 읽을 수 있다.
       * 파이프는 Chrome을 띄운 이 프로세스만 가지므로 다른 프로그램이 접속할 수 없다.
       */
      pipe: true,

      /**
       * 지정하지 않으면 뷰포트가 800x600으로 고정돼 실제 창 크기와 어긋난다.
       * null로 두면 창 크기를 그대로 따라간다.
       */
      defaultViewport: null,
    });

    const pages = await browser.pages();
    const blankPage = pages.at(0);

    if (!blankPage) {
      throw new Error('브라우저 기본 페이지가 없습니다.');
    }

    // newPage()로 새로 연 페이지에만 stealth가 온전히 걸리므로, 첫 페이지는 닫는다.
    const page = await browser.newPage();

    await blankPage?.close();

    if (windowBounds) {
      // page.windowId()는 experimental이라 puppeteer를 올릴 때 바뀌지 않았는지 확인한다. (#75)
      const windowId = await page.windowId();
      await browser.setWindowBounds(windowId, windowBounds);
    }

    return { browser, page };
  } catch (error) {
    throw new Error(ERROR_MESSAGE.browserPageFailed, { cause: error });
  }
};

export default createPage;
