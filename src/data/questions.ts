export type QuestionCategory = 'vision' | 'finance' | 'market' | 'product' | 'operation' | 'industry';

export interface Question {
  id: string;
  text: { vi: string, en: string };
  category: QuestionCategory;
  type: 'number' | 'choice' | 'text' | 'select';
  options?: { label: { vi: string, en: string }, value: string }[];
  allowOther?: boolean;
  phase: number;
}

export const SURVEY_QUESTIONS: Question[] = [
  { 
    id: 'vision_idea', 
    text: { vi: 'Ý tưởng cốt lõi của bạn là gì?', en: 'What is your core idea?' }, 
    category: 'vision', 
    type: 'text', 
    phase: 1 
  },
  { 
    id: 'industry_type', 
    text: { vi: 'Lĩnh vực khởi nghiệp?', en: 'Which industry?' }, 
    category: 'industry', 
    type: 'select', 
    options: [
      { label: { vi: 'Công nghệ/SaaS', en: 'SaaS/Tech' }, value: 'saas' },
      { label: { vi: 'F&B/Ẩm thực', en: 'F&B/Food' }, value: 'fb' },
      { label: { vi: 'Thương mại điện tử', en: 'E-commerce' }, value: 'ecommerce' },
      { label: { vi: 'Làm đẹp/Thời trang', en: 'Fashion/Beauty' }, value: 'fashion' },
      { label: { vi: 'Giáo dục/EdTech', en: 'EdTech/Edu' }, value: 'edu' },
      { label: { vi: 'Y tế/HealthTech', en: 'HealthTech/Med' }, value: 'health' },
    ],
    allowOther: true,
    phase: 1 
  },
  { 
    id: 'target_channel', 
    text: { vi: 'Bạn tập trung vào đối tượng khách hàng nào?', en: 'Who is your target audience?' }, 
    category: 'market', 
    type: 'select', 
    options: [
      { label: { vi: 'Cá nhân (B2C)', en: 'Individuals (B2C)' }, value: 'b2c' },
      { label: { vi: 'Doanh nghiệp (B2B)', en: 'Businesses (B2B)' }, value: 'b2b' },
      { label: { vi: 'Chính phủ (B2G)', en: 'Government (B2G)' }, value: 'b2g' },
    ],
    phase: 1 
  },
  { 
    id: 'vision_founder', 
    text: { vi: 'Nền tảng chính bạn sẽ dùng để tiếp cận khách hàng?', en: 'Primary platform to reach customers?' }, 
    category: 'market', 
    type: 'text', 
    phase: 1 
  },
  { 
    id: 'tech_stack', 
    text: { vi: 'Bạn sẽ dùng công nghệ gì để xây dựng sản phẩm?', en: 'What technology stack will you use?' }, 
    category: 'product', 
    type: 'text', 
    phase: 1 
  },
  { 
    id: 'main_obstacle', 
    text: { vi: 'Rào cản lớn nhất bạn đang lo lắng?', en: 'What is your biggest concern?' }, 
    category: 'operation', 
    type: 'text', 
    phase: 1 
  },
  { id: 'initialCapital', text: { vi: 'Tổng số vốn bạn sẵn sàng đầu tư (VND)?', en: 'Total capital investment (VND)?' }, category: 'finance', type: 'number', phase: 2 },
  { id: 'mvpGoal', text: { vi: 'Để có khách hàng đầu tiên, bạn cần bao nhiêu vốn đầu tư ban đầu (VND)?', en: 'Initial investment for MVP (VND)?' }, category: 'finance', type: 'number', phase: 2 },
  { id: 'monthlySalary', text: { vi: 'Quỹ lương tối thiểu hàng tháng để bộ máy vận hành (VND)?', en: 'Minimum monthly payroll (VND)?' }, category: 'finance', type: 'number', phase: 2 },
  { id: 'monthlyMarketing', text: { vi: 'Ngân sách Marketing dự kiến mỗi tháng (VND)?', en: 'Monthly marketing budget (VND)?' }, category: 'finance', type: 'number', phase: 2 },
  { id: 'expectedRevenue', text: { vi: 'Doanh thu mục tiêu mỗi tháng trong giai đoạn đầu (VND)?', en: 'Target monthly revenue (VND)?' }, category: 'finance', type: 'number', phase: 2 },
];
