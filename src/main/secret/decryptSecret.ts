import { safeStorage } from 'electron';

/**
 * encryptSecret이 만든 base64 암호문을 OS 키체인 기반으로 복호화해 평문을 돌려준다.
 * 복호화에 실패하면 에러를 그대로 던진다. 화면에 보낼 메시지로 바꾸는 건 호출하는 쪽이 한다.
 */
const decryptSecret = async (encryptedSecret: string): Promise<string> => {
  const { result } = await safeStorage.decryptStringAsync(Buffer.from(encryptedSecret, 'base64'));

  return result;
};

export default decryptSecret;
