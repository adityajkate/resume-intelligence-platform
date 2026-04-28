import type { ChatMessage } from '../../types/api';
import { cn } from '../../lib/cn';

export function ChatBubble({ message }: { message: ChatMessage }) {
  const assistant = message.role === 'assistant';
  return (
    <div className={cn('flex', assistant ? 'justify-start' : 'justify-end')}>
      <div
        className={cn(
          'max-w-[82%] rounded-lg px-5 py-3 leading-relaxed',
          assistant
            ? 'border border-hairline bg-canvas text-ink dark:bg-surface-dark dark:text-on-dark'
            : 'bg-primary text-on-primary',
        )}
      >
        <p className="whitespace-pre-wrap text-body-md">{message.content}</p>
      </div>
    </div>
  );
}
