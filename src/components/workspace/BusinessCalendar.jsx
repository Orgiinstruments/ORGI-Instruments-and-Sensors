'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, CalendarDays, List, ArrowUpRight, User, Clock } from 'lucide-react';

const KIND_STYLES = {
  'Visit': { dot: 'bg-sky-400', chip: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  'Follow-up': { dot: 'bg-amber-400', chip: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  'Work Order': { dot: 'bg-accent', chip: 'bg-accent/15 text-accent border-accent/30' },
  'AMC': { dot: 'bg-emerald-400', chip: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  'Calibration': { dot: 'bg-purple-400', chip: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  'Checklist': { dot: 'bg-indigo-400', chip: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
};

function getStyle(kind) {
  return KIND_STYLES[kind] || { dot: 'bg-accent', chip: 'bg-admin-elevated text-admin-heading border-admin-border' };
}

export default function BusinessCalendar({ range, events = [], base, team = false }) {
  const [view, setView] = useState('month'); // 'month' | 'agenda'
  const [kindFilter, setKindFilter] = useState('All');

  const [todayKey] = useState(() => {
    const ist = new Date(Date.now() + 330 * 60000);
    return ist.toISOString().slice(0, 10);
  });

  const todayMonth = todayKey.slice(0, 7);
  const todayDayNum = todayMonth === range.month ? Number(todayKey.slice(8, 10)) : null;

  const [selectedDay, setSelectedDay] = useState(() => {
    if (todayDayNum && range.days.includes(todayDayNum)) return todayDayNum;
    const firstWithEvent = events[0]?.day;
    return firstWithEvent && range.days.includes(firstWithEvent) ? firstWithEvent : range.days[0];
  });

  const kinds = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.kind).filter(Boolean)));
    return ['All', ...unique];
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (kindFilter === 'All') return events;
    return events.filter((e) => e.kind === kindFilter);
  }, [events, kindFilter]);

  const byDay = useMemo(() => {
    const map = new Map();
    for (const event of filteredEvents) {
      map.set(event.day, [...(map.get(event.day) || []), event]);
    }
    return map;
  }, [filteredEvents]);

  const monthLabel = new Date(range.month + '-01T12:00:00Z').toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const selectedDayEvents = byDay.get(selectedDay) || [];
  const selectedDateLabel = selectedDay
    ? new Date(`${range.month}-${String(selectedDay).padStart(2, '0')}T12:00:00Z`).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '';

  const agendaDays = useMemo(() => {
    return range.days
      .map((day) => ({ day, items: byDay.get(day) || [] }))
      .filter((d) => d.items.length > 0);
  }, [range.days, byDay]);

  return (
    <section className="space-y-5">
      {/* Top Toolbar */}
      <div className="p-4 rounded-md bg-admin-surface border border-admin-border flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Month Nav */}
          <div className="flex items-center gap-2">
            <Link
              href={`${base}?month=${range.previous}`}
              aria-label="Previous month"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-admin-border bg-admin-bg text-admin-text hover:text-admin-heading hover:border-admin-muted transition-colors"
            >
              <ChevronLeft size={16} />
            </Link>
            <h3 className="font-heading font-semibold text-base sm:text-lg text-admin-heading min-w-[155px] text-center">
              {monthLabel}
            </h3>
            <Link
              href={`${base}?month=${range.next}`}
              aria-label="Next month"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-admin-border bg-admin-bg text-admin-text hover:text-admin-heading hover:border-admin-muted transition-colors"
            >
              <ChevronRight size={16} />
            </Link>
            {range.month !== todayMonth && (
              <Link
                href={`${base}?month=${todayMonth}`}
                className="ml-1 px-3 py-1.5 rounded-md border border-admin-border bg-admin-bg text-xs font-medium text-accent hover:border-accent/60 transition-colors"
              >
                Today
              </Link>
            )}
          </div>

          {/* View Toggle */}
          <div className="inline-flex p-1 rounded-md bg-admin-bg border border-admin-border">
            <button
              type="button"
              onClick={() => setView('month')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                view === 'month' ? 'bg-accent text-white' : 'text-admin-text hover:text-admin-heading'
              }`}
            >
              <CalendarDays size={13} />
              Month
            </button>
            <button
              type="button"
              onClick={() => setView('agenda')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                view === 'agenda' ? 'bg-accent text-white' : 'text-admin-text hover:text-admin-heading'
              }`}
            >
              <List size={13} />
              Agenda
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-admin-border">
          <div className="flex flex-wrap gap-1.5">
            {kinds.map((kind) => {
              const active = kindFilter === kind;
              const style = getStyle(kind);
              const count = kind === 'All' ? events.length : events.filter((e) => e.kind === kind).length;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-admin-heading text-admin-bg border-admin-heading'
                      : 'bg-admin-bg text-admin-text border-admin-border hover:border-admin-muted hover:text-admin-heading'
                  }`}
                >
                  {kind !== 'All' && <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />}
                  <span>{kind}</span>
                  <span className={active ? 'text-admin-bg/70' : 'text-admin-muted'}>({count})</span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-admin-muted">
            {filteredEvents.length} scheduled item{filteredEvents.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Month View + Interactive Day Panel */}
      {view === 'month' ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
          {/* Calendar Grid */}
          <div className="xl:col-span-2 rounded-md bg-admin-surface border border-admin-border overflow-hidden">
            <div className="grid grid-cols-7 border-b border-admin-border bg-admin-bg">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="py-2.5 text-center text-[11px] font-heading uppercase tracking-wider text-admin-muted">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {Array.from({ length: range.offset }, (_, i) => (
                <div key={'empty-' + i} className="min-h-[72px] sm:min-h-[92px] border-b border-r border-admin-border/50 bg-admin-bg/40" />
              ))}

              {range.days.map((day) => {
                const dayEvents = byDay.get(day) || [];
                const isToday = day === todayDayNum;
                const isSelected = day === selectedDay;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[72px] sm:min-h-[92px] p-1.5 sm:p-2 border-b border-r border-admin-border/60 text-left flex flex-col gap-1 transition-colors focus:outline-none ${
                      isSelected
                        ? 'bg-accent/10 ring-1 ring-inset ring-accent'
                        : 'hover:bg-admin-elevated/50 bg-admin-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                          isToday
                            ? 'bg-accent text-white font-bold'
                            : isSelected
                              ? 'text-admin-heading font-semibold'
                              : 'text-admin-text'
                        }`}
                      >
                        {day}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-semibold text-admin-muted sm:hidden">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    {/* Event Dots (mobile) */}
                    {dayEvents.length > 0 && (
                      <div className="flex flex-wrap gap-1 sm:hidden mt-1">
                        {dayEvents.slice(0, 4).map((e) => (
                          <span key={e.id} className={`w-1.5 h-1.5 rounded-full ${getStyle(e.kind).dot}`} />
                        ))}
                      </div>
                    )}

                    {/* Event Chips (tablet/desktop) */}
                    <div className="hidden sm:flex flex-col gap-1 w-full">
                      {dayEvents.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          className={`block truncate rounded px-1.5 py-0.5 text-[10px] font-medium border ${getStyle(e.kind).chip}`}
                          title={`${e.kind}: ${e.title}`}
                        >
                          {e.title}
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[10px] text-admin-muted px-1">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Detail Panel */}
          <div className="rounded-md bg-admin-surface border border-admin-border overflow-hidden xl:sticky top-4">
            <div className="p-4 border-b border-admin-border bg-admin-bg flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-heading uppercase tracking-widest text-accent">Selected Day</p>
                <h4 className="text-sm font-semibold text-admin-heading mt-0.5">{selectedDateLabel}</h4>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-admin-elevated border border-admin-border text-admin-heading">
                {selectedDayEvents.length}
              </span>
            </div>

            <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map((e) => {
                  const style = getStyle(e.kind);
                  return (
                    <Link
                      key={e.id}
                      href={e.href}
                      className="block p-3.5 rounded-md bg-admin-bg border border-admin-border hover:border-accent/60 transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${style.chip}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                          {e.kind}
                        </span>
                        <ArrowUpRight size={14} className="text-admin-muted group-hover:text-accent shrink-0 transition-colors" />
                      </div>
                      <p className="text-sm font-medium text-admin-heading group-hover:text-accent transition-colors">
                        {e.title}
                      </p>
                      {e.subtitle && (
                        <p className="text-xs text-admin-muted mt-1">{e.subtitle}</p>
                      )}
                      {(team && e.owner) || e.priority ? (
                        <div className="flex flex-wrap items-center gap-3 mt-2 pt-2 border-t border-admin-border/60 text-[11px] text-admin-text">
                          {team && e.owner && (
                            <span className="inline-flex items-center gap-1">
                              <User size={11} className="text-admin-muted" />
                              {e.owner}
                            </span>
                          )}
                          {e.priority && (
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <Clock size={11} />
                              {e.priority}
                            </span>
                          )}
                        </div>
                      ) : null}
                    </Link>
                  );
                })
              ) : (
                <div className="py-10 text-center">
                  <CalendarDays size={24} className="text-admin-muted mx-auto mb-2 opacity-50" />
                  <p className="text-xs text-admin-muted">No scheduled items on this day.</p>
                  <p className="text-[11px] text-admin-muted/70 mt-1">Click another date with dots or chips to inspect.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Agenda List View */
        <div className="rounded-md bg-admin-surface border border-admin-border divide-y divide-admin-border">
          {agendaDays.length > 0 ? (
            agendaDays.map(({ day, items }) => {
              const isToday = day === todayDayNum;
              const dateLabel = new Date(`${range.month}-${String(day).padStart(2, '0')}T12:00:00Z`).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone: 'UTC',
              });
              return (
                <div key={day} className="p-4 flex flex-col md:flex-row gap-4">
                  <div className="md:w-36 shrink-0">
                    <span className={`inline-flex items-center gap-2 text-sm font-heading font-semibold ${isToday ? 'text-accent' : 'text-admin-heading'}`}>
                      {dateLabel}
                      {isToday && <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent text-white uppercase">Today</span>}
                    </span>
                  </div>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((e) => {
                      const style = getStyle(e.kind);
                      return (
                        <Link
                          key={e.id}
                          href={e.href}
                          className="p-3 rounded-md bg-admin-bg border border-admin-border hover:border-accent/60 transition-colors flex items-start justify-between gap-2 group"
                        >
                          <div className="min-w-0">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border mb-1.5 ${style.chip}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                              {e.kind}
                            </span>
                            <p className="text-sm font-medium text-admin-heading truncate group-hover:text-accent transition-colors">
                              {e.title}
                            </p>
                            {e.subtitle && <p className="text-xs text-admin-muted truncate mt-0.5">{e.subtitle}</p>}
                            {team && e.owner && <p className="text-[11px] text-admin-text mt-1">{e.owner}</p>}
                          </div>
                          <ArrowUpRight size={14} className="text-admin-muted group-hover:text-accent shrink-0 mt-1" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-14 text-center">
              <CalendarDays size={28} className="text-admin-muted mx-auto mb-2 opacity-50" />
              <p className="text-sm text-admin-muted">No scheduled items for {monthLabel}.</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
