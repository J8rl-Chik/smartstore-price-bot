import { ipcMain, type WebContents, type WebFrameMain } from 'electron';
import { IPCInvoke } from '../../common/ipc/_type';
import ERROR_MESSAGE from '../../common/ERROR_MESSAGE';
import { getRendererOrigin } from '../window/rendererURL';
import {
  ENCRYPT_SECRET_CHANNEL,
  IS_OPEN_AT_LOGIN_ENABLED_CHANNEL,
  IS_OPENED_AT_LOGIN_CHANNEL,
  SET_OPEN_AT_LOGIN_CHANNEL,
  START_UPDATE_CHANNEL,
  STOP_UPDATE_CHANNEL,
} from '../../common/ipc/ipcChannel';
import encryptSecret from '../secret/encryptSecret';
import { isOpenAtLoginEnabled, isOpenedAtLogin, setOpenAtLogin } from '../os/openAtLogin';
import createUpdateScheduler from '../priceUpdate/createUpdateScheduler';
import createStartUpdate from '../priceUpdate/createStartUpdate';
import createStopUpdate from '../priceUpdate/createStopUpdate';

/**
 * 요청을 보낸 프레임의 origin이 renderer 페이지의 origin과 같은지 확인한다.
 * URL은 about:blank, blob:처럼 누가 띄웠는지 알 수 없는 값이 있어 공식 문서 권장대로 origin을 비교한다.
 * renderer는 app://renderer라 다른 로컬 파일(file://)이나 외부 페이지와 origin이 겹치지 않는다.
 * 프레임이 이미 사라졌으면(null) 신뢰하지 않는다.
 */
const isTrustedSender = (senderFrame: WebFrameMain | null): boolean =>
  senderFrame !== null && senderFrame.origin === getRendererOrigin();

/**
 * 채널 이름(K)에 맞는 요청 인자와 응답 타입을 강제하는 ipcMain.handle 래퍼.
 * 요청한 창(sender)은 렌더러가 보낸 인자 뒤에 붙여 전달한다. 쓰지 않는 핸들러는 받지 않아도 된다.
 * 앱 창이 다른 페이지로 바뀌어도 그 페이지가 main 기능을 쓰지 못하도록, renderer 페이지가 보낸 요청만 처리한다.
 */
const handleIPC = <E extends keyof IPCInvoke>(
  event: E,
  handler: (...args: [...Parameters<IPCInvoke[E]>, WebContents]) => ReturnType<IPCInvoke[E]>,
): void => {
  // ipcMain.handle 콜백의 첫 번째 인자(IpcMainInvokeEvent)는 렌더러가 보낸 값이 아니므로 sender만 꺼내 handler에 전달한다.
  ipcMain.handle(event, async (ipcEvent, ...args) => {
    if (!isTrustedSender(ipcEvent.senderFrame)) {
      throw new Error(ERROR_MESSAGE.ipcSenderNotAllowed);
    }

    return handler(...(args as Parameters<IPCInvoke[E]>), ipcEvent.sender);
  });
};

const registerIPCHandlers = (): void => {
  // stopUpdate가 startUpdate의 예약을 취소할 수 있도록 scheduler를 한 번만 만들어 함께 넘긴다.
  const scheduler = createUpdateScheduler();

  handleIPC(START_UPDATE_CHANNEL, createStartUpdate(scheduler));
  handleIPC(STOP_UPDATE_CHANNEL, createStopUpdate(scheduler));
  handleIPC(ENCRYPT_SECRET_CHANNEL, encryptSecret);

  // openAtLogin의 함수는 동기 함수라, 채널 응답 타입(Promise)에 맞게 async로 감싼다.
  handleIPC(IS_OPEN_AT_LOGIN_ENABLED_CHANNEL, async () => isOpenAtLoginEnabled());
  handleIPC(SET_OPEN_AT_LOGIN_CHANNEL, async (isEnabled) => setOpenAtLogin(isEnabled));
  handleIPC(IS_OPENED_AT_LOGIN_CHANNEL, async () => isOpenedAtLogin());
};

export default registerIPCHandlers;
