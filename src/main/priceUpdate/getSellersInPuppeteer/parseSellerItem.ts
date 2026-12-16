import type { Seller } from '../common/types/seller';
import parseToNumberFromKRW from '../common/parseToNumberFromKRW';
import DELIVERY_FEE_TYPE from '../../../common/DELIVERY_FEE_TYPE';
import { DeliveryFeeType } from '../../../common/types/delivery';
import type { SellerItemTexts } from './getSellerItemTexts/getSellerItemTexts';

interface DeliveryFeeAndType {
  fee: number;
  type: Exclude<DeliveryFeeType, '수량별'>;
}

const getRequiredText = (texts: SellerItemTexts, field: keyof SellerItemTexts): string => {
  const text = texts[field];

  if (text === null || text === '') {
    throw new Error(`판매처 항목에서 "${field}"에 해당하는 요소를 찾지 못했습니다.`);
  }

  return text;
};

// 할인가가 없는 판매처도 많아서, 이 값이 없는 건 에러가 아니라 정상 상황이다.
const getDiscountPrice = (texts: SellerItemTexts): number | null => {
  if (texts.discountPrice === null || texts.discountPrice === '') {
    return null;
  }

  return parseToNumberFromKRW(texts.discountPrice);
};

const getDelivery = (texts: SellerItemTexts): DeliveryFeeAndType => {
  const deliveryText = getRequiredText(texts, 'delivery');

  // 실제 배송비가 표시되는 경우 "2,500원 포함"처럼 "포함"이 붙는다.
  if (deliveryText.includes('포함')) {
    const fee = deliveryText.match(/[\d,]+/)?.[0] ?? '';

    return { fee: parseToNumberFromKRW(fee), type: DELIVERY_FEE_TYPE.paid };
  }

  // '무료'/'착불'은 둘 다 실제로 청구되는 배송비를 알 수 없어 무료로 취급한다.
  return { fee: 0, type: DELIVERY_FEE_TYPE.free };
};

/**
 * 네이버 가격비교 판매처 한 항목의 텍스트를 Seller로 변환한다.
 * 할인가가 있으면 정가/할인가 둘 다 유효한 구매 옵션이라 두 개의 Seller로 분리해 반환한다.
 */
const parseSellerItem = (texts: SellerItemTexts): Seller[] => {
  try {
    const delivery = getDelivery(texts);
    const seller: Seller = {
      name: getRequiredText(texts, 'name'),
      price: parseToNumberFromKRW(getRequiredText(texts, 'price')),
      deliveryFee: delivery.fee,
      deliveryFeeType: delivery.type,
    };

    const discountPrice = getDiscountPrice(texts);

    if (discountPrice !== null) {
      return [seller, { ...seller, price: discountPrice }];
    }

    return [seller];
  } catch (error) {
    throw new Error('판매처 정보를 파싱하지 못했습니다.', { cause: error });
  }
};

export default parseSellerItem;
