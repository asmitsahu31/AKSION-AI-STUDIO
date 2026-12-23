export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  credits: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Generation {
  id: string;
  userId: string;
  prompt: string;
  url: string;
  type: "image" | "video" | "voice";
  status: "pending" | "completed" | "failed";
  aspectRatio?: string;
  duration?: number;
  resolution?: string;
  seed?: number;
  metadata?: Record<string, any>;
  isFavorite: boolean;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}
