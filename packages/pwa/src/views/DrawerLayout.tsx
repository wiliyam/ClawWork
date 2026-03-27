import { useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, LazyMotion, domMax, m } from 'framer-motion';
import { Menu, Settings, LogOut, ChevronDown, Search, SquarePen } from 'lucide-react';
import { useUiStore, useTaskStore } from '../stores/hooks';
import { AgentSelector } from '../components/AgentSelector';
import { GatewayDebugLog } from '../components/GatewayDebugLog';
import { destroyAllClients } from '../gateway/client-registry';
import { clearAll } from '../persistence/db';
import { TaskList } from '../components/TaskList';
import { GatewayStatus } from '../components/GatewayStatus';
import { ChatView } from './ChatView';
import { SettingsSheet } from '../components/SettingsSheet';
import { ensureHydrationReady } from '../stores';
import { useOverlay } from '../hooks/useOverlay';

const DRAWER_SPRING = { type: 'spring' as const, damping: 30, stiffness: 350 };
const INSTANT = { duration: 0 };

interface DrawerLayoutProps {
  onSignedOut: () => void;
}

export function DrawerLayout({ onSignedOut }: DrawerLayoutProps) {
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [agentSelectorOpen, setAgentSelectorOpen] = useState(false);
  const [debugLogOpen, setDebugLogOpen] = useState(false);
  const settingsOpen = useUiStore((s) => s.settingsOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const activeTaskId = useTaskStore((s) => s.activeTaskId);
  const pendingNewTask = useTaskStore((s) => s.pendingNewTask);
  const tasks = useTaskStore((s) => s.tasks);
  const activeTask = tasks.find((tk) => tk.id === activeTaskId);
  const edgeTouchRef = useRef<number | null>(null);

  const { portalTarget, containerRef, reducedMotion, handleKeyDown } = useOverlay(drawerOpen, () =>
    setDrawerOpen(false),
  );
  const drawerTransition = reducedMotion ? INSTANT : DRAWER_SPRING;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handleSignOut = useCallback(async () => {
    destroyAllClients();
    await clearAll();
    closeDrawer();
    onSignedOut();
  }, [closeDrawer, onSignedOut]);

  const handleNewTask = useCallback(async () => {
    await ensureHydrationReady();
    useTaskStore.getState().startNewTask();
    closeDrawer();
  }, [closeDrawer]);

  const handleAgentSelect = useCallback(async (agentId: string) => {
    await ensureHydrationReady();
    const gatewayId = useUiStore.getState().defaultGatewayId ?? undefined;
    useTaskStore.getState().startNewTask(gatewayId, agentId);
    setAgentSelectorOpen(false);
  }, []);

  return (
    <LazyMotion features={domMax}>
      <div className="flex h-full flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="safe-area-top" />

        {/* Glassmorphism header */}
        <header className="surface-glass safe-area-top relative z-10 flex shrink-0 items-center gap-1 px-2 py-1.5">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label={t('drawer.menuButton')}
            className="flex items-center justify-center rounded-xl p-2 transition-colors active:bg-[var(--state-hover)]"
            style={{ color: 'var(--text-secondary)', minHeight: 44, minWidth: 44 }}
          >
            <Menu size={22} strokeWidth={1.8} />
          </button>
          <button
            onClick={() => setAgentSelectorOpen(true)}
            className="flex flex-1 items-center gap-1 truncate rounded-lg px-1 py-1"
            aria-label={t('agents.selectTitle')}
          >
            <span className="type-label truncate" style={{ color: 'var(--text-primary)' }}>
              {activeTask?.title || (pendingNewTask ? t('tasks.newTask') : t('app.name'))}
            </span>
            <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
          </button>
          <GatewayStatusCompact onTap={() => setDebugLogOpen(true)} />
        </header>

        <main className="flex-1 overflow-hidden">
          <ChatView />
        </main>

        {/* Edge swipe to open drawer */}
        {!drawerOpen && (
          <div
            className="fixed inset-y-0 left-0 z-30"
            style={{ width: 14 }}
            onTouchStart={(e) => {
              edgeTouchRef.current = e.touches[0]!.clientX;
            }}
            onTouchMove={(e) => {
              if (edgeTouchRef.current !== null && e.touches[0]!.clientX - edgeTouchRef.current > 50) {
                edgeTouchRef.current = null;
                setDrawerOpen(true);
              }
            }}
            onTouchEnd={() => {
              edgeTouchRef.current = null;
            }}
          />
        )}
      </div>

      {createPortal(
        <AnimatePresence>
          {drawerOpen && (
            <>
              <m.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 surface-overlay"
                onClick={closeDrawer}
                aria-hidden="true"
              />
              <m.div
                key="drawer"
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={t('drawer.title')}
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={drawerTransition}
                drag="x"
                dragConstraints={{ right: 0 }}
                dragElastic={0.08}
                onDragEnd={(_e, info) => {
                  if (info.offset.x < -80 || info.velocity.x < -300) closeDrawer();
                }}
                className="fixed inset-y-0 left-0 z-50 flex w-80 flex-col outline-none"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  maxWidth: '82vw',
                  boxShadow: 'var(--shadow-floating)',
                }}
              >
                <div className="safe-area-top" />

                {/* Drawer header with search + new task */}
                <div className="flex items-center gap-2 px-4 py-3">
                  <div
                    className="flex flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Search size={15} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                    <span className="type-body" style={{ color: 'var(--text-muted)' }}>
                      {t('drawer.search')}
                    </span>
                  </div>
                  <button
                    onClick={handleNewTask}
                    aria-label={t('drawer.newTaskButton')}
                    className="flex shrink-0 items-center justify-center rounded-xl transition-all duration-150 active:scale-90"
                    style={{ color: 'var(--accent)', minHeight: 44, minWidth: 44 }}
                  >
                    <SquarePen size={20} strokeWidth={1.8} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  <TaskList onSelect={closeDrawer} />
                </div>

                {/* Drawer footer */}
                <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <GatewayStatus />
                  <button
                    onClick={() => {
                      useUiStore.getState().setSettingsOpen(true);
                      closeDrawer();
                    }}
                    aria-label={t('drawer.settings')}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 type-body transition-colors active:bg-[var(--state-hover)]"
                    style={{ color: 'var(--text-secondary)', minHeight: 44 }}
                  >
                    <Settings size={17} strokeWidth={1.8} aria-hidden="true" />
                    {t('drawer.settings')}
                  </button>
                  <button
                    onClick={handleSignOut}
                    aria-label={t('drawer.signOut')}
                    className="mt-0.5 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 type-body transition-colors active:bg-[var(--danger-bg)]"
                    style={{ color: 'var(--danger)', minHeight: 44 }}
                  >
                    <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
                    {t('drawer.signOut')}
                  </button>
                </div>
                <div className="safe-area-bottom" />
              </m.div>
            </>
          )}
        </AnimatePresence>,
        portalTarget,
      )}

      <AgentSelector
        open={agentSelectorOpen}
        onClose={() => setAgentSelectorOpen(false)}
        onSelect={handleAgentSelect}
      />

      <GatewayDebugLog open={debugLogOpen} onClose={() => setDebugLogOpen(false)} />

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} onSignOut={handleSignOut} />
    </LazyMotion>
  );
}

function GatewayStatusCompact({ onTap }: { onTap?: () => void }) {
  const { t } = useTranslation();
  const statusMap = useUiStore((s) => s.gatewayStatusMap);
  const entries = Object.entries(statusMap);
  if (entries.length === 0) return null;

  const allConnected = entries.every(([, s]) => s === 'connected');
  const anyConnecting = entries.some(([, s]) => s === 'connecting');

  const color = allConnected ? 'var(--accent)' : anyConnecting ? 'var(--warning)' : 'var(--danger)';
  const label = allConnected
    ? t('gateway.connected')
    : anyConnecting
      ? t('gateway.connecting')
      : t('gateway.disconnected');

  return (
    <button
      onClick={onTap}
      className="flex items-center justify-center rounded-xl p-2 transition-colors"
      style={{ minHeight: 44, minWidth: 44 }}
      aria-label={`${label} — tap for log`}
      role="status"
    >
      <div
        className="h-2 w-2 rounded-full"
        style={{
          backgroundColor: color,
          boxShadow: allConnected ? '0 0 6px var(--accent)' : 'none',
        }}
      />
    </button>
  );
}
