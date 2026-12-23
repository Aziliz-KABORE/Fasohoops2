'use client';

import { ArrowLeft, Search, Send, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ROUTES } from '@/app/routes';
import { MOCK_MESSAGE_THREADS, type MessageThread } from '@/shared/data/showcaseData';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function MessagesRoute() {
  const [threads, setThreads] = useState<MessageThread[]>(MOCK_MESSAGE_THREADS);
  const [selectedId, setSelectedId] = useState<string>(MOCK_MESSAGE_THREADS[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const visibleThreads = threads.filter((t) => {
    const q = search.trim().toLowerCase();
    return !q || t.contactName.toLowerCase().includes(q) || t.clubOrOrg.toLowerCase().includes(q);
  });

  const activeThread = threads.find((t) => t.id === selectedId) ?? visibleThreads[0] ?? null;

  const handleSendMessage = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !activeThread) return;

    setThreads((prev) =>
      prev.map((thr) =>
        thr.id === activeThread.id
          ? {
              ...thr,
              unreadCount: 0,
              lastTimestamp: 'À l’instant',
              messages: [
                ...thr.messages,
                {
                  id: `msg-${String(Date.now())}`,
                  sender: 'me',
                  text: content,
                  time: 'À l’instant',
                },
              ],
            }
          : thr,
      ),
    );
    setDraft('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Messagerie Recrutement
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Échanges directs entre joueurs, clubs homologués, tuteurs et direction FEBBA.
          </p>
        </div>
        <Link href={ROUTES.offers}>
          <Button variant="outline" size="sm">
            Voir les offres
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Threads Sidebar */}
        <Card
          className={cn(
            'space-y-3 p-4 lg:col-span-4',
            mobileShowChat ? 'hidden lg:block' : 'block',
          )}
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Rechercher une conversation"
              placeholder="Rechercher un club, coach..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-white"
            />
          </div>

          <div className="space-y-2">
            {visibleThreads.map((thr) => {
              const selected = activeThread?.id === thr.id;
              return (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(thr.id);
                    setMobileShowChat(true);
                    setThreads((prev) =>
                      prev.map((item) => (item.id === thr.id ? { ...item, unreadCount: 0 } : item)),
                    );
                  }}
                  className={cn(
                    'w-full rounded-2xl border p-3 text-left transition-colors',
                    selected
                      ? 'border-brand-orange bg-orange-50/70 dark:bg-orange-950/30'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0D111D]',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-brand-navy dark:text-white">
                      {thr.contactName}
                    </p>
                    <span className="text-[11px] font-medium text-slate-400">
                      {thr.lastTimestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {thr.clubOrOrg}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                      {thr.messages[thr.messages.length - 1]?.text}
                    </p>
                    {thr.unreadCount > 0 ? (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-orange px-1.5 text-[10px] font-extrabold text-white">
                        {thr.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Active Chat Pane */}
        <Card
          className={cn(
            'flex min-h-[460px] flex-col justify-between p-4 sm:p-5 lg:col-span-8',
            mobileShowChat ? 'flex' : 'hidden lg:flex',
          )}
        >
          {activeThread ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Revenir aux conversations"
                    onClick={() => {
                      setMobileShowChat(false);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 lg:hidden dark:border-slate-700"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-sm font-extrabold text-white">
                    {activeThread.contactName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold text-brand-navy dark:text-white">
                        {activeThread.contactName}
                      </h2>
                      {activeThread.verified ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeThread.contactRole} · {activeThread.clubOrOrg}
                    </p>
                  </div>
                </div>
                <Badge tone="success">Canal sécurisé</Badge>
              </div>

              <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col',
                      msg.sender === 'me' ? 'items-end' : 'items-start',
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                        msg.sender === 'me'
                          ? 'bg-brand-orange text-white'
                          : 'bg-slate-100 text-brand-navy dark:bg-[#0D111D] dark:text-slate-100',
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 px-1 text-[10px] font-medium text-slate-400">
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
              >
                <input
                  type="text"
                  aria-label="Écrire un message"
                  placeholder="Écrire un message au recruteur ou joueur..."
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                  }}
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-white"
                />
                <Button type="submit" variant="primary" disabled={!draft.trim()}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Envoyer</span>
                </Button>
              </form>
            </>
          ) : (
            <p className="m-auto text-sm text-slate-500">
              Sélectionnez une conversation pour commencer.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
