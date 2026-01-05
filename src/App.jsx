import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, BarChart2, Calendar, X, Trophy, Moon, Sun } from 'lucide-react';

// Utility to get today's date string in local time YYYY-MM-DD
const getTodayString = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Confetti particle effect component
const Confetti = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 600);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const particles = Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.1,
    duration: 0.6 + Math.random() * 0.4,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute animate-confetti"
          style={{
            left: `${p.left}%`,
            top: '-10px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: 0.8,
          }}
        >
          {[
            <span key="heart" className="text-2xl">💗</span>,
            <span key="star" className="text-2xl">✨</span>,
            <span key="check" className="text-2xl">✓</span>,
          ][p.id % 3]}
        </div>
      ))}
    </div>
  );
};

export default function RoutineTracker() {
  // --- State ---
  const [habits, setHabits] = useState([]);
  const [history, setHistory] = useState({});
  const [activeTab, setActiveTab] = useState('today');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [confetti, setConfetti] = useState(false);
  const [recentComplete, setRecentComplete] = useState(null);

  // --- Effects ---
  useEffect(() => {
    const savedHabits = localStorage.getItem('routine_habits');
    const savedHistory = localStorage.getItem('routine_history');

    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    localStorage.setItem('routine_habits', JSON.stringify(habits));
    localStorage.setItem('routine_history', JSON.stringify(history));
  }, [habits, history]);

  // --- Handlers ---
  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit = {
      id: Date.now().toString(),
      name: newHabitName.trim(),
      createdAt: getTodayString(),
    };

    setHabits([...habits, newHabit]);
    setNewHabitName('');
    setShowAddModal(false);
  };

  const deleteHabit = (id) => {
    if (window.confirm('Delete this habit?')) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const toggleHabitForToday = (habitId) => {
    const today = getTodayString();
    const completedToday = history[today] || [];
    const isCompleted = completedToday.includes(habitId);

    let newCompletedToday;
    if (isCompleted) {
      newCompletedToday = completedToday.filter(id => id !== habitId);
    } else {
      newCompletedToday = [...completedToday, habitId];
      setRecentComplete(habitId);
      setConfetti(true);
    }

    setHistory({
      ...history,
      [today]: newCompletedToday
    });
  };

  const calculateStreak = (habitId) => {
    let streak = 0;
    const date = new Date();

    for (let i = 0; i < 365; i++) {
      const d = new Date(date);
      d.setDate(d.getDate() - i);

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      if (i === 0) {
        if ((history[dateStr] || []).includes(habitId)) {
          streak++;
          continue;
        } else {
          continue;
        }
      }

      if ((history[dateStr] || []).includes(habitId)) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // --- UI Components ---
  const todayStr = getTodayString();
  const completedTodayIds = history[todayStr] || [];
  const progress = habits.length > 0 ? (completedTodayIds.length / habits.length) * 100 : 0;

  return (
    <div className="h-dvh w-full flex flex-col overflow-hidden select-none bg-white text-gray-800">
      {confetti && <Confetti onComplete={() => setConfetti(false)} />}

      {/* Header */}
      <header className="flex-none p-4 pb-3 z-10 border-b border-orange-200 bg-white">
        <div className="flex justify-between items-center max-w-md mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2 tracking-tight text-cyan-600">
              ✨
              Routine
            </h1>
            <p className="text-xs font-bold text-orange-600">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth w-full">
        <div className="max-w-md mx-auto p-4 pb-24 min-h-full">

          {/* Progress Card */}
          {activeTab === 'today' && habits.length > 0 && (
            <div className="mb-6 p-5 rounded-3xl shadow-lg border-2 border-cyan-300 bg-cyan-50">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h2 className="text-4xl font-black tracking-tighter text-cyan-700">{Math.round(progress)}%</h2>
                  <p className="text-xs font-bold text-cyan-600">Daily Completion</p>
                </div>
                <div className={`transition-transform ${progress === 100 ? 'animate-bounce scale-110' : 'scale-100'}`}>
                  <Trophy className={`h-10 w-10 ${progress === 100 ? 'text-orange-500' : 'text-orange-300'}`} />
                </div>
              </div>
              <div className="w-full bg-cyan-200 rounded-full h-3 overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-700 ease-out bg-cyan-600 shadow-lg shadow-cyan-600/50"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Tab Content */}
          {activeTab === 'today' && (
            <div className="space-y-3">
              {habits.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 rounded-3xl border-2 border-dashed border-green-300 bg-green-50">
                  <div className="text-5xl mb-4 animate-bounce">✨</div>
                  <p className="mb-6 text-center font-bold text-base text-green-700">Start your first routine!</p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-green-500 text-white px-8 py-3 rounded-full text-base font-bold shadow-lg shadow-green-500/40 active:scale-90 transition-transform duration-200 hover:bg-green-600"
                  >
                    + New Routine
                  </button>
                </div>
              ) : (
                habits.map(habit => {
                  const isCompleted = completedTodayIds.includes(habit.id);
                  const isRecentComplete = recentComplete === habit.id;
                  return (
                    <div
                      key={habit.id}
                      onClick={() => toggleHabitForToday(habit.id)}
                      className={`relative overflow-hidden flex items-center justify-between p-4 rounded-2xl cursor-pointer border-2 transition-all duration-200 active:scale-95 ${isCompleted
                        ? 'bg-green-100 border-green-400 shadow-md shadow-green-300/30'
                        : 'bg-white border-orange-200 shadow-md'
                        } ${isRecentComplete ? 'animate-pulse' : ''}`}
                    >
                      <div className="flex items-center gap-4 z-10 flex-1">
                        <div className={`relative w-7 h-7 rounded-full border-2.5 flex items-center justify-center transition-all duration-300 shrink-0 ${isCompleted
                          ? 'bg-green-500 border-green-600 scale-110 shadow-lg shadow-green-500/50'
                          : 'border-orange-300 bg-white'
                          }`}>
                          {isCompleted && (
                            <span className="text-white text-lg animate-scale-in">✓</span>
                          )}
                        </div>
                        <span className={`font-bold text-base transition-all duration-300 ${isCompleted ? 'text-green-600 opacity-70 line-through' : 'text-gray-800'}`}>
                          {habit.name}
                        </span>
                      </div>
                      <div className={`text-xs font-black flex items-center gap-1.5 z-10 px-2.5 py-1.5 rounded-lg transition-all duration-300 ${isCompleted
                        ? 'bg-orange-200 text-orange-700 shadow-md'
                        : 'bg-orange-100 text-orange-600'
                        }`}>
                        <span>{calculateStreak(habit.id)}</span>
                        <span>🔥</span>
                      </div>
                    </div>
                  );
                })
              )}

              {habits.length > 0 && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="w-full py-4 mt-4 rounded-2xl border-2 border-dashed border-green-300 flex items-center justify-center gap-2 font-bold text-sm text-green-700 transition-all active:scale-95 hover:bg-green-50"
                >
                  <Plus size={20} /> New Routine
                </button>
              )}
            </div>
          )}

          {/* Stats View */}
          {activeTab === 'stats' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h2 className="text-lg font-black px-1 mb-3 text-cyan-700">Performance</h2>
              {habits.map(habit => {
                const streak = calculateStreak(habit.id);
                let completedCount = 0;
                for (let i = 0; i < 30; i++) {
                  const d = new Date();
                  d.setDate(d.getDate() - i);
                  const dStr = d.toISOString().split('T')[0];
                  if (history[dStr]?.includes(habit.id)) completedCount++;
                }
                const rate = Math.round((completedCount / 30) * 100);

                return (
                  <div key={habit.id} className="p-5 rounded-2xl border-2 border-orange-200 bg-orange-50 shadow-md transition-all hover:shadow-lg transform hover:scale-105">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-base text-gray-800">{habit.name}</h3>
                      <span className="text-xs font-black bg-orange-500 text-white px-3 py-1.5 rounded-lg shadow-lg shadow-orange-500/40 flex items-center gap-1.5">
                        <span>{streak}</span>
                        <span>🔥</span>
                      </span>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs opacity-60 mb-2 font-bold">
                        <span>30 Day Avg</span>
                        <span className="text-cyan-700">{rate}%</span>
                      </div>
                      <div className="w-full rounded-full h-3 overflow-hidden bg-cyan-200">
                        <div className="bg-cyan-600 h-3 rounded-full transition-all duration-500 shadow-lg shadow-cyan-600/50" style={{ width: `${rate}%` }}></div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {habits.length === 0 && (
                <div className="text-center py-20 opacity-40">
                  <p className="text-sm">No stats available yet. Start creating habits! 🚀</p>
                </div>
              )}
            </div>
          )}

          {/* Manage View */}
          {activeTab === 'manage' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h2 className="text-lg font-black px-1 mb-3 text-green-700">Edit Routines</h2>

              {habits.map(habit => (
                <div key={habit.id} className="flex items-center justify-between p-4 rounded-2xl border-2 border-pink-200 bg-pink-50 shadow-md transition-all active:scale-95">
                  <span className="font-bold text-gray-800">{habit.name}</span>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-pink-600 bg-pink-200 p-3 rounded-xl active:scale-75 transition-all duration-200 shadow-lg shadow-pink-400/30 hover:bg-pink-300"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}

              {habits.length === 0 && (
                <div className="text-center py-20 opacity-40">
                  <p className="text-sm">No routines yet. Create one to get started! 🎯</p>
                </div>
              )}

              <div className="mt-8 p-5 rounded-2xl border-2 border-green-200 bg-green-50">
                <h3 className="text-xs font-black uppercase tracking-widest opacity-60 mb-2 text-green-700">Local Storage</h3>
                <p className="text-xs opacity-70 leading-relaxed text-gray-700">
                  Your routines are saved locally on this device. No account required. Zero tracking. 🔒
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Navigation */}
      <nav className="flex-none pb-safe pt-3 border-t border-orange-200 z-20 bg-white">
        <div className="max-w-md mx-auto flex justify-around items-center px-2">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex flex-col items-center justify-center h-16 w-20 rounded-2xl transition-all active:scale-75 ${activeTab === 'today'
              ? 'text-cyan-600 bg-cyan-100'
              : 'text-gray-500 hover:text-gray-700'}`}
          >
            <CheckCircle size={26} strokeWidth={activeTab === 'today' ? 2.5 : 2} />
            <span className="text-[10px] mt-1 font-bold">Today</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center justify-center h-16 w-20 rounded-2xl transition-all active:scale-75 ${activeTab === 'stats'
              ? 'text-orange-600 bg-orange-100'
              : 'text-gray-500 hover:text-gray-700'}`}
          >
            <BarChart2 size={26} strokeWidth={activeTab === 'stats' ? 2.5 : 2} />
            <span className="text-[10px] mt-1 font-bold">Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('manage')}
            className={`flex flex-col items-center justify-center h-16 w-20 rounded-2xl transition-all active:scale-75 ${activeTab === 'manage'
              ? 'text-green-600 bg-green-100'
              : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Calendar size={26} strokeWidth={activeTab === 'manage' ? 2.5 : 2} />
            <span className="text-[10px] mt-1 font-bold">Manage</span>
          </button>
        </div>
      </nav>

      {/* Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 animate-in fade-in duration-200">
          <div
            className="w-full max-w-sm p-6 rounded-t-3xl sm:rounded-3xl shadow-2xl transform transition-all animate-in slide-in-from-bottom duration-300 border-2 border-green-300 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-green-700">New Routine</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-full active:scale-75 transition-transform bg-green-100 hover:bg-green-200"
              >
                <X size={20} className="text-green-700" />
              </button>
            </div>

            <form onSubmit={addHabit}>
              <div className="mb-6">
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g., Drink Water, Meditate..."
                  className="w-full p-4 text-lg font-medium rounded-2xl border-2 border-green-300 bg-green-50 outline-none focus:ring-2 focus:ring-green-500 text-gray-800 placeholder-gray-500"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={!newHabitName.trim()}
                className="w-full bg-green-500 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-green-500/40 active:scale-95 transition-all disabled:opacity-50 disabled:shadow-none hover:bg-green-600"
              >
                + Start Routine
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom, 20px);
        }
        
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        @keyframes scale-in {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        .animate-confetti {
          animation: confetti linear forwards;
        }
        
        .animate-scale-in {
          animation: scale-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
    </div>
  );
}
