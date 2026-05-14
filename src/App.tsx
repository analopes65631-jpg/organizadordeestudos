import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Calendar, 
  LayoutDashboard, 
  MessageSquare, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Clock, 
  ChevronRight,
  Menu,
  X,
  Send,
  Loader2,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StudyMaterial, ScheduleItem, ChatMessage } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedule' | 'materials' | 'ai'>('dashboard');
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Load Data
  useEffect(() => {
    const savedMaterials = localStorage.getItem('eduflow_materials');
    const savedSchedule = localStorage.getItem('eduflow_schedule');
    if (savedMaterials) setMaterials(JSON.parse(savedMaterials));
    if (savedSchedule) setSchedule(JSON.parse(savedSchedule));
  }, []);

  // Sync Data
  useEffect(() => {
    localStorage.setItem('eduflow_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('eduflow_schedule', JSON.stringify(schedule));
  }, [schedule]);

  const addMaterial = (m: Omit<StudyMaterial, 'id' | 'createdAt'>) => {
    const newMaterial: StudyMaterial = {
      ...m,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    };
    setMaterials([newMaterial, ...materials]);
  };

  const removeMaterial = (id: string) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  const addScheduleItem = (item: Omit<ScheduleItem, 'id'>) => {
    const newItem: ScheduleItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9)
    };
    setSchedule([...schedule, newItem]);
  };

  const removeScheduleItem = (id: string) => {
    setSchedule(schedule.filter(s => s.id !== id));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F3F4F6]">
      {/* Mobile Menu Button */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-2xl shadow-sm border border-slate-200"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-8 flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-[18px] flex items-center justify-center shadow-indigo-200 shadow-lg">
              <BookOpen className="text-white" size={26} />
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">EduFlow</h1>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1">
            <SidebarLink 
              icon={<LayoutDashboard size={20} />} 
              label="Dashboard" 
              active={activeTab === 'dashboard'} 
              onClick={() => { setActiveTab('dashboard'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<Calendar size={20} />} 
              label="Cronograma" 
              active={activeTab === 'schedule'} 
              onClick={() => { setActiveTab('schedule'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<BookOpen size={20} />} 
              label="Materiais" 
              active={activeTab === 'materials'} 
              onClick={() => { setActiveTab('materials'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
            />
            <SidebarLink 
              icon={<Sparkles size={20} />} 
              label="Tutor IA" 
              active={activeTab === 'ai'} 
              onClick={() => { setActiveTab('ai'); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
            />
          </nav>

          <div className="p-6 border-t border-slate-100">
            <div className="bg-amber-100/50 rounded-2xl p-5 border border-amber-200/50">
              <p className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                Dica do Dia
              </p>
              <p className="text-sm text-amber-900 font-medium leading-relaxed italic">
                "O aprendizado é um processo, não um evento. Mantenha o foco!"
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative p-6 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="max-w-[1400px] mx-auto h-full"
          >
            {activeTab === 'dashboard' && (
              <DashboardView 
                materials={materials} 
                schedule={schedule} 
                onNavigate={setActiveTab} 
              />
            )}
            {activeTab === 'schedule' && (
              <ScheduleView 
                schedule={schedule} 
                onAdd={addScheduleItem} 
                onRemove={removeScheduleItem} 
              />
            )}
            {activeTab === 'materials' && (
              <MaterialsView 
                materials={materials} 
                onAdd={addMaterial} 
                onRemove={removeMaterial} 
              />
            )}
            {activeTab === 'ai' && (
              <AITutorView materials={materials} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function SidebarLink({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`
        sidebar-link
        ${active 
          ? 'bg-indigo-600 text-white shadow-indigo-100 shadow-md' 
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}
      `}
    >
      {icon}
      {label}
    </button>
  );
}

function DashboardView({ materials, schedule, onNavigate }: { materials: StudyMaterial[], schedule: ScheduleItem[], onNavigate: (tab: any) => void }) {
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const today = days[new Date().getDay()];
  const todayClasses = schedule.filter(s => s.day === today).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="grid grid-cols-12 gap-5 auto-rows-[minmax(140px,auto)]">
      
      {/* Profile Card */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 bento-card flex items-center gap-4">
        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">EL</div>
        <div>
          <h2 className="font-bold text-xl leading-tight">Olá, Estudante</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Sua Jornada EduFlow</p>
        </div>
      </div>

      {/* Main Search/Help Card */}
      <div className="col-span-12 md:col-span-8 lg:col-span-6 bg-indigo-600 rounded-[24px] p-6 shadow-xl flex flex-col justify-between text-white relative overflow-hidden group">
        <Sparkles className="absolute -right-8 -top-8 text-white/10 group-hover:rotate-12 transition-transform duration-700" size={180} />
        <div className="z-10">
          <span className="text-indigo-100 text-sm font-medium uppercase tracking-[0.2em]">O que vamos estudar agora?</span>
          <h3 className="text-2xl font-bold mt-2 font-display">Busque materiais ou use o Tutor IA</h3>
        </div>
        <div className="z-10 flex gap-3 mt-6">
          <button 
            onClick={() => onNavigate('ai')}
            className="px-6 py-2.5 bg-white text-indigo-600 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-50 transition-colors shadow-lg"
          >
            Abrir Tutor
          </button>
        </div>
      </div>

      {/* Focus Timer Card */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 bento-card flex flex-col items-center justify-between text-center overflow-hidden">
        <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Modo Foco</span>
        <div className="text-5xl font-display font-black text-indigo-600 my-4 tabular-nums">25:00</div>
        <button className="w-full py-3 bg-indigo-50 text-indigo-700 rounded-2xl font-bold hover:bg-indigo-100 transition-colors">Iniciar</button>
      </div>

      {/* Schedule Bento Card */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 row-span-2 bento-card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Calendar size={18} className="text-indigo-600" />
            Agenda
          </h3>
          <button onClick={() => onNavigate('schedule')} className="text-xs font-bold text-indigo-600 px-2 py-1 bg-indigo-50 rounded-lg">Hoje</button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto pr-2 custom-scrollbar">
          {todayClasses.length > 0 ? todayClasses.map((item, idx) => (
            <div key={item.id} className="relative pl-6 border-l-2 border-indigo-100 pb-1">
              <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-4 border-white ${idx === 0 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
              <p className={`text-[10px] font-black uppercase ${idx === 0 ? 'text-indigo-600' : 'text-slate-400'}`}>{item.startTime}</p>
              <h4 className="font-bold text-sm text-slate-800 leading-tight">{item.subject}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.activity}</p>
            </div>
          )) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <Clock className="text-slate-200 mb-2" size={32} />
              <p className="text-xs text-slate-400 font-medium">Nada para hoje</p>
            </div>
          )}
        </div>
      </div>

      {/* Materials Library Bento */}
      <div className="col-span-12 lg:col-span-6 row-span-2 bento-card flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <BookOpen size={20} className="text-indigo-600" />
            Materiais
          </h3>
          <button onClick={() => onNavigate('materials')} className="text-sm font-bold text-indigo-600 hover:translate-x-1 transition-transform">Ver todos →</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {materials.slice(0, 4).map(m => (
            <div key={m.id} className="group p-5 bg-slate-50 rounded-[20px] border border-transparent hover:border-indigo-200 hover:bg-white transition-all cursor-pointer shadow-sm hover:shadow-indigo-100 overflow-hidden">
               <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${m.type === 'link' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>
                    {m.type === 'link' ? <ExternalLink size={20} /> : <BookOpen size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-slate-800 truncate">{m.title}</h4>
                    <p className="text-[10px] text-slate-400 uppercase font-black mt-1">{m.subject}</p>
                  </div>
               </div>
            </div>
          ))}
          {materials.length === 0 && (
            <div className="col-span-2 h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-[20px]">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Sua biblioteca está vazia</p>
            </div>
          )}
        </div>
      </div>

      {/* Progress Chart Bento */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 bento-card flex flex-col items-center justify-center">
         <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Meta Diária</h3>
         <div className="relative flex items-center justify-center">
            <svg className="w-28 h-28 transform -rotate-90">
              <circle cx="56" cy="56" r="50" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-100" />
              <circle cx="56" cy="56" r="50" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray="314.15" strokeDashoffset={314.15 * (1 - 0.75)} className="text-indigo-600" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-800">75%</span>
            </div>
         </div>
         <p className="text-[10px] text-slate-500 mt-4 font-bold italic">"Quase lá!"</p>
      </div>

      {/* Quick Reminder Bento */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 bento-card bg-amber-200 border-none transform rotate-1 flex flex-col p-6 shadow-amber-200/50 shadow-lg">
        <h3 className="font-black text-amber-900 flex items-center gap-2 mb-2 italic">
          💡 Lembrete
        </h3>
        <p className="text-amber-900 leading-tight font-bold text-sm flex-1">
          Revisar o conteúdo de matemática antes da aula de amanhã. Não esqueça do tutor!
        </p>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-3 bg-black/5 rounded-full blur-sm" />
      </div>

      {/* Productivity Stats */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 bento-card bg-emerald-500 border-none text-white flex flex-col justify-center gap-1 shadow-emerald-200 shadow-lg">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Horas de Estudo</span>
        <div className="flex items-end gap-2">
          <span className="text-4xl font-black">12.5h</span>
          <span className="text-xs mb-1 font-bold">+20%</span>
        </div>
        <p className="text-[10px] font-medium text-emerald-100 mt-1">vs. semana passada</p>
      </div>

    </div>
  );
}

function ScheduleView({ schedule, onAdd, onRemove }: { schedule: ScheduleItem[], onAdd: (item: any) => void, onRemove: (id: string) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    day: 'Segunda',
    startTime: '08:00',
    endTime: '09:00',
    subject: '',
    activity: ''
  });

  const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-slate-900 leading-tight">Meu Cronograma</h2>
          <p className="text-slate-500 mt-2">Organize suas aulas e rotina semanal.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? 'Fechar Form' : 'Adicionar Aula'}
        </button>
      </header>

      {showForm && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bento-card bg-slate-100 border-slate-200"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Dia da Semana</label>
              <select 
                className="input-field"
                value={formData.day}
                onChange={e => setFormData({...formData, day: e.target.value as any})}
              >
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Horário</label>
              <div className="flex gap-2">
                <input type="time" className="input-field" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                <input type="time" className="input-field" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Matéria</label>
              <input 
                type="text" 
                placeholder="Ex: Física" 
                className="input-field" 
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
              />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Atividade</label>
            <input 
              type="text" 
              placeholder="Ex: Estudo de Termodinâmica" 
              className="input-field"
              value={formData.activity}
              onChange={e => setFormData({...formData, activity: e.target.value})}
            />
          </div>
          <button 
            onClick={() => {
              if (formData.subject) {
                onAdd(formData);
                setShowForm(false);
                setFormData({ day: 'Segunda', startTime: '08:00', endTime: '09:00', subject: '', activity: '' });
              }
            }}
            className="mt-6 w-full btn-primary"
          >
            Salvar no Cronograma
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {days.map(day => {
          const items = schedule.filter(s => s.day === day).sort((a,b) => a.startTime.localeCompare(b.startTime));
          return (
            <div key={day} className="space-y-4">
              <h3 className="text-center font-display font-bold text-slate-900 border-b-2 border-slate-200 pb-2">{day}</h3>
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.id} className="relative group bento-card p-4 hover:shadow-lg transition-all !rounded-2xl border-slate-100">
                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter mb-1">{item.startTime}</p>
                    <h4 className="text-sm font-bold text-slate-800 leading-tight truncate">{item.subject}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{item.activity}</p>
                    <button 
                      onClick={() => onRemove(item.id)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 bg-white rounded-lg text-slate-400 hover:text-red-500 shadow-sm border border-slate-100 transition-all"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MaterialsView({ materials, onAdd, onRemove }: { materials: StudyMaterial[], onAdd: (m: any) => void, onRemove: (id: string) => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ title: '', subject: '', type: 'link' as const, content: '' });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-slate-900 leading-tight">Biblioteca</h2>
          <p className="text-slate-500 mt-2">Gerencie seus links, notas e recursos.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="btn-primary"
        >
          {showAdd ? 'Cancelar' : 'Novo Material'}
        </button>
      </header>

      {showAdd && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bento-card border-slate-200 shadow-xl max-w-2xl mx-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input 
              type="text" placeholder="Título do material" className="input-field" 
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
            />
            <input 
              type="text" placeholder="Disciplina" className="input-field"
              value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})}
            />
          </div>
          <div className="flex gap-4 mb-4">
            <button 
              onClick={() => setFormData({...formData, type: 'link'})}
              className={`flex-1 py-3 rounded-2xl border text-sm font-bold transition-all ${formData.type === 'link' ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-200 text-slate-500 bg-slate-50'}`}
            >
              Link
            </button>
            <button 
              onClick={() => setFormData({...formData, type: 'note'})}
              className={`flex-1 py-3 rounded-2xl border text-sm font-bold transition-all ${formData.type === 'note' ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-200 text-slate-500 bg-slate-50'}`}
            >
              Nota/Texto
            </button>
          </div>
          <textarea 
            placeholder={formData.type === 'link' ? "Cole o URL aqui..." : "Escreva sua nota aqui..."} 
            className="input-field h-32 resize-none"
            value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})}
          />
          <button 
            onClick={() => {
              if (formData.title && formData.content) {
                onAdd(formData);
                setShowAdd(false);
                setFormData({ title: '', subject: '', type: 'link', content: '' });
              }
            }}
            className="mt-6 w-full btn-primary"
          >
            Adicionar Material
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {materials.map(m => (
          <div key={m.id} className="bento-card flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-lg border border-slate-200 tracking-[0.1em]">{m.subject}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">{m.type}</span>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3 leading-tight font-display">{m.title}</h4>
              <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed font-medium">{m.content}</p>
            </div>
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
              {m.type === 'link' ? (
                <a href={m.content} target="_blank" rel="noreferrer" className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 text-sm font-bold">
                  Abrir Material <ExternalLink size={16} />
                </a>
              ) : (
                <div className="flex items-center gap-2 text-slate-400">
                  <MessageSquare size={16} />
                  <span className="text-[11px] font-bold uppercase tracking-wider">Anotação</span>
                </div>
              )}
              <button 
                onClick={() => onRemove(m.id)}
                className="text-slate-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        {materials.length === 0 && !showAdd && (
          <div className="col-span-full py-24 text-center flex flex-col items-center gap-6 border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50">
            <BookOpen size={64} className="text-slate-200" />
            <div>
              <p className="text-slate-500 font-bold text-lg">Biblioteca Desabitada</p>
              <p className="text-slate-400 text-sm mt-1">Seus recursos de estudo aparecerão aqui.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AITutorView({ materials }: { materials: StudyMaterial[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user' as const, content: input };
    setMessages([...messages, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/study-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input, context: materials })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Desculpe, tive um erro ao processar sua pergunta. Tente novamente!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bento-card !p-0 overflow-hidden shadow-2xl border-slate-200">
      <header className="p-8 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-slate-800">Tutor Especialista</h2>
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest mt-0.5">Análise Inteligente & Orientação</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-white custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
            <div className="p-5 bg-indigo-50 rounded-[24px] text-indigo-600 shadow-sm border border-indigo-100">
              <MessageSquare size={40} />
            </div>
            <div>
              <h4 className="font-bold text-2xl text-slate-800 font-display">Como posso te guiar hoje?</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium mt-2">
                Posso analisar seus materiais salvos para responder dúvidas específicas ou ajudar com novos conceitos.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 w-full">
              <button onClick={() => setInput("Resuma meus materiais mais recentes")} className="text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 hover:bg-slate-100 hover:border-indigo-200 transition-all">"Resuma meus materiais mais recentes"</button>
              <button onClick={() => setInput("Explique um assunto complexo para mim")} className="text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 hover:bg-slate-100 hover:border-indigo-200 transition-all">"Explique um assunto complexo para mim"</button>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] rounded-[24px] px-6 py-4 text-sm leading-relaxed font-medium shadow-sm
              ${m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-tl-none'}
            `}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 border border-slate-100 rounded-[24px] rounded-tl-none px-6 py-4 flex items-center gap-3">
              <Loader2 className="animate-spin text-indigo-600" size={18} />
              <span className="text-[11px] font-black uppercase text-slate-400 tracking-widest">O Tutor está analisando...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 border-t border-slate-100 bg-slate-50/30">
        <div className="flex gap-4">
          <input 
            type="text" 
            placeholder="Pergunte qualquer coisa sobre seus estudos..." 
            className="flex-1 input-field"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="bg-indigo-600 text-white p-4 rounded-2xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-indigo-100 shadow-xl active:scale-95"
          >
            <Send size={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
