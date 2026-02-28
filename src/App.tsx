import React, { useState, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  isToday
} from 'date-fns';
import { pl } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, Tag, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { CalendarEvent, Category, CATEGORIES, CATEGORY_COLORS } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Osobiste');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const event: CalendarEvent = {
      id: crypto.randomUUID(),
      title: newTitle,
      description: newDesc,
      date: selectedDate.toISOString(),
      category: newCategory,
      isCompleted: false,
    };

    try {
      await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      setEvents([...events, event]);
      setIsModalOpen(false);
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      console.error('Failed to add event', err);
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await fetch(`/api/events/${id}`, { method: 'DELETE' });
      setEvents(events.filter(e => e.id !== id));
    } catch (err) {
      console.error('Failed to delete event', err);
    }
  };

  const toggleComplete = async (id: string) => {
    const event = events.find(e => e.id === id);
    if (!event) return;
    
    try {
      await fetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !event.isCompleted }),
      });
      setEvents(events.map(e => e.id === id ? { ...e, isCompleted: !e.isCompleted } : e));
    } catch (err) {
      console.error('Failed to update event', err);
    }
  };

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const getCountdown = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date().getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `zostało ${hours}h`;
    return 'Zaczyna się wkrótce';
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar - Upcoming & Stats */}
      <aside className="w-full lg:w-80 bg-white border-r border-neutral-200 p-6 flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Evently</h1>
          <p className="text-sm text-neutral-500">Twój osobisty harmonogram</p>
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Nadchodzące</h2>
            <Clock className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="space-y-4">
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-neutral-400 italic">Brak nadchodzących wydarzeń</p>
            ) : (
              upcomingEvents.map(event => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={event.id} 
                  className="group relative p-3 rounded-xl border border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50 transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-white", CATEGORY_COLORS[event.category])}>
                      {event.category}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 bg-neutral-100 px-1.5 py-0.5 rounded">
                      {getCountdown(event.date)}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-neutral-800 truncate">{event.title}</h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    {format(new Date(event.date), 'd MMM, HH:mm', { locale: pl })}
                  </p>
                </motion.div>
              ))
            )}
          </div>
        </section>

        <section className="mt-auto">
          <div className="p-4 rounded-2xl bg-neutral-900 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/10 rounded-lg">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Wszystkie wydarzenia</p>
                <p className="text-xl font-bold">{events.length}</p>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(events.filter(e => e.isCompleted).length / (events.length || 1)) * 100}%` }}
                className="h-full bg-emerald-400"
              />
            </div>
            <p className="text-[10px] text-neutral-400 mt-2">
              {events.filter(e => e.isCompleted).length} z {events.length} zadań ukończonych
            </p>
          </div>
        </section>
      </aside>

      {/* Main Content - Calendar */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold text-neutral-900 capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: pl })}
            </h2>
            <div className="flex items-center gap-1 bg-white border border-neutral-200 rounded-lg p-1">
              <button onClick={prevMonth} className="p-1.5 hover:bg-neutral-100 rounded-md transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={nextMonth} className="p-1.5 hover:bg-neutral-100 rounded-md transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-neutral-800 transition-all shadow-lg shadow-neutral-200 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Dodaj wydarzenie
          </button>
        </header>

        <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
          {/* Calendar Header */}
          <div className="calendar-grid border-b border-neutral-100">
            {['Niedz', 'Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob'].map(day => (
              <div key={day} className="py-4 text-center text-xs font-bold uppercase tracking-widest text-neutral-400">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Body */}
          <div className="calendar-grid">
            {calendarDays.map((day, idx) => {
              const dayEvents = events.filter(e => isSameDay(new Date(e.date), day));
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, monthStart);

              return (
                <div 
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "min-h-[120px] p-2 border-r border-b border-neutral-100 cursor-pointer transition-all relative group",
                    !isCurrentMonth && "bg-neutral-50/50",
                    isSelected && "bg-neutral-50"
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium",
                      isToday(day) ? "bg-neutral-900 text-white" : "text-neutral-600",
                      !isCurrentMonth && "opacity-30"
                    )}>
                      {format(day, 'd')}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map(event => (
                      <div 
                        key={event.id}
                        className={cn(
                          "px-2 py-1 rounded-md text-[10px] font-medium truncate flex items-center gap-1.5",
                          CATEGORY_COLORS[event.category],
                          "text-white shadow-sm"
                        )}
                      >
                        <div className={cn("w-1 h-1 rounded-full bg-white", event.isCompleted && "opacity-50")} />
                        <span className={cn(event.isCompleted && "line-through opacity-70")}>
                          {event.title}
                        </span>
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-[10px] text-neutral-400 pl-1 font-medium">
                        + {dayEvents.length - 3} more
                      </div>
                    )}
                  </div>

                  {/* Hover indicator */}
                  <div className={cn(
                    "absolute inset-0 border-2 border-neutral-900 opacity-0 pointer-events-none transition-opacity rounded-sm",
                    isSelected && "opacity-100"
                  )} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <section className="mt-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            Wydarzenia na dzień {format(selectedDate, 'd MMMM yyyy', { locale: pl })}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence mode='popLayout'>
              {events.filter(e => isSameDay(new Date(e.date), selectedDate)).map(event => (
                <motion.div 
                  key={event.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex flex-col gap-4 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleComplete(event.id)}
                        className="text-neutral-400 hover:text-emerald-500 transition-colors"
                      >
                        {event.isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <h4 className={cn("font-bold text-neutral-800", event.isCompleted && "line-through text-neutral-400")}>
                        {event.title}
                      </h4>
                    </div>
                    <button 
                      onClick={() => deleteEvent(event.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all text-neutral-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {event.description && (
                    <p className="text-sm text-neutral-500 line-clamp-2">{event.description}</p>
                  )}

                  <div className="mt-auto pt-4 border-t border-neutral-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="w-3 h-3 text-neutral-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        {event.category}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-medium text-neutral-400">
                      {format(new Date(event.date), 'HH:mm')}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            <button 
              onClick={() => setIsModalOpen(true)}
              className="border-2 border-dashed border-neutral-200 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 text-neutral-400 hover:border-neutral-300 hover:text-neutral-500 transition-all group"
            >
              <Plus className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">Dodaj wydarzenie na ten dzień</span>
            </button>
          </div>
        </section>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-2xl font-bold mb-6">Nowe wydarzenie</h3>
                <form onSubmit={addEvent} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">Tytuł</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={newTitle}
                      onChange={e => setNewTitle(e.target.value)}
                      placeholder="Spotkanie z zespołem..."
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">Opis</label>
                    <textarea 
                      value={newDesc}
                      onChange={e => setNewDesc(e.target.value)}
                      placeholder="Omówienie kamieni milowych projektu..."
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all min-h-[100px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">Kategoria</label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewCategory(cat)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                            newCategory === cat 
                              ? "bg-neutral-900 text-white border-neutral-900" 
                              : "bg-white text-neutral-500 border-neutral-200 hover:border-neutral-300"
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-4">
                    <button 
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 px-6 py-3 rounded-xl font-bold text-neutral-500 hover:bg-neutral-50 transition-colors"
                    >
                      Anuluj
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 px-6 py-3 rounded-xl font-bold bg-neutral-900 text-white hover:bg-neutral-800 transition-colors shadow-lg shadow-neutral-200"
                    >
                      Utwórz wydarzenie
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
