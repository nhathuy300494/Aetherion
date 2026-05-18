import React, { useState, useEffect } from 'react';
import { calculateStartupMetrics } from './logic/calculations';
import type { StartupData } from './logic/calculations';
import { 
    getProjects, 
    saveProject, 
    deleteProject, 
    setActiveProjectId, 
    getActiveProjectId, 
    clearActiveProject,
    getCurrentRank
} from './logic/storage';
import type { Project } from './logic/storage';
import { analyzeWithAI, chatWithAdvisor } from './services/llmService';
import SurveyWizard from './components/SurveyWizard';
import CommandCenter from './components/CommandCenter';
import { translations, Language } from './logic/translations';
import './styles/App.css';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'survey' | 'command'>('home');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lang, setLang] = useState<Language>('vi');

  const t = translations[lang];

  useEffect(() => {
    const savedProjects = getProjects();
    setProjects(savedProjects);
    
    const activeId = getActiveProjectId();
    if (activeId) {
      const active = savedProjects.find(p => p.id === activeId);
      if (active) {
        setCurrentProject(active);
        setView('command');
      }
    }
  }, []);

  const handleSurveyComplete = async (answers: Record<string, any>) => {
    setIsAnalyzing(true);
    setView('command');
    
    const startupData: StartupData = {
      initialCapital: answers.initialCapital || 0,
      initialCosts: {
        equipment: (answers.mvpGoal || 0) * 0.4,
        legal: 2000000,
        branding: 3000000,
        other: 0,
      },
      recurringCosts: {
        salary: answers.monthlySalary || 0,
        marketing: answers.monthlyMarketing || 0,
        rent: 2000000,
        software: 500000,
        other: 1000000,
      },
      monthlyRevenue: answers.expectedRevenue || 0,
    };

    const results = calculateStartupMetrics(startupData);
    
    const tempProject: Project = {
        id: Date.now().toString(),
        name: answers.vision_idea.substring(0, 20) + '...',
        date: new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN'),
        answers,
        results,
        initialCapital: startupData.initialCapital,
        xp: 0,
        rank: 'Nerva',
        tasks: [],
        products: []
    };

    try {
        const aiResponse = await analyzeWithAI(tempProject, lang);
        const finalProject: Project = {
            ...tempProject,
            aiAnalysis: {
                verdict: aiResponse.verdict,
                explanation: aiResponse.explanation,
                recommendations: aiResponse.recommendations
            },
            tasks: aiResponse.tasks.map((t: any, i: number) => ({
                ...t,
                id: t.id || `ai-task-${Date.now()}-${i}`,
                completed: false
            }))
        };

        setCurrentProject(finalProject);
        saveProject(finalProject);
        setActiveProjectId(finalProject.id);
        setProjects(getProjects());
    } catch (err) {
        console.error("Tham mưu thất bại:", err);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleRetryAnalysis = async (project: Project) => {
    setIsAnalyzing(true);
    try {
        const aiResponse = await analyzeWithAI(project, lang);
        const updatedProject: Project = {
            ...project,
            aiAnalysis: {
                verdict: aiResponse.verdict,
                explanation: aiResponse.explanation,
                recommendations: aiResponse.recommendations
            },
            tasks: aiResponse.tasks.map((t: any, i: number) => ({
                ...t,
                id: t.id || `ai-task-${Date.now()}-${i}`,
                completed: false
            })),
            rank: getCurrentRank(project.xp || 0)
        };

        setCurrentProject(updatedProject);
        saveProject(updatedProject);
        setProjects(getProjects());
    } catch (err) {
        console.error("Tham mưu thất bại khi thử lại:", err);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleCouncilMeeting = async (project: Project, message: string) => {
    setIsAnalyzing(true);
    try {
        const { response, updatedProject } = await chatWithAdvisor(project, message, lang);
        
        const finalProject: Project = {
            ...project,
            ...updatedProject,
            history: [
                ...(project.history || []),
                { role: 'user', content: message, timestamp: Date.now() },
                { role: 'assistant', content: response, timestamp: Date.now() }
            ]
        };

        setCurrentProject(finalProject);
        saveProject(finalProject);
        setProjects(getProjects());
    } catch (err) {
        console.error("Họp hội đồng thất bại:", err);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleSwitchProject = () => {
    clearActiveProject();
    setCurrentProject(null);
    setView('home');
  };

  const handleSelectProject = (id: string) => {
    const project = projects.find(p => p.id === id);
    if (project) {
        setCurrentProject(project);
        setActiveProjectId(id);
        setView('command');
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(lang === 'en' ? 'Delete this project?' : 'Xác nhận xóa dự án này?')) {
        deleteProject(id);
        setProjects(getProjects());
    }
  };

  return (
    <div className="app-container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div onClick={handleSwitchProject} style={{ cursor: 'pointer' }}>
            <h1 style={{ fontSize: '1.8rem' }}>{t.app_title}</h1>
            <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>{t.app_subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="lang-switcher" style={{ display: 'flex', background: '#f1f5f9', padding: '0.2rem', borderRadius: '8px' }}>
                <button 
                    onClick={() => setLang('vi')}
                    style={{ padding: '0.3rem 0.6rem', border: 'none', background: lang === 'vi' ? 'white' : 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 'bold', boxShadow: lang === 'vi' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
                >
                    VI
                </button>
                <button 
                    onClick={() => setLang('en')}
                    style={{ padding: '0.3rem 0.6rem', border: 'none', background: lang === 'en' ? 'white' : 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 'bold', boxShadow: lang === 'en' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
                >
                    EN
                </button>
            </div>
            {view === 'command' && (
                <button className="btn-secondary" onClick={handleSwitchProject} style={{ fontSize: '0.8rem' }}>{t.switch_project}</button>
            )}
        </div>
      </header>

      <main>
        {view === 'home' && (
          <div className="dashboard">
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white', border: '1px solid #fbbf24' }}>
              <h2 style={{ fontSize: '2.5rem', color: '#fbbf24' }}>{t.home_title}</h2>
              <p style={{ margin: '1.5rem 0 2.5rem', fontSize: '1.1rem', opacity: 0.9 }}>
                {t.home_desc}
              </p>
              <button 
                className="btn-primary" 
                style={{ background: '#fbbf24', color: '#0f172a', padding: '1rem 2.5rem', fontSize: '1.2rem', margin: '0 auto', boxShadow: '0 0 20px rgba(251,191,36,0.4)' }}
                onClick={() => setView('survey')}
              >
                {t.start_journey}
              </button>
            </div>

            {projects.length > 0 && (
                <div style={{ marginTop: '3rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', opacity: 0.8 }}>{lang === 'en' ? 'Existing Territories' : 'Lãnh thổ đã khai phá'}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {projects.map(p => (
                            <div key={p.id} className="card project-card" onClick={() => handleSelectProject(p.id)} style={{ cursor: 'pointer', position: 'relative' }}>
                                <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>{p.name}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.date}</p>
                                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span className="badge">{p.rank}</span>
                                    <button onClick={(e) => handleDelete(p.id, e)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.8rem' }}>{lang === 'en' ? 'Abandon' : 'Bỏ hoang'}</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>
        )}

        {view === 'survey' && (
          <SurveyWizard 
            onComplete={handleSurveyComplete} 
            onCancel={() => setView('home')} 
            lang={lang}
          />
        )}

        {view === 'command' && currentProject && (
          <>
            {isAnalyzing && (
                <div className="card" style={{ textAlign: 'center', padding: '4rem', marginBottom: '2rem' }}>
                    <div className="runway-bar-container" style={{ width: '200px', margin: '0 auto 1.5rem' }}>
                        <div className="runway-bar" style={{ width: '100%', animation: 'pulse 1.5s infinite', background: '#fbbf24' }}></div>
                    </div>
                    <h3>{t.connecting_advisor}</h3>
                    <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>{t.advisor_thinking}</p>
                </div>
            )}
            <CommandCenter 
                project={currentProject} 
                onUpdate={setCurrentProject}
                onSwitchProject={handleSwitchProject}
                onRetryAnalysis={handleRetryAnalysis}
                onCouncilMeeting={handleCouncilMeeting}
                isAnalyzing={isAnalyzing}
                lang={lang}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default App;
