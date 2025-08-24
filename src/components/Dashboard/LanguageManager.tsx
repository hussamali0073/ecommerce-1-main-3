"use client";

import React, { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, Edit, Plus } from "lucide-react";
import { useLanguage } from "@/hooks/useCompatibility";
import { Language } from "@/context/SettingsContext";

interface Translation {
  id: string;
  arabicText: string;
  englishText: string;
  category: string | null;
  context: string | null;
  createdAt: string;
}

export default function LanguageManager() {
  const {
    isEnglishEnabled,
    isArabicEnabled,
    defaultLanguage,
    refreshTranslations,
  } = useLanguage();
  const [englishEnabled, setEnglishEnabled] = useState(isEnglishEnabled);
  const [arabicEnabled, setArabicEnabled] = useState(isArabicEnabled);
  const [selectedDefaultLanguage, setSelectedDefaultLanguage] =
    useState(defaultLanguage);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Translation form state
  const [isTranslationDialogOpen, setIsTranslationDialogOpen] = useState(false);
  const [editingTranslation, setEditingTranslation] =
    useState<Translation | null>(null);
  const [arabicText, setArabicText] = useState("");
  const [englishText, setEnglishText] = useState("");
  const [category, setCategory] = useState("common");
  const [context, setContext] = useState("");

  useEffect(() => {
    setEnglishEnabled(isEnglishEnabled);
    setArabicEnabled(isArabicEnabled);
    setSelectedDefaultLanguage(defaultLanguage);
    if (isEnglishEnabled || isArabicEnabled) {
      fetchTranslations();
    }
  }, [isEnglishEnabled, isArabicEnabled, defaultLanguage]);

  const fetchTranslations = async () => {
    try {
      const response = await fetch("/api/translations");
      if (response.ok) {
        const data = await response.json();
        setTranslations(data.translations);
      }
    } catch (error) {
      console.error("Error fetching translations:", error);
    }
  };

  const handleLanguageSettingsUpdate = async (newSettings: {
    englishEnabled?: boolean;
    arabicEnabled?: boolean;
    defaultLanguage?: string;
  }) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/settings/language", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          englishEnabled: newSettings.englishEnabled ?? englishEnabled,
          arabicEnabled: newSettings.arabicEnabled ?? arabicEnabled,
          defaultLanguage:
            newSettings.defaultLanguage ?? selectedDefaultLanguage,
        }),
      });

      if (response.ok) {
        if (newSettings.englishEnabled !== undefined)
          setEnglishEnabled(newSettings.englishEnabled);
        if (newSettings.arabicEnabled !== undefined)
          setArabicEnabled(newSettings.arabicEnabled);
        if (newSettings.defaultLanguage !== undefined)
          setSelectedDefaultLanguage(newSettings.defaultLanguage as Language);

        setSuccess("Language settings updated successfully");
        refreshTranslations();
        fetchTranslations();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to update language settings");
      }
    } catch (error) {
      setError("An error occurred while updating language settings");
    } finally {
      setLoading(false);
    }
  };

  const openTranslationDialog = (translation?: Translation) => {
    if (translation) {
      setEditingTranslation(translation);
      setArabicText(translation.arabicText);
      setEnglishText(translation.englishText);
      setCategory(translation.category || "");
      setContext(translation.context || "");
    } else {
      setEditingTranslation(null);
      setArabicText("");
      setEnglishText("");
      setCategory("common");
      setContext("");
    }
    setIsTranslationDialogOpen(true);
  };

  const handleSaveTranslation = async () => {
    if (!arabicText.trim() || !englishText.trim()) {
      setError("Both Arabic and English text are required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/translations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          arabicText: arabicText.trim(),
          englishText: englishText.trim(),
          category: category.trim() || null,
          context: context.trim() || null,
        }),
      });

      if (response.ok) {
        setSuccess("Translation saved successfully");
        setIsTranslationDialogOpen(false);
        fetchTranslations();
        refreshTranslations();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to save translation");
      }
    } catch (error) {
      setError("An error occurred while saving translation");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTranslation = async (id: string) => {
    if (!confirm("Are you sure you want to delete this translation?")) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/translations?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setSuccess("Translation deleted successfully");
        fetchTranslations();
        refreshTranslations();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete translation");
      }
    } catch (error) {
      setError("An error occurred while deleting translation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 bg-white rounded-lg shadow p-6">
      {/* English Language Toggle */}
      <div className="">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Language Settings
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
            {success}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label className="text-sm font-medium text-gray-700">
                Enable English Language
              </Label>
              <p className="text-sm text-gray-500">
                Allow users to switch to English version of the website
              </p>
            </div>
            <Switch
              checked={englishEnabled}
              onCheckedChange={(checked) =>
                handleLanguageSettingsUpdate({ englishEnabled: checked })
              }
              disabled={loading}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label className="text-sm font-medium text-gray-700">
                Enable Arabic Language
              </Label>
              <p className="text-sm text-gray-500">
                Allow users to switch to Arabic version of the website
              </p>
            </div>
            <Switch
              checked={arabicEnabled}
              onCheckedChange={(checked) =>
                handleLanguageSettingsUpdate({ arabicEnabled: checked })
              }
              disabled={loading}
            />
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              Default Language
            </Label>
            <p className="text-sm text-gray-500 mb-3">
              Select the default language for new users
            </p>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="defaultLanguage"
                  value="ar"
                  checked={selectedDefaultLanguage === "ar"}
                  onChange={(e) =>
                    handleLanguageSettingsUpdate({
                      defaultLanguage: e.target.value,
                    })
                  }
                  disabled={loading || !arabicEnabled}
                  className="text-theme-main"
                />
                <span
                  className={`text-sm ${!arabicEnabled ? "text-gray-400" : ""}`}
                >
                  Arabic
                </span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="defaultLanguage"
                  value="en"
                  checked={selectedDefaultLanguage === "en"}
                  onChange={(e) =>
                    handleLanguageSettingsUpdate({
                      defaultLanguage: e.target.value,
                    })
                  }
                  disabled={loading || !englishEnabled}
                  className="text-theme-main"
                />
                <span
                  className={`text-sm ${
                    !englishEnabled ? "text-gray-400" : ""
                  }`}
                >
                  English
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Translation Management */}
      {englishEnabled && (
        <div className="">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Translation Management
            </h3>
            <Dialog
              open={isTranslationDialogOpen}
              onOpenChange={setIsTranslationDialogOpen}
            >
              <DialogTrigger asChild>
                {process.env.NODE_ENV === "development" && (
                  <Button
                    onClick={() => openTranslationDialog()}
                    className="bg-theme-main hover:bg-theme-main/90"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Translation
                  </Button>
                )}
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingTranslation
                      ? "Edit Translation"
                      : "Add Translation"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="arabicText">Arabic Text</Label>
                    <Textarea
                      id="arabicText"
                      value={arabicText}
                      onChange={(e) => setArabicText(e.target.value)}
                      placeholder="الكلمة العربية"
                      className="mt-1"
                      dir="rtl"
                      disabled={process.env.NODE_ENV !== "development"}
                    />
                  </div>
                  <div>
                    <Label htmlFor="englishText">English Text</Label>
                    <Textarea
                      id="englishText"
                      value={englishText}
                      onChange={(e) => setEnglishText(e.target.value)}
                      placeholder="Enter English translation..."
                      className="mt-1"
                    />
                  </div>
                  {/* <div>
                    <Label htmlFor="category">Category (Optional)</Label>
                    <Input
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g., navigation, products, common"
                      className="mt-1"
                    />
                  </div> */}
                  {/* <div>
                    <Label htmlFor="context">Context (Optional)</Label>
                    <Input
                      id="context"
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="Additional context for translators"
                      className="mt-1"
                    />
                  </div> */}
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsTranslationDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveTranslation}
                      disabled={loading}
                      className="bg-theme-main hover:bg-theme-main/90"
                    >
                      {loading ? "Saving..." : "Save Translation"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="border rounded-lg h-[300px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Arabic Text</TableHead>
                  <TableHead>English Text</TableHead>
                  {/* <TableHead>Category</TableHead> */}
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {translations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      No translations found. Add your first translation to get
                      started.
                    </TableCell>
                  </TableRow>
                ) : (
                  translations.map((translation) => (
                    <TableRow key={translation.id}>
                      <TableCell
                        className="max-w-xs truncate"
                        dir="rtl"
                        title={translation.arabicText}
                      >
                        {translation.arabicText}
                      </TableCell>
                      <TableCell
                        className="max-w-xs truncate"
                        title={translation.englishText}
                      >
                        {translation.englishText}
                      </TableCell>
                      {/* <TableCell>
                        {translation.category && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                            {translation.category}
                          </span>
                        )}
                      </TableCell> */}
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openTranslationDialog(translation)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {/* <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDeleteTranslation(translation.id)
                            }
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button> */}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
