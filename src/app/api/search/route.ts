import { NextResponse } from "next/server";
import { getProducts } from "@/components/Shop/shopData";

// Cache search results for 15 minutes
export const revalidate = 900; // 15 minutes

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase() || "";
  const category = searchParams.get("category") || "0";

  // Only perform search for non-empty queries or specific categories
  // This prevents wasteful searches that return all products
  if (!query && (category === "0" || category === "all")) {
    // For empty searches, limit to 12 products maximum to reduce payload size
    const results = await getProducts(undefined, 12);

    const responseData = {
      products: results,
      query,
      category,
      total: results.length,
    };

    return NextResponse.json(responseData);
  }

  // Normal search path
  let results = await getProducts();

  // Filter by search query
  if (query) {
    results = results.filter((product) =>
      product.title.toLowerCase().includes(query)
    );
  }

  // Filter by category if it's not '0' (all categories)
  if (category !== "0" && category !== "all") {
    // For demonstration purposes, we'll filter based on the title containing category keywords
    // In a real application, you would have proper category fields in your product data
    const categoryKeywords = {
      "1": "desktop",
      "2": "laptop",
      "3": "monitor",
      "4": "phone",
      "5": "watch",
      "6": "mouse",
      "7": "tablet",
    };

    const keyword = categoryKeywords[category];
    if (keyword) {
      results = results.filter((product) =>
        product.title.toLowerCase().includes(keyword)
      );
    }
  }

  const responseData = {
    products: results,
    query,
    category,
    total: results.length,
  };

  return NextResponse.json(responseData);
}
