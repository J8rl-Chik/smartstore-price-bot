import type { Page } from 'puppeteer';

const isCatalogBlocked = async (page: Page): Promise<boolean> =>
  (await isRestrictedPage(page)) ||
  (await isRequiredLogin(page)) ||
  (await isRequiredSecureCheck(page));

export const isRestrictedPage = (page: Page): Promise<boolean> =>
  page.evaluate(hasTextInBody, '쇼핑 서비스 접속이 일시적');

export const isRequiredLogin = (page: Page): Promise<boolean> =>
  page.evaluate(hasTextInBody, '아이디 또는 전화번호');

export const isRequiredSecureCheck = (page: Page): Promise<boolean> =>
  page.evaluate(hasTextInBody, '보안 확인을 완료해 주세요.');

export const hasTextInBody = (text: string): boolean => document.body.innerText.includes(text);

export default isCatalogBlocked;
