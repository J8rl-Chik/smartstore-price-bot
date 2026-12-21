export interface OriginProduct {
  detailContent?: unknown;
  stockQuantity?: unknown;
  deliveryInfo?: {
    deliveryFee?: Record<string, unknown>;
    [key: string]: unknown;
  };

  [key: string]: unknown;
}

export interface ProductResult {
  originProduct: OriginProduct;
  smartstoreChannelProduct: unknown;
  windowChannelProduct: unknown;
}

const fetchProduct = async (
  productURL: string,
  headers: Record<string, string>,
): Promise<ProductResult> => {
  const response = await fetch(productURL, { headers, method: 'GET' });

  return (await response.json()) as ProductResult;
};

export default fetchProduct;
