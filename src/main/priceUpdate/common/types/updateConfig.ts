export interface UpdateConfig {
  naverAccount: NaverAccount;
  commerceAPICredentials: CommerceAPICredentials;
  googleSheetConfig: GoogleSheetConfig;
}

export interface NaverAccount {
  naverId: string;
  naverPassword: string;
}

export interface CommerceAPICredentials {
  clientId: string;
  clientSecret: string;
}

export interface GoogleSheetConfig {
  sheetId: string;
  sheetName: string;
  auth: { keyFile: string } | { credentials: { client_email: string; private_key: string } };
}
