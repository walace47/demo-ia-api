export interface ChatMessage {
  role: string;
  content: string;
  type?: string;
}

export class ChatHistory {
  private history: Record<string, ChatMessage[]>;

  constructor() {
    this.history = {};
  }

  addMessage(room: string, message: ChatMessage): void {
    if (!this.history[room]) {
      this.history[room] = [];
    }
    this.history[room].push(message);
  }

  getHistory(room: string): ChatMessage[] {
    return this.history[room] || [];
  }
}
