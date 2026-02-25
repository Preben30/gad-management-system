import axios from "axios";

export type Category = {
  category_id: number;
  category_name: string;
  description: string | null;
  item_type: string;
};

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_PUBLIC_API_URL}/api/category`
    );

    if (response.data?.success?.data) {
      return response.data.success.data as Category[];
    }

    return [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};

export let categoryOptions: { value: string; label: string }[] = [];

export const loadCategoryOptions = async () => {
  const categories = await fetchCategories();
  categoryOptions = categories.map((cat) => ({
    value: cat.category_name, 
    label: cat.category_name,
  }));
};

