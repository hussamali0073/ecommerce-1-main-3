"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Trash2, Plus, Edit, Save, X } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface MessageTemplate {
  id: string;
  content: string;
}

interface ManageTemplatesModalProps {
  open: boolean;
  onClose: () => void;
  onSelect?: (content: string) => void;
}

export default function ManageTemplatesModal({
  open,
  onClose,
  onSelect,
}: ManageTemplatesModalProps) {
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTemplate, setNewTemplate] = useState("");
  const [editContent, setEditContent] = useState("");

  // Fetch templates
  useEffect(() => {
    if (open) {
      fetchTemplates();
    }
  }, [open]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/settings/message-templates", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch message templates");
      }

      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (error) {
      console.error("Error fetching message templates:", error);
      toast.error("Failed to load message templates");
    } finally {
      setLoading(false);
    }
  };

  // Add new template
  const handleAddTemplate = async () => {
    if (!newTemplate.trim()) {
      toast.error("Message content is required");
      return;
    }

    try {
      const response = await fetch("/api/settings/message-templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newTemplate }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to add message template");
      }

      const data = await response.json();
      setTemplates([...templates, data.template]);
      setNewTemplate("");
      toast.success("Template added successfully");
    } catch (error) {
      console.error("Error adding message template:", error);
      toast.error("Failed to add template");
    }
  };

  // Start editing
  const handleStartEdit = (template: MessageTemplate) => {
    setEditingId(template.id);
    setEditContent(template.content);
  };

  // Save edit
  const handleSaveEdit = async (id: string) => {
    if (!editContent.trim()) {
      toast.error("Message content is required");
      return;
    }

    try {
      const response = await fetch(`/api/settings/message-templates/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: editContent }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to update message template");
      }

      setTemplates(
        templates.map((template) =>
          template.id === id ? { ...template, content: editContent } : template
        )
      );
      setEditingId(null);
      toast.success("Template updated successfully");
    } catch (error) {
      console.error("Error updating message template:", error);
      toast.error("Failed to update template");
    }
  };

  // Delete template
  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Are you sure you want to delete this template?")) {
      return;
    }

    try {
      const response = await fetch(`/api/settings/message-templates/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to delete message template");
      }

      setTemplates(templates.filter((template) => template.id !== id));
      toast.success("Template deleted successfully");
    } catch (error) {
      console.error("Error deleting message template:", error);
      toast.error("Failed to delete template");
    }
  };

  // Handle selection
  const handleSelect = (content: string) => {
    if (onSelect) {
      onSelect(content);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-xl max-h-[90vh] overflow-y-auto"
        style={{ direction: "ltr" }}
      >
        <DialogHeader>
          <DialogTitle>Manage Message Templates</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* New Template Form */}
          <div className="space-y-2 border-b pb-4">
            <h3 className="text-sm font-medium">Add New Template</h3>
            <Textarea
              placeholder="اكتب محتوى الرسالة"
              value={newTemplate}
              onChange={(e) => setNewTemplate(e.target.value)}
              rows={3}
              style={{ direction: "rtl" }}
            />
            <Button
              onClick={handleAddTemplate}
              className="flex items-center gap-2"
              size="sm"
            >
              <Plus size={16} /> Add Template
            </Button>
          </div>

          {/* Existing Templates */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Existing Templates</h3>
            {loading ? (
              <div className="py-10 text-center text-gray-500">
                Loading templates...
              </div>
            ) : templates.length === 0 ? (
              <div className="py-10 text-center text-gray-500">
                No templates found. Add your first template above.
              </div>
            ) : (
              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                {templates.map((template) => (
                  <Card key={template.id}>
                    <CardContent className="p-3">
                      {editingId === template.id ? (
                        <Textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          rows={3}
                          className="mb-2"
                          style={{ direction: "rtl" }}
                        />
                      ) : (
                        <p
                          className="text-sm text-gray-700 whitespace-pre-wrap mb-3"
                          style={{ direction: "rtl" }}
                        >
                          {template.content}
                        </p>
                      )}
                    </CardContent>
                    <CardFooter className="flex justify-between p-3 pt-0">
                      {editingId === template.id ? (
                        <div className="flex gap-2">
                          <Button
                            variant="default"
                            onClick={() => handleSaveEdit(template.id)}
                            className="flex items-center gap-2"
                            size="sm"
                          >
                            <Save size={16} /> Save
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setEditingId(null)}
                            className="flex items-center gap-2"
                            size="sm"
                          >
                            <X size={16} /> Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => handleStartEdit(template)}
                            className="flex items-center gap-2"
                            size="sm"
                          >
                            <Edit size={16} /> Edit
                          </Button>
                          <Button
                            variant="default"
                            onClick={() => handleSelect(template.content)}
                            className="flex items-center gap-2"
                            size="sm"
                          >
                            Use
                          </Button>
                        </div>
                      )}
                      <Button
                        variant="destructive"
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="flex items-center gap-2"
                        size="sm"
                      >
                        <Trash2 size={16} /> Delete
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
