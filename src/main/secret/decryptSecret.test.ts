import { beforeEach, expect, it, vi } from 'vitest';
import decryptSecret from './decryptSecret';

const mockDecryptStringAsync = vi.fn();

vi.mock('electron', () => ({
  safeStorage: {
    decryptStringAsync: (...args: unknown[]) => mockDecryptStringAsync(...args),
  },
}));

beforeEach(() => {
  mockDecryptStringAsync.mockReset();
});

it('base64 암호문을 Buffer로 바꿔 복호화하고 평문을 돌려준다', async () => {
  mockDecryptStringAsync.mockResolvedValue({ shouldReEncrypt: false, result: 'secret' });

  await expect(decryptSecret(Buffer.from('encrypted').toString('base64'))).resolves.toBe('secret');
  expect(mockDecryptStringAsync).toHaveBeenCalledWith(Buffer.from('encrypted'));
});

it('복호화에 실패하면 에러를 그대로 던진다', async () => {
  const decryptError = new Error('복호화 실패');
  mockDecryptStringAsync.mockRejectedValue(decryptError);

  await expect(decryptSecret('encrypted')).rejects.toBe(decryptError);
});
