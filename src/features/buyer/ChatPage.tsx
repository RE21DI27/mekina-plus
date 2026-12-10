import React, { useOptimistic, useRef, useState, startTransition } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, ArrowLeft, ExternalLink, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ChatMessage } from '../../types/domain';
import { formatEtb } from '../../services/businessRules';
import { BuyerSubNav } from './BuyerDashboardPages';
import { Button, Card, EmptyState, FigureLabel } from '../../components/ui/Primitives';

const QUICK_REPLIES = [
  'Is it still available?',
  'Final price?',
  'Can I inspect it?',
];

export function ChatPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams] = useSearchParams();
  const initialConvId =
    searchParams.get('convId') ??
    state.chats.find((c) => c.listingId === searchParams.get('listingId'))?.id ??
    state.chats[0]?.id ??
    '';

  const [activeId, setActiveId] = useState<string>(initialConvId);
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(Boolean(searchParams.get('listingId') || searchParams.get('convId')));
  const [draft, setDraft] = useState('');
  const [rateError, setRateError] = useState('');
  const sentTimestampsRef = useRef<number[]>([]);

  const activeConv = state.chats.find((c) => c.id === activeId) ?? state.chats[0];

  const [optimisticMessages, addOptimisticMessage] = useOptimistic<ChatMessage[], ChatMessage>(
    activeConv?.messages ?? [],
    (current, newMsg) => [...current, newMsg]
  );

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !activeConv) return;
    setRateError('');

    const now = Date.now();
    sentTimestampsRef.current = sentTimestampsRef.current.filter((ts) => now - ts < 60000);
    if (sentTimestampsRef.current.length >= state.settings.maxChatMessagesPerMinute) {
      setRateError(
        `Rate limit reached: maximum ${state.settings.maxChatMessagesPerMinute} messages per minute. Please wait a moment.`
      );
      notify('error', 'Message rate limit exceeded', 'Max 20 messages per minute.');
      return;
    }
    sentTimestampsRef.current.push(now);

    const tempMsg: ChatMessage = {
      id: `opt-${now}`,
      conversationId: activeConv.id,
      senderId: state.currentUser?.id ?? 'usr-buyer-1',
      senderName: state.currentUser?.name ?? 'You',
      body: trimmed,
      createdAt: new Date(now).toISOString(),
      pending: true,
    };

    setDraft('');
    startTransition(() => {
      addOptimisticMessage(tempMsg);
      dispatch({
        type: 'SEND_CHAT_MESSAGE',
        listingId: activeConv.listingId,
        conversationId: activeConv.id,
        body: trimmed,
      });
    });
  };

  return (
    <>
      <BuyerSubNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 md:py-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Messages</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every conversation is anchored to a specific vehicle listing · Max 20 messages/minute.
            </p>
          </div>
          <FigureLabel fig="2.16" title="In-App Chat" />
        </div>

        {state.chats.length === 0 ? (
          <EmptyState
            title="No conversations yet"
            description="Open any vehicle listing and tap In-App Chat to message the seller directly."
          />
        ) : (
          <Card padding="none" className="overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
            {/* Conversation List */}
            <div
              className={`md:col-span-4 border-r border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 ${
                mobileShowThread ? 'hidden md:block' : 'block'
              }`}
            >
              {state.chats.map((conv) => {
                const isSelected = conv.id === activeConv?.id;
                const last = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      setActiveId(conv.id);
                      setMobileShowThread(true);
                      dispatch({ type: 'MARK_CHAT_READ', conversationId: conv.id });
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-action-50/70 dark:bg-action-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
                        {conv.sellerName}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-action-500 text-white text-[10px] font-bold tabular-nums">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-action-500 dark:text-action-300 truncate mt-0.5">
                      {conv.listingTitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {last?.body}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Chat Thread */}
            {activeConv && (
              <div
                className={`md:col-span-8 flex flex-col h-[560px] ${
                  mobileShowThread ? 'flex' : 'hidden md:flex'
                }`}
              >
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowThread(false)}
                      aria-label="Back to conversations"
                      className="md:hidden min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
                        {activeConv.listingTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {activeConv.sellerName} · {formatEtb(activeConv.listingPriceEtb)}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/vehicle/${activeConv.listingId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-action-500 dark:text-action-300 hover:underline shrink-0"
                  >
                    <span>Listing</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {optimisticMessages.map((msg) => {
                    const isMine = msg.senderId === (state.currentUser?.id ?? 'usr-buyer-1');
                    return (
                      <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${
                            isMine
                              ? 'bg-navy-900 dark:bg-action-400 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-navy-900 dark:text-slate-100'
                          } ${msg.pending ? 'opacity-70' : ''}`}
                        >
                          <p className="leading-relaxed">{msg.body}</p>
                          <p className={`text-[10px] mt-1 tabular-nums ${isMine ? 'text-white/70' : 'text-slate-400'}`}>
                            {msg.pending
                              ? 'Sending...'
                              : new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Replies + Composer */}
                <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {QUICK_REPLIES.map((qr) => (
                      <button
                        key={qr}
                        type="button"
                        onClick={() => sendMessage(qr)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-navy-900 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {qr}
                      </button>
                    ))}
                  </div>

                  {rateError && (
                    <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-trust-danger flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{rateError}</span>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage(draft);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      aria-label="Write a message"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a message to the seller..."
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-action-500"
                    />
                    <Button type="submit" aria-label="Send message" disabled={!draft.trim()}>
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Send</span>
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
