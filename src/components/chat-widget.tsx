"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { MessageCircle, X } from "lucide-react";
import { type ComponentType, useEffect, useState } from "react";
import { trackEvent } from "@/components/analytics";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [ChatPanel, setChatPanel] = useState<ComponentType<{
    compact?: boolean;
  }> | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!open || ChatPanel) return;
    let active = true;
    import("@/components/chat-panel")
      .then((module) => {
        if (active) setChatPanel(() => module.ChatPanel);
      })
      .catch((error: unknown) => {
        console.error("MedhAI widget could not be loaded:", error);
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [open, ChatPanel]);

  return (
    <Dialog.Root
      onOpenChange={(value) => {
        setOpen(value);
        if (value) {
          setLoadError(false);
          trackEvent("chat_opened");
        }
      }}
      open={open}
    >
      <Dialog.Trigger aria-label="Ask MedhAI" className="chat-widget-trigger">
        <MessageCircle aria-hidden="true" size={22} />
        <span>Ask MedhAI</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="chat-widget-dialog">
          <div className="chat-widget-heading">
            <div>
              <Dialog.Title>MedhAI</Dialog.Title>
              <Dialog.Description>
                Ask about Madhu’s experience and projects.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close chat" className="palette-close">
              <X size={17} />
            </Dialog.Close>
          </div>
          {ChatPanel ? (
            <ChatPanel compact />
          ) : loadError ? (
            <p role="alert">MedhAI could not load. Please try the full chat page.</p>
          ) : (
            <p role="status">Loading MedhAI…</p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
