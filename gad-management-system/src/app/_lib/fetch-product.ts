import axios from "axios";
// types.ts
export interface Variant {
  variant_id: number;
  name: string;
}

export interface Product {
  product_id: number;
  name: string;
  isWithVariant: boolean;
  ProductVariants?: Variant[];
}

export interface ProductOption {
  label: string;
  productId: number;
  variantId?: number;
}

export const fetchProduct = async (): Promise<ProductOption[]> => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_API_URL}/api/product/all-products`
    );

    const products: Product[] = response.data.success.data;

    const options: ProductOption[] = [];

    products.forEach((product) => {
      if (product.isWithVariant && product.ProductVariants?.length) {
        product.ProductVariants.forEach((variant) => {
          options.push({
            label: `${product.name} (${variant.name})`,
            productId: product.product_id,
            variantId: variant.variant_id,
          });
        });
      } else {
        options.push({
          label: product.name,
          productId: product.product_id,
        });
      }
    });

    return options;
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};
