import { beforeEach, expect, it, vi } from 'vitest';
import createUpdateConfig from './createUpdateConfig';
import ERROR_MESSAGE from '../../common/ERROR_MESSAGE';
import type { Settings } from '../../common/types/settings';

const mockDecryptSecret = vi.fn();

vi.mock(import('../secret/decryptSecret'), () => ({
  default: (...args: unknown[]) => mockDecryptSecret(...args),
}));

beforeEach(() => {
  mockDecryptSecret.mockReset();
});

const credentials = { client_email: 'bot@example.com', private_key: 'private-key' };

// 암호문마다 복호화 결과로 돌려줄 평문.
const decryptedSecrets: Record<string, string> = {
  'encrypted-password': 'plain-password',
  'encrypted-client-secret': 'plain-client-secret',
  'encrypted-service-account-key': JSON.stringify(credentials),
};

const settings: Settings = {
  naverId: 'naver-id',
  storeName: '내 스토어',
  clientId: 'client-id',
  sheetId: 'sheet-id',
  sheetName: '상품 목록',
  restartDelayMinutes: 30,
  productDelaySeconds: 20,
  autoStartDelayMinutes: 3,
  isDryRun: true,
  encryptedNaverPassword: 'encrypted-password',
  encryptedClientSecret: 'encrypted-client-secret',
  encryptedServiceAccountKey: 'encrypted-service-account-key',
};

it('암호문을 복호화해 순회에 쓸 설정을 만든다', async () => {
  mockDecryptSecret.mockImplementation(
    async (encryptedSecret: string) => decryptedSecrets[encryptedSecret],
  );

  await expect(createUpdateConfig(settings)).resolves.toEqual({
    naverAccount: { naverId: 'naver-id', naverPassword: 'plain-password' },
    commerceAPICredentials: { clientId: 'client-id', clientSecret: 'plain-client-secret' },
    googleSheetConfig: { sheetId: 'sheet-id', sheetName: '상품 목록', auth: { credentials } },
  });
});

it('복호화에 실패하면 다시 입력하라는 에러를 던진다', async () => {
  mockDecryptSecret.mockRejectedValue(new Error('복호화 실패'));

  await expect(createUpdateConfig(settings)).rejects.toThrow(ERROR_MESSAGE.secretDecryptFailed);
});

it('서비스 계정 키가 JSON이 아니면 키 내용을 에러에 남기지 않는다', async () => {
  mockDecryptSecret.mockResolvedValue('secret-key-content');

  const error = await createUpdateConfig(settings).catch((rejectedError: unknown) => rejectedError);

  expect(error).toBeInstanceOf(Error);
  expect((error as Error).message).toBe(ERROR_MESSAGE.secretDecryptFailed);
  expect((error as Error).cause).toBeUndefined();
});
