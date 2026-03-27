import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ToolCall } from '@clawwork/shared';
import { Wrench, CheckCircle, Loader, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';

interface ToolCallCardProps {
  toolCall: ToolCall;
}

const RESULT_TRUNCATE_LIMIT = 500;

function getStatusIcon(status: ToolCall['status']) {
  switch (status) {
    case 'done':
      return CheckCircle;
    case 'error':
      return AlertCircle;
    case 'running':
      return Loader;
  }
}

function getStatusColor(status: ToolCall['status']): string {
  switch (status) {
    case 'done':
      return 'var(--accent)';
    case 'error':
      return 'var(--danger)';
    case 'running':
      return 'var(--text-muted)';
  }
}

export function ToolCallCard({ toolCall }: ToolCallCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const StatusIcon = getStatusIcon(toolCall.status);
  const statusColor = getStatusColor(toolCall.status);

  return (
    <div
      className="rounded-xl transition-colors"
      style={{
        backgroundColor: 'var(--bg-tertiary)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-label={`${toolCall.name} - ${toolCall.status}`}
        className="flex w-full items-center gap-2.5 px-3.5 text-left transition-colors"
        style={{ minHeight: 44 }}
      >
        <Wrench size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        <span className="type-label flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>
          {toolCall.name}
        </span>
        <StatusIcon
          size={13}
          style={{ color: statusColor }}
          className={toolCall.status === 'running' ? 'animate-spin' : ''}
          aria-hidden="true"
        />
        {expanded ? (
          <ChevronDown size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        ) : (
          <ChevronRight size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        )}
      </button>
      {expanded && (
        <div className="px-3.5 pb-3 pt-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          {toolCall.args && (
            <pre
              className="type-code-inline overflow-x-auto rounded-lg p-2"
              style={{ color: 'var(--text-muted)', backgroundColor: 'var(--bg-primary)' }}
            >
              {JSON.stringify(toolCall.args, null, 2)}
            </pre>
          )}
          {toolCall.result && (
            <pre
              className="type-code-inline mt-1.5 overflow-x-auto rounded-lg p-2"
              style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)' }}
            >
              {toolCall.result.length > RESULT_TRUNCATE_LIMIT
                ? toolCall.result.slice(0, RESULT_TRUNCATE_LIMIT) + '\u2026'
                : toolCall.result}
            </pre>
          )}
          {!toolCall.args && !toolCall.result && (
            <span className="type-support" style={{ color: 'var(--text-muted)' }}>
              {t('tools.emptyDetails')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
