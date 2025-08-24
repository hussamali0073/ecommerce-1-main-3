import { Product } from "@/types/product";

// Function to fetch products from the API
export async function getProducts(
  category?: string,
  limit?: number
): Promise<Product[]> {
  try {
    // Construct query parameters
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (limit) params.append("limit", limit.toString());

    // Fetch products from the API
    const response = await fetch(`/api/products?${params.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // Implement SWR caching instead of no-store
      next: {
        revalidate: 60, // Revalidate data every 60 seconds
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = await response.json();
    return data.products || [];
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}
