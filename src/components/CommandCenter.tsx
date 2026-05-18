import React, { useState } from 'react';
import { 
    calculateCurrentBalance, 
    saveProject, 
    getCurrentRank, 
    getXpProgress,
    RANKS
} from '../logic/storage';
import type { Project, Task, Product } from '../logic/storage';
import { Language, translations } from '../logic/translations';

interface CommandCenterProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onSwitchProject: () => void;
  onRetryAnalysis: (project: Project) => void;
  onCouncilMeeting: (project: Project, message: string) => void;
  isAnalyzing: boolean;
  lang: Language;
}

const CommandCenter: React.FC<CommandCenterProps> = ({ 
    project, onUpdate, onSwitchProject, onRetryAnalysis, onCouncilMeeting, isAnalyzing, lang 
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'diary'>('dashboard');
  const t = translations[lang];

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskCost, setNewTaskCost] = useState(0);
  
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState(0);

  const [meetingMessage, setMeetingMessage] = useState('');
  const [meetingContext, setMeetingContext] = useState(t.topic_overall);

  const balance = calculateCurrentBalance(project);
  const currentRankName = getCurrentRank(project.xp || 0);
  const currentRank = RANKS.find(r => r.name === currentRankName) || RANKS[0];
  const xpProgress = getXpProgress(project.xp || 0);

  const toggleTask = (taskId: string) => {
    const task = project.tasks?.find(t => t.id === taskId);
    if (!task) return;

    const isCompleting = !task.completed;
    const updatedTasks = (project.tasks || []).map(t => 
      t.id === taskId ? { ...t, completed: isCompleting } : t
    );
    
    // Add/Subtract XP
    const xpChange = task.xpValue || 100;
    const newXp = (project.xp || 0) + (isCompleting ? xpChange : -xpChange);
    
    const updatedProject = { 
        ...project, 
        tasks: updatedTasks, 
        xp: Math.max(0, newXp),
        rank: getCurrentRank(Math.max(0, newXp))
    };
    
    onUpdate(updatedProject);
    saveProject(updatedProject);

    if (isCompleting) {
        const confirmMsg = t.task_complete_confirm.replace('{0}', task.text);
        const report = window.confirm(confirmMsg);
        if (report) {
            setMeetingContext(t.topic_tasks);
            setMeetingMessage(t.task_report_prefix.replace('{0}', task.text));
            setActiveTab('dashboard');
            setTimeout(() => {
                document.querySelector('.meeting-form')?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    }
  };

  const addTask = () => {
    if (!newTaskText) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText,
      cost: newTaskCost,
      completed: false,
      xpValue: 100,
      difficulty: 'easy'
    };
    const updatedProject = { ...project, tasks: [...(project.tasks || []), newTask] };
    onUpdate(updatedProject);
    saveProject(updatedProject);
    setNewTaskText('');
    setNewTaskCost(0);
  };

  const addSale = (productId: string) => {
    const updatedProducts = (project.products || []).map(p => 
      p.id === productId ? { ...p, salesCount: p.salesCount + 1 } : p
    );
    const updatedProject = { ...project, products: updatedProducts };
    onUpdate(updatedProject);
    saveProject(updatedProject);
  };

  const addProduct = () => {
    if (!newProductName) return;
    const newProd: Product = {
      id: Date.now().toString(),
      name: newProductName,
      price: newProductPrice,
      salesCount: 0
    };
    const updatedProject = { ...project, products: [...(project.products || []), newProd] };
    onUpdate(updatedProject);
    saveProject(updatedProject);
    setNewProductName('');
    setNewProductPrice(0);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  const getDifficultyColor = (diff: string) => {
    switch(diff) {
        case 'easy': return 'var(--success)';
        case 'medium': return 'var(--warning)';
        case 'hard': return 'var(--danger)';
        default: return 'var(--primary)';
    }
  };

  const getDifficultyLabel = (diff: string) => {
    switch(diff) {
        case 'easy': return t.task_easy;
        case 'medium': return t.task_medium;
        case 'hard': return t.task_hard;
        default: return '';
    }
  };

  const getDiaryTypeLabel = (type: string) => {
    switch(type) {
        case 'task_report': return t.diary_type_report;
        case 'brainstorm': return t.diary_type_brainstorm;
        case 'decision': return t.diary_type_decision;
        default: return t.diary_type_milestone;
    }
  };

  return (
    <div className="dashboard">
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        <button 
            onClick={() => setActiveTab('dashboard')}
            style={{ 
                padding: '0.75rem 1.5rem', 
                background: activeTab === 'dashboard' ? 'var(--primary)' : 'none',
                color: activeTab === 'dashboard' ? 'white' : 'var(--text-main)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
            }}
        >
            {t.dashboard_tab}
        </button>
        <button 
            onClick={() => setActiveTab('diary')}
            style={{ 
                padding: '0.75rem 1.5rem', 
                background: activeTab === 'diary' ? 'var(--success)' : 'none',
                color: activeTab === 'diary' ? 'white' : 'var(--text-main)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s'
            }}
        >
            {t.diary_tab}
        </button>
      </div>

      {activeTab === 'dashboard' ? (
        <>
          <div className="card" style={{ marginBottom: '1rem', padding: '1rem 2rem', background: '#1e293b', borderLeft: '5px solid #fbbf24', color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <div>
                    <span style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t.rank_label}</span>
                    <h3 style={{ fontSize: '1.6rem', color: '#fbbf24', margin: '0.2rem 0' }}>{currentRank.title}</h3>
                    <p style={{ fontSize: '0.8rem', opacity: 0.8, fontStyle: 'italic', maxWidth: '600px' }}>
                        "{currentRank.description}"
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase' }}>{t.xp_label}</span>
                    <p style={{ fontWeight: 'bold', fontSize: '1.8rem', color: '#fbbf24' }}>{project.xp || 0}</p>
                </div>
            </div>
            <div className="runway-bar-container" style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px' }}>
                <div className="runway-bar" style={{ width: `${xpProgress}%`, background: 'linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)', boxShadow: '0 0 10px rgba(251,191,36,0.3)' }}></div>
            </div>
          </div>

          <div className="balance-header card" style={{ background: 'var(--primary)', color: 'white', textAlign: 'center', padding: '2rem', boxShadow: '0 10px 25px -5px rgba(37,99,235,0.3)' }}>
            <p style={{ opacity: 0.9, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em' }}>{t.treasury_label}</p>
            <h2 style={{ fontSize: '3.5rem', margin: '0.5rem 0', fontWeight: '800' }}>{formatCurrency(balance)}</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1rem' }}>
                <div>
                    <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>{t.initial_capital}</p>
                    <p style={{ fontWeight: 'bold' }}>{formatCurrency(project.initialCapital || 0)}</p>
                </div>
                <div>
                    <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>{t.runway_label}</p>
                    <p style={{ fontWeight: 'bold' }}>{(project.results?.runwayMonths || 0).toFixed(1)} {t.months}</p>
                </div>
            </div>
          </div>

          <div className="main-content" style={{ marginTop: '2rem', gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="card">
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {t.roadmap_title}
                    <span style={{ fontSize: '0.7rem', background: '#f1f5f9', padding: '0.3rem 0.6rem', borderRadius: '20px', color: 'var(--primary)', fontWeight: 'bold' }}>
                        {(project.tasks || []).filter(t => t.completed).length}/{(project.tasks || []).length}
                    </span>
                </h3>
                <div className="insight-list" style={{ maxHeight: '500px', overflowY: 'auto', marginBottom: '1rem' }}>
                    {['easy', 'medium', 'hard'].map(diff => (
                        <div key={diff}>
                            <p style={{ fontSize: '0.7rem', fontWeight: 'bold', color: getDifficultyColor(diff), textTransform: 'uppercase', marginTop: '1rem', marginBottom: '0.5rem' }}>
                                {getDifficultyLabel(diff)}
                            </p>
                            {(project.tasks || [])
                              .filter(t => t.difficulty === diff)
                              .map(task => (
                                <div key={task.id} className={`insight-item ${task.completed ? 'success' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', opacity: task.completed ? 0.6 : 1, padding: '0.75rem' }} onClick={() => toggleTask(task.id)}>
                                    <input type="checkbox" checked={task.completed} readOnly />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ textDecoration: task.completed ? 'line-through' : 'none', fontSize: '0.9rem' }}>{task.text}</p>
                                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.2rem' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>💰 {formatCurrency(task.cost || 0)}</span>
                                            <span style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 'bold' }}>⭐ +{task.xpValue} XP</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="form-section" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <input type="text" placeholder={t.add_task} value={newTaskText} onChange={e => setNewTaskText(e.target.value)} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="number" placeholder={t.cost_label} value={newTaskCost || ''} onChange={e => setNewTaskCost(parseInt(e.target.value) || 0)} />
                        <button className="btn-primary" onClick={addTask}>+</button>
                    </div>
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: '1.5rem' }}>{t.revenue_title}</h3>
                <div className="insight-list" style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '1rem' }}>
                    {(project.products || []).map(product => (
                        <div key={product.id} className="insight-item warning" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ fontWeight: 'bold' }}>{product.name}</p>
                                <p style={{ fontSize: '0.7rem' }}>{formatCurrency(product.price)} x {product.salesCount}</p>
                            </div>
                            <button className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }} onClick={() => addSale(product.id)}>{t.add_sale}</button>
                        </div>
                    ))}
                </div>
                <div className="form-section" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <input type="text" placeholder={t.product_name} value={newProductName} onChange={e => setNewProductName(e.target.value)} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="number" placeholder={t.product_price} value={newProductPrice || ''} onChange={e => setNewProductPrice(parseInt(e.target.value) || 0)} />
                        <button className="btn-primary" onClick={addProduct}>{t.create_btn}</button>
                    </div>
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: '1.5rem' }}>{t.advisor_title}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="insight-item" style={{ borderLeftColor: 'var(--primary)', background: '#eff6ff' }}>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>{t.advisor_verdict}</p>
                        <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{project.aiAnalysis?.explanation}</p>
                    </div>
                    <div className="insight-item" style={{ borderLeftColor: 'var(--success)', background: '#f0fdf4' }}>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>{t.advisor_strategy}</p>
                        <ul style={{ paddingLeft: '1rem', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                            {project.aiAnalysis?.recommendations?.map((r, i) => <li key={i}>{r}</li>)}
                        </ul>
                    </div>
                </div>
                
                <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'center', background: '#f8fafc' }}>
                    <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>{t.marcus_quote}</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: '1.5' }}>
                        {t.marcus_content}
                    </p>
                </div>

                <button 
                    className="btn-primary" 
                    onClick={() => onRetryAnalysis(project)} 
                    disabled={isAnalyzing}
                    style={{ width: '100%', marginTop: '1.5rem', background: 'var(--warning)', color: '#000' }}
                >
                    {isAnalyzing ? t.summoning : t.resummon_advisor}
                </button>

                <button className="btn-secondary" onClick={onSwitchProject} style={{ width: '100%', marginTop: '1rem', padding: '1rem' }}>{t.manage_territory}</button>
            </div>
          </div>

          <div className="main-content" style={{ marginTop: '2rem', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {t.council_title}
                    <span className="badge warning" style={{ fontSize: '0.6rem' }}>{t.live_badge}</span>
                </h3>
                
                <div className="meeting-form" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>{t.discussion_topic}</label>
                            <select 
                                value={meetingContext} 
                                onChange={(e) => setMeetingContext(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                            >
                                <option>{t.topic_overall}</option>
                                <option>{t.topic_verdict}</option>
                                <option>{t.topic_strategy}</option>
                                <option>{t.topic_tasks}</option>
                                <option>{t.topic_challenges}</option>
                                <option>{t.topic_finance}</option>
                            </select>
                        </div>
                    </div>
                    
                    <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>{t.founder_opinion}</label>
                        <textarea 
                            value={meetingMessage}
                            onChange={(e) => setMeetingMessage(e.target.value)}
                            placeholder={t.opinion_placeholder}
                            style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', minHeight: '120px', fontSize: '0.95rem' }}
                        />
                    </div>
                    
                    <button 
                        className="btn-primary" 
                        disabled={!meetingMessage.trim() || isAnalyzing}
                        onClick={() => {
                            onCouncilMeeting(project, `[${meetingContext}] ${meetingMessage}`);
                            setMeetingMessage('');
                        }}
                        style={{ padding: '1rem', fontSize: '1rem' }}
                    >
                        {isAnalyzing ? t.advisor_pondering : t.send_will}
                    </button>
                </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid var(--success)' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>{t.chronicles_title}</h3>
                <div className="insight-list" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                    {(!project.history || project.history.length === 0) ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2rem' }}>
                            {t.no_chronicles}
                        </p>
                    ) : (
                        project.history.map((chat, i) => (
                            <div key={i} style={{ 
                                marginBottom: '1rem', 
                                padding: '0.75rem', 
                                borderRadius: '8px', 
                                background: chat.role === 'user' ? '#f8fafc' : '#eff6ff',
                                borderLeft: chat.role === 'user' ? '3px solid #cbd5e1' : '3px solid var(--primary)'
                            }}>
                                <p style={{ fontSize: '0.7rem', fontWeight: 'bold', color: chat.role === 'user' ? '#64748b' : 'var(--primary)', marginBottom: '0.3rem' }}>
                                    {chat.role === 'user' ? t.role_user : t.role_assistant}
                                </p>
                                <p style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>{chat.content}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card">
            <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {t.diary_title}
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>— {t.diary_subtitle}</span>
            </h2>

            <div className="diary-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {(!project.diary || project.diary.length === 0) ? (
                    <div style={{ textAlign: 'center', padding: '5rem' }}>
                        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>{t.no_diary}</p>
                        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>{t.diary_hint}</p>
                    </div>
                ) : (
                    [...project.diary].reverse().map((entry) => (
                        <div key={entry.id} className="card" style={{ borderLeft: `5px solid ${
                            entry.type === 'task_report' ? 'var(--success)' : 
                            entry.type === 'brainstorm' ? 'var(--primary)' : 
                            entry.type === 'decision' ? 'var(--warning)' : 'var(--danger)'
                        }`, padding: '1.5rem', background: '#f8fafc' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                <div>
                                    <span style={{ 
                                        fontSize: '0.65rem', 
                                        fontWeight: 'bold', 
                                        textTransform: 'uppercase', 
                                        padding: '0.2rem 0.5rem', 
                                        borderRadius: '4px',
                                        background: entry.type === 'task_report' ? '#dcfce7' : '#dbeafe',
                                        color: entry.type === 'task_report' ? '#166534' : '#1e40af',
                                        marginBottom: '0.5rem',
                                        display: 'inline-block'
                                    }}>
                                        {getDiaryTypeLabel(entry.type)}
                                    </span>
                                    <h3 style={{ margin: 0, color: 'var(--text-main)' }}>{entry.title}</h3>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📅 {entry.date}</span>
                            </div>
                            <div style={{ 
                                fontSize: '0.95rem', 
                                lineHeight: '1.7', 
                                whiteSpace: 'pre-wrap', 
                                color: '#334155',
                                background: 'white',
                                padding: '1rem',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0'
                            }}>
                                {entry.content}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default CommandCenter;
