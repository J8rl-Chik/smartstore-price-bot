/**
 * 에러 메시지를 한곳에서 관리한다.
 * main은 이 메시지로 에러를 던지고, 가장 바깥 에러의 메시지를 문자열 그대로 renderer에 보낸다.
 * 화면에서 같은 메시지로 보이는 에러는 키 하나로 합치고, 세부 원인은 에러의 cause로 남긴다.
 */
const ERROR_MESSAGE = {
  // Error가 아닌 값이 던져져 메시지를 알 수 없을 때 (common/tryCatch)
  unknownError: '알 수 없는 에러가 발생했습니다.',

  // 환경 설정 (main/priceUpdate/common/validateEnv)
  envNotSet: '환경 변수가 설정되지 않았습니다.',

  /**
   * 스마트스토어 API (main/priceUpdate의 generateAccessToken, checkSmartStoreAPISucceeded,
   * fetchTargetProducts, createRequestPriceUpdate)
   */
  accessTokenFailed: '네이버 접근 토큰을 발급받지 못했습니다.',
  smartStoreAPIFailed: '네이버 스마트스토어 API 요청에 실패했습니다.',
  saleProductsFetchFailed: '네이버 판매 상품 목록을 가져오지 못했습니다.',
  priceUpdateFailed: '네이버 상품 가격을 수정하지 못했습니다.',

  // 구글 시트 (main/priceUpdate/fetchTargetProducts)
  sheetFetchFailed: 'Google Sheets에서 상품 목록을 가져오지 못했습니다.',
  sheetRowParseFailed: '시트의 상품 행을 읽지 못했습니다.',
  catalogURLInvalid:
    '카탈로그 주소는 네이버 쇼핑 카탈로그(https://search.shopping.naver.com/catalog/번호)여야 합니다.',

  // 가격 (main/priceUpdate/common/parseToNumberFromKRW)
  priceNotNumber: '가격을 숫자로 변환할 수 없습니다.',
  priceNotInteger: '가격은 정수여야 합니다.',
  priceNotPositive: '가격은 0보다 커야 합니다.',

  // 배송비 (main/priceUpdate의 calculatePriceWithFee, fetchTargetProducts)
  unknownDeliveryFeeType: '알 수 없는 배송비 유형입니다.',

  /**
   * 브라우저·네이버 쇼핑 (main/priceUpdate의 browserSession, getSellersInPuppeteer,
   * updateTargetProductPrice)
   */
  browserPageFailed: '브라우저 페이지를 생성하지 못했습니다.',
  naverLoginFailed: '네이버 로그인에 실패했습니다.',
  catalogBlocked: '네이버 쇼핑 접속이 일시적으로 제한되었습니다.',
  sellersFetchFailed: '네이버 판매처 목록을 가져오지 못했습니다.',
  sellersEmpty: '가격 목록이 없습니다.',

  // 재실행 간격 입력 (renderer/domain/parseRestartDelay). 최솟값은 MIN_RESTART_DELAY_MINUTES와 맞춘다.
  restartDelayNotInteger: '재실행 간격은 분 단위 정수로 입력해주세요.',
  restartDelayTooShort: '재실행 간격은 1분 이상으로 입력해주세요.',

  // 상품 간 대기 시간 입력 (renderer/domain/parseProductDelay). 최솟값은 MIN_PRODUCT_DELAY_SECONDS와 맞춘다.
  productDelayNotInteger: '상품 간 대기 시간은 초 단위 정수로 입력해주세요.',
  productDelayTooShort: '상품 간 대기 시간은 10초 이상으로 입력해주세요.',

  /**
   * 자동 실행 후 시작 대기 시간 입력 (renderer/domain/parseAutoStartDelay).
   * 범위는 MIN·MAX_AUTO_START_DELAY_MINUTES와 맞춘다.
   */
  autoStartDelayNotInteger: '자동 실행 후 시작 대기 시간은 분 단위 정수로 입력해주세요.',
  autoStartDelayOutOfRange: '자동 실행 후 시작 대기 시간은 0분에서 60분 사이로 입력해주세요.',

  // 사용자 설정 (renderer/domain/hasRequiredSettings)
  settingsRequired: '사용자 설정의 필수 값을 모두 입력하면 시작할 수 있어요.',

  // Windows 시작 프로그램 등록 (renderer/hooks/useSettingsForm)
  openAtLoginFailed: 'Windows 시작 시 자동 실행 설정을 바꾸지 못했습니다.',

  // IPC 발신자 검사 (main/ipc/registerIPCHandlers)
  ipcSenderNotAllowed: '앱 화면이 아닌 곳에서 보낸 요청은 처리하지 않습니다.',

  // 비밀값 암호화·복호화 (main/secret/encryptSecret, main/priceUpdate/createUpdateConfig)
  encryptionUnavailable: '이 환경에서는 비밀값을 암호화할 수 없어 저장하지 못했습니다.',
  secretDecryptFailed: '저장한 비밀값을 읽지 못했습니다. 사용자 설정에서 다시 입력해주세요.',
} as const;

export default ERROR_MESSAGE;
