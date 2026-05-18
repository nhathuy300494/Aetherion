export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Task {
  id: string;
  text: string;
  cost: number;
  completed: boolean;
  xpValue: number;
  difficulty: Difficulty;
  category?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  salesCount: number;
}

export interface Project {
  id: string;
  name: string;
  date: string;
  answers: Record<string, any>;
  results: {
    totalInitialCost: number;
    monthlyBurnRate: number;
    runwayMonths: number;
    breakEvenMonths: number;
  };
  aiAnalysis?: {
    verdict: 'viable' | 'challenging' | 'unviable';
    explanation: string;
    recommendations: string[];
  };
  tasks: Task[];
  products: Product[];
  initialCapital: number;
  xp: number;
  rank: string;
  history?: {
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
  }[];
  diary?: {
    id: string;
    type: 'task_report' | 'brainstorm' | 'decision' | 'milestone';
    title: string;
    content: string;
    date: string;
    timestamp: number;
  }[];
}

export const RANKS = [
  { 
    name: 'Nerva', 
    title: 'Nerva (Khởi đầu)',
    minXp: 0, 
    description: 'Vị hoàng đế mở đầu cho thời đại "Ngũ hiền đế", biểu tượng của sự chuyển giao và hy vọng mới.' 
  },
  { 
    name: 'Vespasian', 
    title: 'Vespasian (Kiên cố)',
    minXp: 500, 
    description: 'Người tái thiết đế chế sau nội chiến, người xây dựng Đấu trường La Mã hùng vĩ.' 
  },
  { 
    name: 'Hadrian', 
    title: 'Hadrian (Xây dựng)',
    minXp: 1500, 
    description: 'Bậc thầy về củng cố biên giới và kiến trúc, người biến những ý tưởng thành những công trình vĩnh cửu.' 
  },
  { 
    name: 'Trajan', 
    title: 'Trajan (Chinh phục)',
    minXp: 3500, 
    description: 'Vị hoàng đế đưa lãnh thổ La Mã tới cực thịnh, biểu tượng của sự bành trướng và thành công rực rỡ.' 
  },
  { 
    name: 'Marcus Aurelius', 
    title: 'Marcus Aurelius (Thông thái)',
    minXp: 7000, 
    description: 'Vị hoàng đế triết gia, người cai trị bằng bản lĩnh và sự thông tuệ ngay trong những thời khắc gian khó nhất.' 
  },
  { 
    name: 'Augustus Caesar', 
    title: 'Augustus Caesar (Huyền thoại)',
    minXp: 15000, 
    description: 'Vị hoàng đế đầu tiên và vĩ đại nhất, người thiết lập kỷ nguyên hòa bình Pax Romana kéo dài hàng thế kỷ.' 
  },
];

const STORAGE_KEY = 'startup_calc_projects';
const ACTIVE_PROJECT_KEY = 'startup_calc_active_id';

export const saveProject = (project: Project): void => {
  const projects = getProjects();
  const index = projects.findIndex(p => p.id === project.id);
  if (index > -1) {
    projects[index] = project;
  } else {
    projects.push(project);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const getProjects = (): Project[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const deleteProject = (id: string): void => {
  const projects = getProjects().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  if (getActiveProjectId() === id) {
    clearActiveProject();
  }
};

export const setActiveProjectId = (id: string): void => {
  localStorage.setItem(ACTIVE_PROJECT_KEY, id);
};

export const getActiveProjectId = (): string | null => {
  return localStorage.getItem(ACTIVE_PROJECT_KEY);
};

export const clearActiveProject = (): void => {
  localStorage.removeItem(ACTIVE_PROJECT_KEY);
};

export const calculateCurrentBalance = (project: Project): number => {
  const taskCosts = (project.tasks || [])
    .filter(t => t.completed)
    .reduce((sum, t) => sum + t.cost, 0);
  
  const salesRevenue = (project.products || [])
    .reduce((sum, p) => sum + (p.price * p.salesCount), 0);
    
  return project.initialCapital - taskCosts + salesRevenue;
};

export const getCurrentRank = (xp: number): string => {
  const rank = [...RANKS].reverse().find(r => xp >= r.minXp);
  return rank ? rank.name : RANKS[0].name;
};

export const getXpProgress = (xp: number) => {
  const currentRankIndex = [...RANKS].reverse().findIndex(r => xp >= r.minXp);
  const actualIndex = RANKS.length - 1 - currentRankIndex;
  
  if (actualIndex >= RANKS.length - 1) return 100;
  
  const currentRank = RANKS[actualIndex];
  const nextRank = RANKS[actualIndex + 1];
  
  const range = nextRank.minXp - currentRank.minXp;
  const progress = xp - currentRank.minXp;
  
  return (progress / range) * 100;
};
