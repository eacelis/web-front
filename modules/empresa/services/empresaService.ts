import { fetchProducts, Product } from "@/modules/products/services/productService";
import {
  approveApplication,
  rejectApplication,
} from "@/modules/applications/services/applicationService";

export const getEmpresaProducts = async (): Promise<Product[]> => {
  const result = await fetchProducts();
  return result.products;
};

export { approveApplication, rejectApplication };
