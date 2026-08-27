export type ModelCapabilities = {
  vision?: boolean;
  search?: boolean;
  tools?: boolean;
  reasoning?: boolean;
  audioInput?: boolean;
  videoInput?: boolean;
  imageOutput?: boolean;
};

export type AIModel = {
  id: string;
  name: string;
  provider: string;
  providerLabel: string;
  monogram: string;
  capabilities: ModelCapabilities;
  contextLength?: number;
  maxCompletionTokens?: number;
};

export type MessageRole = "user" | "assistant" | "system";

export type MessageStatus = "pending" | "streaming" | "done" | "error";

export type Message = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  status?: MessageStatus;
  error?: string;
  model?: string;
};

export type Conversation = {
  id: string;
  title: string;
  model: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
};

// Raw shapes as they may arrive from the gateway - intentionally loose/optional
// everywhere since we cannot assume every provider fills every field.
export type RawModelCapabilities = {
  vision?: boolean;
  search?: boolean;
  tools?: boolean;
  reasoning?: boolean;
  audio_input?: boolean;
  video_input?: boolean;
  image_output?: boolean;
};

export type RawModel = {
  id?: string;
  object?: string;
  owned_by?: string;
  capabilities?: RawModelCapabilities;
  context_length?: number;
  max_completion_tokens?: number;
  [key: string]: unknown;
};

export type RawModelListResponse = {
  object?: string;
  data?: RawModel[];
};

export type ApiErrorShape = {
  status: number;
  message: string;
};
