import { useQuery } from "@tanstack/react-query";
import axios from "@/lib/axios";
import { ProductsAPI } from "@/lib/API";
import { ApiError } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

async function fetchProducts() {
  const response = await axios.get(ProductsAPI);
  const products = response.data?.data ?? response.data;

  if (!Array.isArray(products)) {
    throw new ApiError("The products API returned an unexpected response.", 502, response.data);
  }

  return products;
}

export function useProducts() {
  const query = useQuery({ queryKey: queryKeys.products, queryFn: fetchProducts });
  return { products: query.data ?? [], error: query.error, isLoading: query.isLoading };
}
