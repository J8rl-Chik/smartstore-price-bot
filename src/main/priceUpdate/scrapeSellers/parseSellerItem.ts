import type { Seller } from '../common/types/seller';
import parseToNumberFromKRW from '../common/functions/parseToNumberFromKRW';
import DELIVERY_FEE_TYPE from '../../../common/DELIVERY_FEE_TYPE';
import { DeliveryFeeType } from '../../../common/types/delivery';
import type { SellerItemTexts } from './getSellerItemTexts';

interface DeliveryFeeAndType {
  fee: number;
  type: Exclude<DeliveryFeeType, '수량별'>;
}

const parseSellerItem = (texts: SellerItemTexts): Seller[] => {
  try {
    const delivery = parseDelivery(texts);
    const seller: Seller = {
      name: getRequiredText(texts, 'name'),
      price: parseToNumberFromKRW(getRequiredText(texts, 'price')),
      deliveryFee: delivery.fee,
      deliveryFeeType: delivery.type,
    };

    const discountPrice = parseDiscountPrice(texts);

    if (discountPrice !== null) {
      return [seller, { ...seller, price: discountPrice }];
    }

    return [seller];
  } catch (error) {
    throw new Error('판매처 정보를 파싱하지 못했습니다.', { cause: error });
  }
};

const parseDelivery = (texts: SellerItemTexts): DeliveryFeeAndType => {
  const deliveryText = getRequiredText(texts, 'delivery');

  // 실제 배송비가 표시되는 경우 "2,500원 포함"처럼 "포함"이 붙는다.
  if (deliveryText.includes('포함')) {
    const fee = deliveryText.match(/[\d,]+/)?.[0] ?? '';

    return { fee: parseToNumberFromKRW(fee), type: DELIVERY_FEE_TYPE.paid };
  }

  // '무료'/'착불'은 둘 다 실제로 청구되는 배송비를 알 수 없어 무료로 취급한다.
  return { fee: 0, type: DELIVERY_FEE_TYPE.free };
};

const getRequiredText = (texts: SellerItemTexts, field: keyof SellerItemTexts): string => {
  const text = texts[field];

  if (text === null || text === '') {
    throw new Error(`판매처 항목에서 "${field}"에 해당하는 요소를 찾지 못했습니다.`);
  }

  return text;
};

const parseDiscountPrice = (texts: SellerItemTexts): number | null => {
  if (texts.discountPrice === null || texts.discountPrice === '') {
    return null;
  }

  return parseToNumberFromKRW(texts.discountPrice);
};

export default parseSellerItem;
