import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp, Square, Plus } from 'lucide-react';
import { composer, ensureHydrationReady } from '../stores';
import { useMessageStore, useTaskStore, useUiStore } from '../stores/hooks';

interface ChatInputProps {
  taskId: string;
}

const MAX_HEIGHT = 120;

export function ChatInput({ taskId }: ChatInputProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendShortcut = useUiStore((s) => s.sendShortcut);
  const storeTaskId = taskId === '__pending__' ? '' : taskId;
  const processing = useMessageStore((s) => (storeTaskId ? s.processingTasks.has(storeTaskId) : false));
  const hasActiveTurn = useMessageStore((s) => (storeTaskId ? !!s.activeTurnByTask[storeTaskId] : false));
  const isStreaming = processing || hasActiveTurn;

  const pendingNewTask = useTaskStore((s) => s.pendingNewTask);
  const task = useTaskStore((s) => s.tasks.find((tk) => tk.id === taskId));
  const gatewayStatus = useUiStore((s) => (task?.gatewayId ? s.gatewayStatusMap[task.gatewayId] : undefined));
  const pendingGatewayStatus = useUiStore((s) =>
    pendingNewTask?.gatewayId ? s.gatewayStatusMap[pendingNewTask.gatewayId] : undefined,
  );
  const connected = taskId === '__pending__' ? pendingGatewayStatus === 'connected' : gatewayStatus === 'connected';

  const placeholder = !connected ? t('gateway.connecting') : t('chat.inputPlaceholder');

  const handleSend = useCallback(async () => {
    const content = text.trim();
    if (!content) return;

    const prev = text;
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '32px';
    }

    try {
      await composer.send(taskId === '__pending__' ? undefined : taskId, {
        content,
        titleHint: content,
      });
    } catch {
      setText(prev);
    }
  }, [text, taskId]);

  const handleAbort = useCallback(async () => {
    if (taskId === '__pending__') return;
    try {
      await composer.abort(taskId);
    } catch {
      /* abort is best-effort */
    }
  }, [taskId]);

  const handleNewTask = useCallback(async () => {
    await ensureHydrationReady();
    useTaskStore.getState().startNewTask();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const meta = e.metaKey || e.ctrlKey;
      const shouldSend = sendShortcut === 'cmdEnter' ? meta && !e.shiftKey : !meta && !e.shiftKey;
      if (!shouldSend) return;
      e.preventDefault();
      if (!isStreaming && text.trim()) {
        handleSend();
      }
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, MAX_HEIGHT) + 'px';
    }
  };

  const canSend = text.trim() && connected;

  return (
    <div className="safe-area-bottom px-3 py-2" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div
        className="flex items-end gap-1.5 rounded-[24px] px-1.5 py-1.5 transition-shadow duration-200"
        style={{
          backgroundColor: 'var(--input-bar-bg)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <button
          onClick={handleNewTask}
          aria-label={t('drawer.newTaskButton')}
          className="flex shrink-0 items-center justify-center rounded-full transition-all duration-150 active:scale-90"
          style={{ color: 'var(--text-muted)', width: 34, height: 34 }}
        >
          <Plus size={18} strokeWidth={2} />
        </button>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={placeholder}
          disabled={!connected}
          rows={1}
          aria-label={t('chat.inputPlaceholder')}
          className="type-body flex-1 resize-none bg-transparent py-1.5 outline-none placeholder:transition-colors placeholder:duration-200"
          style={{ color: 'var(--text-primary)', minHeight: 34 }}
        />
        {isStreaming ? (
          <button
            onClick={handleAbort}
            aria-label={t('chat.abortButton')}
            className="flex shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-90"
            style={{
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              width: 34,
              height: 34,
            }}
          >
            <Square size={13} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!canSend}
            aria-label={t('chat.sendButton')}
            className="flex shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-90"
            style={{
              backgroundColor: canSend ? 'var(--accent)' : 'var(--bg-hover)',
              color: canSend ? 'var(--accent-foreground)' : 'var(--text-muted)',
              width: 34,
              height: 34,
              boxShadow: canSend ? 'var(--shadow-accent-glow)' : 'none',
            }}
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  );
}
