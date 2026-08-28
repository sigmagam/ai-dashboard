"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { MessageList } from "@/components/chat/MessageList";
import { Composer, type ComposerHandle } from "@/components/chat/Composer";
import { useModels } from "@/hooks/useModels";
import { useConversations } from "@/hooks/useConversations";
import { useChatStream } from "@/hooks/useChatStream";
import { useThemeSync } from "@/hooks/useThemeSync";
import { useConnectionStatus } from "@/hooks/useConnectionStatus";
import { loadSettings } from "@/lib/conversations";
import styles from "./page.module.css";

export default function DashboardPage() {
  useThemeSync();
  const connectionStatus = useConnectionStatus();
  const { models, loading: modelsLoading, error: modelsError, reload: reloadModels } = useModels();
  const [settings] = useState(() =>
    typeof window !== "undefined" ? loadSettings() : { enterToSend: true, theme: "system" as const }
  );

  const defaultModelId = models[0]?.id ?? "";
  const {
    conversations,
    activeConversation,
    activeId,
    hydrated,
    newChat,
    selectChat,
    renameChat,
    deleteChat,
    setConversationModel,
    appendMessage,
    updateMessage,
  } = useConversations(defaultModelId);

  const { send, stop, retry, isStreaming } = useChatStream(appendMessage, updateMessage);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [starterPrompt, setStarterPrompt] = useState<string | undefined>(undefined);
  const composerRef = useRef<ComposerHandle>(null);

  // Once models load, if there's no conversation yet, seed one so the UI never
  // shows a broken/empty shell.
  useEffect(() => {
    if (hydrated && conversations.length === 0 && defaultModelId) {
      newChat(defaultModelId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, defaultModelId]);

  const currentModel = useMemo(
    () => models.find((m) => m.id === activeConversation?.model) ?? null,
    [models, activeConversation]
  );

  function handleSend(text: string) {
    if (!activeConversation) return;
    setStarterPrompt(undefined);
    send(activeConversation, text);
  }

  function handleSelectModel(modelId: string) {
    if (!activeId) return;
    setConversationModel(activeId, modelId);
  }

  function handleRetry(messageId: string) {
    if (!activeConversation) return;
    retry(activeConversation, messageId);
  }

  function handleChangeModel() {
    composerRef.current?.openModelPicker();
  }

  return (
    <div className={styles.shell}>
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={(id) => {
          selectChat(id);
          setSidebarOpen(false);
        }}
        onNewChat={() => {
          newChat(activeConversation?.model || defaultModelId);
          setSidebarOpen(false);
        }}
        onRename={renameChat}
        onDelete={deleteChat}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={styles.main}>
        <header className={styles.header}>
          <button
            className={styles.menuButton}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <MenuIcon />
          </button>

          <span className={styles.wordmark}>
            {activeConversation?.title && activeConversation.messages.length > 0
              ? activeConversation.title
              : "Nexa"}
          </span>

          <div className={styles.headerSpacer} />

          <span className={styles.status} title={
            connectionStatus === "online"
              ? "Connected to the AI gateway"
              : connectionStatus === "offline"
              ? "Unable to reach the AI gateway"
              : "Checking connection…"
          }>
            <span
              className={[
                styles.statusDot,
                connectionStatus === "online" && styles.statusOnline,
                connectionStatus === "offline" && styles.statusOffline,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden
            />
            <span className={styles.statusLabel}>
              {connectionStatus === "online"
                ? "Online"
                : connectionStatus === "offline"
                ? "Offline"
                : "Checking…"}
            </span>
          </span>
        </header>

        {activeConversation ? (
          <>
            <MessageList
              messages={activeConversation.messages}
              currentModel={currentModel}
              onPickStarter={setStarterPrompt}
              onRetry={handleRetry}
              onChangeModel={handleChangeModel}
            />
            <Composer
              ref={composerRef}
              onSend={handleSend}
              onStop={stop}
              isStreaming={isStreaming}
              enterToSend={settings.enterToSend}
              disabled={!activeConversation.model}
              supportsVision={currentModel?.capabilities.vision}
              prefill={starterPrompt}
              models={models}
              selectedModelId={activeConversation.model}
              onSelectModel={handleSelectModel}
              modelsLoading={modelsLoading}
              modelsError={modelsError}
              onRetryModels={reloadModels}
            />
          </>
        ) : (
          <div className={styles.loadingState}>
            {modelsLoading ? "Loading models…" : "Preparing your workspace…"}
          </div>
        )}
      </div>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
