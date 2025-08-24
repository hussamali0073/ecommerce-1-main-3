"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Clock, MessageSquarePlus, History } from "lucide-react";
import ManageTemplatesModal from "./ManageTemplatesModal";

interface Message {
  id: string;
  conversionId: string;
  message: string;
  displayTime: number;
  color: string | null;
  textColor: string | null;
  createdAt: string;
}

interface SendMessageModalProps {
  conversionId: string;
  open: boolean;
  onClose: () => void;
  onSubmit: (
    message: string,
    displayTime: number,
    color: string | null,
    textColor: string | null
  ) => Promise<void>;
  messages?: Message[] | Message | null;
}

export default function SendMessageModal({
  conversionId,
  open,
  onClose,
  onSubmit,
  messages,
}: SendMessageModalProps) {
  const [message, setMessage] = useState("");
  const [displayTime, setDisplayTime] = useState(5);
  const [color, setColor] = useState<string | null>("#f7ebda");
  const [textColor, setTextColor] = useState<string | null>("#000");
  const [loading, setLoading] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    setLoading(true);
    try {
      await onSubmit(message, displayTime, color, textColor);
      setMessage("");
      setDisplayTime(5);
      setColor("#f7ebda");
      setTextColor("#000");
      onClose();
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (content: string) => {
    setMessage(content);
  };

  // Convert messages to array and filter for this conversion
  const messageHistory = React.useMemo(() => {
    if (!messages) return [];

    const messageArray = Array.isArray(messages) ? messages : [messages];
    return messageArray
      .filter((msg) => msg.conversionId === conversionId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [messages, conversionId]);

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent
          className="sm:max-w-2xl max-h-[90vh] overflow-y-auto"
          style={{ direction: "ltr" }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              Send Message to User
              {messageHistory.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                  className="flex items-center gap-1 text-xs h-8 px-2"
                >
                  <History className="h-4 w-4" />
                  {showHistory ? "Hide" : "Show"} History (
                  {messageHistory.length})
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>

          {/* Message History Section */}
          {showHistory && messageHistory.length > 0 && (
            <div className="border-b pb-4 mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <History className="h-4 w-4" />
                Message History
              </h3>
              <div className="max-h-60 overflow-y-auto space-y-3">
                {messageHistory.map((msg) => (
                  <div key={msg.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-xs text-gray-500">
                        {new Date(msg.createdAt).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        Background Color: {msg.color}
                        <br />
                        Text Color: {msg.textColor}
                      </div>
                      <div className="text-xs text-gray-500">
                        {msg.displayTime}s display
                      </div>
                    </div>
                    <div
                      className="rounded-2xl p-3 shadow-sm relative inline-block"
                      style={{ backgroundColor: msg.color || "#f7ebda" }}
                    >
                      <div
                        className="text-sm"
                        style={{
                          color: msg.textColor || "#000",
                          direction: "rtl",
                        }}
                      >
                        {msg.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="message">Message</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsTemplatesModalOpen(true)}
                    className="flex items-center gap-1 text-xs h-8 px-2"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Templates
                  </Button>
                </div>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب رسالتك هنا..."
                  className="resize-none"
                  rows={4}
                  required
                  style={{ direction: "rtl" }}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="grid gap-2">
                  <Label htmlFor="displayTime">Display Time (seconds)</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="displayTime"
                      type="number"
                      min={1}
                      max={60}
                      value={displayTime}
                      onChange={(e) =>
                        setDisplayTime(parseInt(e.target.value, 10) || 5)
                      }
                      className="w-20"
                      required
                    />
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-500">seconds</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="grid gap-2">
                    <Label htmlFor="color">Color</Label>
                    <Input
                      id="color"
                      type="color"
                      value={color}
                      onChange={(e) => {
                        setColor(e.target.value);
                      }}
                      className="w-10 h-10"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="textColor">Text Color</Label>
                    <Input
                      id="textColor"
                      type="color"
                      value={textColor}
                      onChange={(e) => {
                        console.log(e.target.value);
                        setTextColor(e.target.value);
                      }}
                      className="w-10 h-10"
                    />
                  </div>
                </div>
              </div>

              <div className="relative my-5 space-y-2">
                <p className="text-sm text-gray-500">Preview</p>
                <div
                  className="rounded-3xl p-4 shadow-lg relative"
                  style={{ backgroundColor: color }}
                >
                  <div
                    className="absolute bottom-0 right-6 w-6 h-6 transform rotate-45 translate-y-3"
                    style={{ backgroundColor: color }}
                  ></div>

                  <div className="px-3 py-2 text-center">
                    <div
                      className="text-black font-medium"
                      style={{ color: textColor }}
                    >
                      {message}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !message.trim()}>
                {loading ? "Sending..." : "Send Message"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Templates Management Modal */}
      <ManageTemplatesModal
        open={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
        onSelect={handleTemplateSelect}
      />
    </>
  );
}
