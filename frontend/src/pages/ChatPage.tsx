import { FormEvent, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';
import { ChatBubble } from '../components/chat/ChatBubble';
import { SuggestedQuestions } from '../components/chat/SuggestedQuestions';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { chatApi } from '../lib/api';
import { useSession } from '../hooks/useSession';
import type { ChatMessage } from '../types/api';

export function ChatPage() {
  const { activeSession } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const assistantRef = useRef('');

  const submit = async (event?: FormEvent, forcedQuestion?: string) => {
    event?.preventDefault();
    const question = forcedQuestion || input.trim();
    if (!question || !activeSession || streaming) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: question }, { role: 'assistant', content: '' }];
    setMessages(nextMessages);
    setInput('');
    setStreaming(true);
    assistantRef.current = '';
    try {
      await chatApi.streamAsk(activeSession, question, messages, (token) => {
        assistantRef.current += token;
        setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, content: assistantRef.current } : message));
      });
    } catch (error) {
      setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, content: (error as Error).message } : message));
    } finally {
      setStreaming(false);
    }
  };

  if (!activeSession) {
    return (
      <PageShell>
        <Card>
          <p className="text-body-md text-muted">Upload a resume before starting a chat.</p>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-12">
        <h1 className="font-display text-display-md font-normal text-ink dark:text-on-dark">Ask your resume</h1>
        <p className="mt-4 text-body-md text-body dark:text-muted">Streaming RAG chat powered by your resume context</p>
      </div>

      <Card className="flex min-h-[68vh] flex-col gap-6">
        <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border border-hairline bg-surface-soft p-6">
          {messages.length ? (
            messages.map((message, index) => <ChatBubble key={`${message.role}-${index}`} message={message} />)
          ) : (
            <p className="text-body-md text-muted">Start with a suggested question or ask anything about your resume.</p>
          )}
        </div>

        <SuggestedQuestions onPick={(question) => submit(undefined, question)} />

        <form onSubmit={submit} className="flex gap-3">
          <input
            className="h-12 flex-1 rounded-sm border border-hairline bg-canvas px-4 text-body-md text-ink outline-none transition-colors duration-300 placeholder:text-muted hover:border-body focus-visible:border-info-border focus-visible:shadow-button-focus dark:bg-surface-dark dark:text-on-dark dark:border-border-strong"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about skills, roles, gaps, or improvements…"
          />
          <Button type="submit" disabled={streaming || !input.trim()}>
            <SendHorizontal className="h-4 w-4" /> Send
          </Button>
        </form>
      </Card>
    </PageShell>
  );
}
