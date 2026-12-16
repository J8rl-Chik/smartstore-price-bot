import bcrypt from 'bcryptjs';

import checkSmartStoreAPISucceeded, {
  type SmartStoreAPIResult,
} from '../checkSmartStoreAPISucceeded/checkSmartStoreAPISucceeded';
import ERROR_MESSAGE from '../../../common/ERROR_MESSAGE';
import type { CommerceAPICredentials } from '../common/types/updateConfig';

interface AccessTokenResult extends SmartStoreAPIResult {
  access_token: string;
}

const generateAccessToken = async ({
  clientId,
  clientSecret,
}: CommerceAPICredentials): Promise<string> => {
  try {
    const timestamp = Date.now();
    const password = `${clientId}_${timestamp}`;
    const hashedPassword = bcrypt.hashSync(password, clientSecret);
    const clientSecretSign = Buffer.from(hashedPassword, 'utf-8').toString('base64');
    const tokenURL = 'https://api.commerce.naver.com/external/v1/oauth2/token';

    const query = new URLSearchParams({
      client_id: clientId,
      timestamp: String(timestamp),
      grant_type: 'client_credentials',
      client_secret_sign: clientSecretSign,
      type: 'SELF',
    });

    const response = await fetch(`${tokenURL}?${query}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const result = (await response.json()) as AccessTokenResult;

    checkSmartStoreAPISucceeded(result);

    return result.access_token;
  } catch (error) {
    throw new Error(ERROR_MESSAGE.accessTokenFailed, { cause: error });
  }
};

export default generateAccessToken;
