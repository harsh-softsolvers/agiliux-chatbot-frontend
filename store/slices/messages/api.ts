/**
 * Messages API Interface
 * 
 * Defines the interface for external API integration.
 * Implement these functions with your actual backend API calls.
 */

import type {
  FetchMessagesParams,
  FetchMessagesResponse,
  SendMessageRequest,
  Message,
} from "./types";

// ============================================================================
// API Interface
// ============================================================================

/**
 * Messages API interface for backend integration
 */
export interface MessagesAPI {
  /**
   * Fetch messages for a conversation with pagination
   */
  fetchMessages(params: FetchMessagesParams): Promise<FetchMessagesResponse>;

  /**
   * Send a new message
   */
  sendMessage(request: SendMessageRequest): Promise<Message>;

  /**
   * Update an existing message
   */
  updateMessage(messageId: string, updates: Partial<Message>): Promise<Message>;

  /**
   * Delete a message
   */
  deleteMessage(messageId: string): Promise<void>;

  /**
   * Mark messages as read
   */
  markAsRead(conversationId: string, messageIds: string[]): Promise<void>;

  /**
   * Search messages in a conversation
   */
  searchMessages(conversationId: string, query: string, limit?: number): Promise<Message[]>;
}

// ============================================================================
// API Implementation Example
// ============================================================================

/**
 * Example API implementation using fetch
 * Replace with your actual backend integration
 */
export class HttpMessagesAPI implements MessagesAPI {
  constructor(private baseUrl: string, private getAuthToken: () => string | null) {}

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getAuthToken();
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  async fetchMessages(params: FetchMessagesParams): Promise<FetchMessagesResponse> {
    const searchParams = new URLSearchParams({
      limit: (params.limit || 50).toString(),
      ...(params.cursor && {
        cursor_timestamp: params.cursor.timestamp,
        cursor_message_id: params.cursor.messageId,
      }),
      ...(params.direction && { direction: params.direction }),
    });

    return this.request<FetchMessagesResponse>(
      `/conversations/${params.conversationId}/messages?${searchParams}`
    );
  }

  async sendMessage(request: SendMessageRequest): Promise<Message> {
    return this.request<Message>(`/conversations/${request.conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify({
        content: request.content,
        type: request.type,
        attachments: request.attachments,
        parent_id: request.parentId,
      }),
    });
  }

  async updateMessage(messageId: string, updates: Partial<Message>): Promise<Message> {
    return this.request<Message>(`/messages/${messageId}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  }

  async deleteMessage(messageId: string): Promise<void> {
    await this.request(`/messages/${messageId}`, {
      method: "DELETE",
    });
  }

  async markAsRead(conversationId: string, messageIds: string[]): Promise<void> {
    await this.request(`/conversations/${conversationId}/messages/read`, {
      method: "POST",
      body: JSON.stringify({ message_ids: messageIds }),
    });
  }

  async searchMessages(conversationId: string, query: string, limit = 20): Promise<Message[]> {
    const searchParams = new URLSearchParams({
      q: query,
      limit: limit.toString(),
    });

    const response = await this.request<{ messages: Message[] }>(
      `/conversations/${conversationId}/messages/search?${searchParams}`
    );

    return response.messages;
  }
}

// ============================================================================
// WebSocket Integration (Optional)
// ============================================================================

/**
 * WebSocket message event types
 */
export type MessageEvent =
  | { type: "message_sent"; data: Message }
  | { type: "message_updated"; data: Message }
  | { type: "message_deleted"; data: { messageId: string; conversationId: string } }
  | { type: "messages_read"; data: { conversationId: string; messageIds: string[] } };

/**
 * WebSocket manager for real-time message updates
 */
export class MessagesWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(
    private wsUrl: string,
    private getAuthToken: () => string | null,
    private onMessage: (event: MessageEvent) => void
  ) {}

  connect(): void {
    const token = this.getAuthToken();
    if (!token) {
      console.warn("Cannot connect to messages WebSocket: no auth token");
      return;
    }

    try {
      this.ws = new WebSocket(`${this.wsUrl}?token=${encodeURIComponent(token)}`);

      this.ws.onopen = () => {
        console.log("Messages WebSocket connected");
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const messageEvent: MessageEvent = JSON.parse(event.data);
          this.onMessage(messageEvent);
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      this.ws.onclose = () => {
        console.log("Messages WebSocket disconnected");
        this.scheduleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error("Messages WebSocket error:", error);
      };
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      const delay = Math.pow(2, this.reconnectAttempts) * 1000; // Exponential backoff
      this.reconnectAttempts++;

      setTimeout(() => {
        console.log(`Attempting to reconnect WebSocket (attempt ${this.reconnectAttempts})`);
        this.connect();
      }, delay);
    } else {
      console.error("Max WebSocket reconnection attempts reached");
    }
  }
}