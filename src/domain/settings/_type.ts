// 네이버 로그인에 쓰는 계정 정보
export interface NaverAccount {
  naverId: string;
  naverPassword: string;
}

// 커머스 API 토큰 발급에 쓰는 인증 정보
export interface CommerceAPICredentials {
  clientId: string;
  clientSecret: string;
}

/**
 * 구글 시트 조회에 쓰는 설정.
 * auth는 서비스 계정 키 파일 경로(keyFile)나 키 JSON의 내용(credentials) 중 하나다.
 */
export interface GoogleSheetConfig {
  sheetId: string;
  sheetName: string;
  auth: { keyFile: string } | { credentials: { client_email: string; private_key: string } };
}

// 순회 한 번을 실행할 때 쓰는 복호화된 설정. main 안에서만 쓰고 renderer로 보내지 않는다.
export interface UpdateConfig {
  naverAccount: NaverAccount;
  commerceAPICredentials: CommerceAPICredentials;
  googleSheetConfig: GoogleSheetConfig;
}
