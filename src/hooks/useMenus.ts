import { useQuery } from "@tanstack/react-query";

interface Category {
  id: string;
  name: string;
  slug: string;
  products: any[];
}

interface Menu {
  id: string;
  title: string;
  path: string;
  newTab: boolean;
  categories: Category[];
}

export function useMenus() {
  return useQuery<{ menus: Menu[] }>({
    queryKey: ["menus"],
    queryFn: async () => {
      const response = await fetch("/api/menus/header");
      if (!response.ok) {
        throw new Error("Failed to fetch menus");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
    gcTime: 1000 * 60 * 30, // Keep unused data in garbage collection for 30 minutes
    refetchOnMount: false, // Don't refetch on mount if we have cached data
    refetchOnWindowFocus: true, // But do refetch when window regains focus
  });
}
