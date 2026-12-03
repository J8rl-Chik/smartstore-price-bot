import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import createPage from './createPage.js';
import { ERROR_MESSAGE } from '../../domain/error/errorMessage.js';

const { mockStealthPlugin, mockUse, mockLaunch, mockStealth } = vi.hoisted(() => {
  const mockDelete = vi.fn();
  const mockStealth = {
    enabledEvasions: {
      delete: mockDelete,
    },
  };

  return {
    mockStealth,
    mockStealthPlugin: vi.fn().mockReturnValue(mockStealth),
    mockUse: vi.fn(),
    mockLaunch: vi.fn(),
  };
});

vi.mock('puppeteer-extra-plugin-stealth', () => ({
  default: (...args: unknown[]) => mockStealthPlugin(...args),
}));

vi.mock('puppeteer-extra', () => ({
  default: {
    launch: (...args: unknown[]) => mockLaunch(...args),
    use: (...args: unknown[]) => mockUse(...args),
  },
}));

const createMockPage = () => ({
  close: vi.fn(),
  windowId: vi.fn().mockResolvedValue('window-1'),
});

type MockPage = ReturnType<typeof createMockPage>;

const createMockBrowser = (
  mockPage: MockPage = createMockPage(),
  mockNewPage: MockPage = createMockPage(),
) => ({
  pages: async () => [mockPage],
  newPage: async () => mockNewPage,
  setWindowBounds: vi.fn(),
});

describe('createPage', () => {
  afterEach(() => {
    mockLaunch.mockReset();
  });

  /**
   * 5버전 부터 clearMocks: true라 각 테스트 전에 mock 호출 기록이 초기화된다.
   * stealth 설정(StealthPlugin(), puppeteer.use())은 모듈 최상위(import 시점)에
   * 딱 한 번만 실행되므로, 그 첫 clearMocks가 실행되기 전인 beforeAll에서 검증한다.
   * it() 안에 두면 검증 직전에 이미 호출 기록이 지워져 항상 실패한다.
   */
  beforeAll(() => {
    expect(mockStealthPlugin).toHaveBeenCalled();
    expect(mockUse).toHaveBeenCalledWith(mockStealth);

    expect(mockStealth.enabledEvasions.delete).toHaveBeenCalledWith('user-agent-override');
    expect(mockStealth.enabledEvasions.delete).toHaveBeenCalledWith('navigator.languages');
  });

  it('브라우저 생성 시 기존 페이지(탭)은 닫고 새 페이지(탭)을 브라우저와 함께 반환한다', async () => {
    const mockPage = createMockPage();
    const mockNewPage = createMockPage();
    const mockBrowser = createMockBrowser(mockPage, mockNewPage);

    mockLaunch.mockResolvedValue(mockBrowser);

    const result = await createPage();

    expect(mockPage.close).toHaveBeenCalled();
    expect(result.browser).toBe(mockBrowser);
    expect(result.page).toBe(mockNewPage);
  });

  it('headless: false로 브라우저를 실행한다', async () => {
    mockLaunch.mockResolvedValue(createMockBrowser());

    await createPage();

    expect(mockLaunch).toHaveBeenCalledWith(expect.objectContaining({ headless: false }));
  });

  it('원격 디버깅 포트를 열지 않도록 pipe로 브라우저를 실행한다', async () => {
    mockLaunch.mockResolvedValue(createMockBrowser());

    await createPage();

    expect(mockLaunch).toHaveBeenCalledWith(expect.objectContaining({ pipe: true }));
  });

  it('Chrome 프로필 폴더를 생략하면 CLI용 config/userData로 브라우저를 실행한다', async () => {
    mockLaunch.mockResolvedValue(createMockBrowser());

    await createPage();

    expect(mockLaunch).toHaveBeenCalledWith(
      expect.objectContaining({ userDataDir: 'config/userData' }),
    );
  });

  it('전달받은 Chrome 프로필 폴더로 브라우저를 실행한다', async () => {
    const userDataDir = 'test/userData';
    mockLaunch.mockResolvedValue(createMockBrowser());

    await createPage(userDataDir);

    expect(mockLaunch).toHaveBeenCalledWith(expect.objectContaining({ userDataDir }));
  });

  it('창 위치와 크기를 전달받으면 새 페이지의 창을 그 위치와 크기로 옮긴다', async () => {
    const mockBrowser = createMockBrowser();
    mockLaunch.mockResolvedValue(mockBrowser);

    await createPage('test/userData', { left: 0, top: 0, width: 960, height: 1040 });

    expect(mockBrowser.setWindowBounds).toHaveBeenCalledWith('window-1', {
      left: 0,
      top: 0,
      width: 960,
      height: 1040,
    });
  });

  it('창 위치와 크기를 생략하면 창을 옮기지 않는다', async () => {
    const mockBrowser = createMockBrowser();
    mockLaunch.mockResolvedValue(mockBrowser);

    await createPage();

    expect(mockBrowser.setWindowBounds).not.toHaveBeenCalled();
  });

  it('창을 옮기지 못하면 원인을 보존한 채 에러를 던진다', async () => {
    const boundsError = new Error('창 이동 실패');
    const mockBrowser = createMockBrowser();
    mockBrowser.setWindowBounds.mockRejectedValue(boundsError);
    mockLaunch.mockResolvedValue(mockBrowser);

    await expect(
      createPage('test/userData', { left: 0, top: 0, width: 960, height: 1040 }),
    ).rejects.toMatchObject({
      message: ERROR_MESSAGE.BROWSER_PAGE_FAILED,
      cause: boundsError,
    });
  });

  it('브라우저에 페이지가 하나도 없으면 원인을 보존한 채 에러를 던진다', async () => {
    mockLaunch.mockResolvedValue({ pages: async () => [], newPage: vi.fn() });

    await expect(createPage()).rejects.toMatchObject({
      message: ERROR_MESSAGE.BROWSER_PAGE_FAILED,
      cause: expect.objectContaining({ message: '브라우저 기본 페이지가 없습니다.' }),
    });
  });

  it('브라우저 실행이 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const launchError = new Error('브라우저 실행 실패');

    mockLaunch.mockRejectedValue(launchError);

    await expect(createPage()).rejects.toMatchObject({
      message: ERROR_MESSAGE.BROWSER_PAGE_FAILED,
      cause: launchError,
    });
  });

  it('새 페이지 생성을 실패하면 원인을 보존한 채 에러를 던진다', async () => {
    const createError = new Error('페이지 생성 실패');

    mockLaunch.mockResolvedValue({
      pages: async () => [createMockPage()],
      newPage: vi.fn().mockRejectedValue(createError),
    });

    await expect(createPage()).rejects.toMatchObject({
      message: ERROR_MESSAGE.BROWSER_PAGE_FAILED,
      cause: createError,
    });
  });
});
