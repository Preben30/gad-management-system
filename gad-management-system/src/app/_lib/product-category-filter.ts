import axios from "axios";

export const fetchProductCategories = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_API_URL}/api/product/category`
    );

    if (response.data?.success?.data) {
      return response.data.success.data.map((category: any) => ({
        value: category.category_name,
        label: category.category_name,
      }));
    }

    return [];
  } catch (error) {
    console.error("Error fetching product categories:", error);
    return [];
  }
};

export let productcategory: { value: string; label: string }[] = [];

export const loadProductCategories = async () => {
  productcategory = await fetchProductCategories();
};
