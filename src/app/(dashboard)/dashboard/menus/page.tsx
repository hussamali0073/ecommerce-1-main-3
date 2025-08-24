"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MultiSelect } from "@/components/ui/multi-select";

interface Menu {
  id: string;
  title: string;
  path: string;
  newTab: boolean;
  categories: Category[];
}

interface Category {
  id: string;
  name: string;
}

export default function MenusPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    path: "",
    newTab: false,
    categoryIds: [] as string[],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch menus
  const { data: menus, isLoading } = useQuery<{ menus: Menu[] }>({
    queryKey: ["menus"],
    queryFn: async () => {
      const response = await fetch("/api/menus/header");
      if (!response.ok) {
        throw new Error("Failed to fetch menus");
      }
      return response.json();
    },
  });

  // Fetch categories for the select input
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      return response.json();
    },
  });

  // Create menu mutation
  const createMenu = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch("/api/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to create menu");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus"] });
      setIsOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Menu created successfully",
      });
    },
  });

  // Update menu mutation
  const updateMenu = useMutation({
    mutationFn: async (data: typeof formData & { id: string }) => {
      const response = await fetch("/api/menus", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to update menu");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus"] });
      setIsOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Menu updated successfully",
      });
    },
  });

  // Delete menu mutation
  const deleteMenu = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/menus?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete menu");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus"] });
      toast({
        title: "Success",
        description: "Menu deleted successfully",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      path: "",
      newTab: false,
      categoryIds: [],
    });
    setEditingMenu(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMenu) {
      updateMenu.mutate({ ...formData, id: editingMenu.id });
    } else {
      createMenu.mutate({
        ...formData,
        path: "shop",
        newTab: false,
      });
    }
  };

  const handleEdit = (menu: Menu) => {
    setEditingMenu(menu);
    setFormData({
      title: menu.title,
      path: menu.path,
      newTab: menu.newTab,
      categoryIds: menu.categories.map((cat) => cat.id),
    });
    setIsOpen(true);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Menus</h1>
        <Button onClick={() => setIsOpen(true)}>Add Menu</Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingMenu ? "Edit Menu" : "Add Menu"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            {/* <div>
              <Label htmlFor="path">Path</Label>
              <Input
                id="path"
                value={formData.path}
                onChange={(e) =>
                  setFormData({ ...formData, path: e.target.value })
                }
                disabled={true}
                required
              />
            </div> */}
            {/* <div className="flex items-center space-x-2">
              <Checkbox
                id="newTab"
                checked={formData.newTab}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, newTab: checked as boolean })
                }
              />
              <Label htmlFor="newTab">Open in new tab</Label>
            </div> */}
            <div>
              <Label>Categories</Label>
              <MultiSelect
                options={categories?.map((cat) => ({
                  label: cat.name,
                  value: cat.id,
                }))}
                value={formData.categoryIds}
                onChange={(values) =>
                  setFormData({ ...formData, categoryIds: values })
                }
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editingMenu ? "Update" : "Create"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Path</TableHead>
              <TableHead>New Tab</TableHead>
              <TableHead>Categories</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">
                  Loading...
                </TableCell>
              </TableRow>
            ) : menus?.menus?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">
                  No menus found
                </TableCell>
              </TableRow>
            ) : (
              menus?.menus?.map((menu) => (
                <TableRow key={menu.id}>
                  <TableCell>{menu.title}</TableCell>
                  <TableCell>{menu.path}</TableCell>
                  <TableCell>{menu.newTab ? "Yes" : "No"}</TableCell>
                  <TableCell>
                    {menu.categories.map((cat) => cat.name).join(", ")}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(menu)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Are you sure you want to delete this menu?"
                            )
                          ) {
                            deleteMenu.mutate(menu.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
