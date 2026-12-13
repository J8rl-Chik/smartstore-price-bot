import { app, shell, BrowserWindow, session } from 'electron';
import { join } from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import registerIPCHandlers from './ipc/registerIPCHandlers';
import { installExtension, REACT_DEVELOPER_TOOLS } from 'electron-devtools-installer';
import { closeBrowser } from './priceUpdate/getSellersInPuppeteer/browserSession';
import { autoUpdater } from 'electron-updater';
import checkAppUpdate, { hasDownloadedAppUpdate } from './os/checkAppUpdate';
import tryCatch from '../common/tryCatch';
import { APP_WINDOW_BOUNDS } from './window/windowLayout';
import { getRendererURL } from './window/rendererURL';
import { registerAppProtocol, registerAppScheme } from './window/appProtocol';

// 스킴 등록은 앱이 준비되기 전에만 할 수 있어 파일을 불러올 때 바로 한다.
registerAppScheme();

const createWindow = (): void => {
  const mainWindow = new BrowserWindow({
    // 수집 브라우저와 겹치지 않도록 화면 오른쪽 절반에 띄운다.
    ...APP_WINDOW_BOUNDS,

    // 우선 화면에 띄우지 않고 백그라운드에서 로딩합니다.
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.cjs'),
      sandbox: true,
    },
  });

  // 배포 빌드에서는 사용자에게 개발자 도구가 보이지 않게 개발 모드에서만 연다.
  if (is.dev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('ready-to-show', () => {
    // 로딩이 완전히 끝나면 그때 화면을 보여줍니다.
    mainWindow.show();
  });

  // window.open()을 실행하거나, <a target="_blank"> 링크를 클릭해서 새 창이 열렸을 때의 이벤트 핸들러.
  mainWindow.webContents.setWindowOpenHandler((details) => {
    /**
     * https 주소만 운영체제(OS)의 기본 브라우저로 연다.
     * file:, ms-msdt: 같은 다른 스킴은 OS의 프로그램을 실행할 수 있어 열지 않는다.
     */
    if (URL.canParse(details.url) && new URL(details.url).protocol === 'https:') {
      shell.openExternal(details.url);
    }

    // Electron 앱 내부에서 새 창 열기를 취소한다.
    return { action: 'deny' };
  });

  /**
   * 앱 창은 renderer 페이지 하나만 띄우므로 다른 주소로 이동하지 못하게 막는다.
   * 외부 페이지로 이동하면 그 페이지에서도 preload의 window.api를 쓸 수 있기 때문이다.
   * 새로고침(HMR 포함)은 이동이 아니라서 이 이벤트가 발생하지 않는다.
   */
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  // 개발 모드는 실시간 새로고침(HMR)을 쓰도록 개발 서버를, 배포 빌드는 app://renderer/index.html을 띄운다.
  mainWindow.loadURL(getRendererURL());
};

// Electron 앱이 구동될 준비가 완벽히 끝났을 때
app.whenReady().then(async () => {
  // 설치에 실패해도 앱은 정상적으로 실행될 수 있도록 부분 예외처리.
  if (is.dev) {
    try {
      const ext = await installExtension(REACT_DEVELOPER_TOOLS);
      console.log(`Added Extension: ${ext.name}`);
    } catch (err) {
      console.log('An error occurred: ', err);
    }
  }

  /**
   * Windows 운영체제에서 앱의 고유 식별자(ID)를 등록하는 코드입니다.
   * Windows 환경과 앱의 원활한 소통을 위해 설정(시스템 알림(Toast Notification)등)
   * 설치 바로가기에 electron-builder.yml의 appId가 쓰이므로, 같은 값이어야 업데이트 알림이 뜬다. appId를 바꾸면 여기도 바꾼다.
   */
  electronApp.setAppUserModelId('com.j8rlchik.smartstore-price-bot');

  //  프로덕션 환경에서 사용자가 단축키로 개발자 도구를 켜지 못하도록 차단, 새로고침(Ctrl + R) 무시
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  /**
   * renderer는 카메라, 마이크, 위치, 알림 같은 권한이 필요 없으므로 모든 권한 요청을 거부한다.
   * Electron은 핸들러가 없으면 모든 요청을 허용한다. 업데이트 알림은 main의 Notification이라 영향이 없다.
   */
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });

  registerIPCHandlers();

  // 창이 app://renderer/ 주소를 불러올 수 있도록 창을 만들기 전에 등록한다.
  registerAppProtocol();

  createWindow();

  checkAppUpdate();

  // macOS: 하단의 앱 아이콘을 다시 클릭했을 때, 열려있는 창이 하나도 없다면 새로운 창을 다시 만들어준다.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

/**
 * 윈도우 및 리눅스: 모든 창을 닫았을 때 puppeteer 브라우저를 닫고 프로그램을 완전히 종료한다.
 * 브라우저를 닫지 못해도 앱은 꺼지도록, 실패는 로그로만 남기고 종료한다.
 * 새 버전을 내려받아 두었으면 설치 창을 띄워 설치하며 종료한다.
 */
app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    const { error } = await tryCatch(closeBrowser());

    if (error) {
      console.error(error);
    }

    /**
     * isSilent를 생략하면 false라 설치 진행 창이 보인다. (앱을 끌 때의 자동 설치는 항상 조용히 설치해 진행 상태가 안 보인다)
     * electron-updater가 창을 모두 닫고 앱을 종료하므로 app.quit()을 다시 부르지 않는다.
     */
    if (hasDownloadedAppUpdate()) {
      autoUpdater.quitAndInstall();

      return;
    }

    app.quit();
  }
});
