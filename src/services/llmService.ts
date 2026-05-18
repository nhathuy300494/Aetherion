import type { Project } from '../logic/storage';
import type { Language } from '../logic/translations';

// Configuration from environment variables
const API_ENDPOINT = import.meta.env.VITE_LLM_BASE_URL || '/v1';
const API_KEY = import.meta.env.VITE_LLM_API_KEY || 'sk-no-key-needed';
const MODEL_NAME = import.meta.env.VITE_LLM_MODEL || 'kr/claude-sonnet-4.5';

const CHAT_COMPLETIONS_URL = `${API_ENDPOINT}/chat/completions`;

export const analyzeWithAI = async (project: Project, lang: Language = 'vi'): Promise<Project['aiAnalysis'] & { tasks: any[] }> => {
  const isEn = lang === 'en';
  
  const prompt = isEn ? `
    You are the Supreme Chief of Staff of a Startup Empire, a loyal and sharp advisor to the Founder.
    
    Analyze the following project and draft a concrete CONQUEST PLAN (Roadmap).
    
    PROJECT NAME: ${project.name}
    
    SURVEY DATA:
    - Idea: ${project.answers.vision_idea}
    - Industry: ${project.answers.industry_type}
    - Target: ${project.answers.target_channel}
    - Platform: ${project.answers.vision_founder}
    - Tech: ${project.answers.tech_stack}
    - Main Obstacle: ${project.answers.main_obstacle}
    - Available Capital: ${project.initialCapital} VND
    - MVP Goal: ${project.results.totalInitialCost} VND
    
    REQUIREMENTS:
    1. Provide a verdict: "viable", "challenging", or "unviable".
    2. Explain the reasoning as an advisor (explanation).
    3. Create a list of 12-15 specific CAMPAIGNS (tasks).
       - Sort from SCOUTING MISSIONS (easy) to FORTRESS CONQUESTS (hard).
       - Each task must have: 
         + "text": Task content.
         + "difficulty": "easy", "medium", or "hard".
         + "xpValue": Prestige gained (easy: 100-200, medium: 300-500, hard: 800-1000).
         + "cost": Budget consumed (VND).
    
    RETURN ONLY JSON FORMAT:
    {
      "verdict": "viable" | "challenging" | "unviable",
      "explanation": "...",
      "recommendations": ["...", "...", "..."],
      "tasks": [
        { "id": "t1", "text": "...", "difficulty": "easy", "xpValue": 150, "cost": 0, "completed": false },
        ...
      ]
    }
  ` : `
    Bạn là Tham mưu trưởng của một Đế chế Khởi nghiệp, một quân sư trung thành và sắc bén của Founder.
    
    Hãy phân tích dự án sau và soạn thảo một BẢN KẾ HOẠCH CHINH PHỤC (Roadmap) cụ thể.
    
    TÊN DỰ ÁN: ${project.name}
    
    DỮ LIỆU KHẢO SÁT:
    - Ý tưởng: ${project.answers.vision_idea}
    - Lĩnh vực: ${project.answers.industry_type}
    - Đối tượng: ${project.answers.target_channel}
    - Nền tảng: ${project.answers.vision_founder}
    - Công nghệ: ${project.answers.tech_stack}
    - Rào cản lo lắng nhất: ${project.answers.main_obstacle}
    - Vốn sẵn có: ${project.initialCapital} VND
    - Mục tiêu MVP: ${project.results.totalInitialCost} VND
    
    YÊU CẦU:
    1. Đưa ra nhận định (verdict): "viable", "challenging", hoặc "unviable".
    2. Giải thích lý do một cách quân sư (explanation).
    3. Tạo danh sách 12-15 CHIẾN DỊCH (tasks) cụ thể cho dự án này.
       - Sắp xếp từ NHIỆM VỤ TIỀN TRẠM (dễ) đến CHINH PHỤC CÔNG THÀNH (khó).
       - Mỗi nhiệm vụ cần có: 
         + "text": Nội dung công việc.
         + "difficulty": "easy", "medium", hoặc "hard".
         + "xpValue": Uy tín nhận được (easy: 100-200, medium: 300-500, hard: 800-1000).
         + "cost": Ngân sách tiêu tốn (VND) dựa trên dữ liệu tài chính của founder.
    
    TRẢ VỀ ĐỊNH DẠNG JSON DUY NHẤT:
    {
      "verdict": "viable" | "challenging" | "unviable",
      "explanation": "...",
      "recommendations": ["...", "...", "..."],
      "tasks": [
        { "id": "t1", "text": "...", "difficulty": "easy", "xpValue": 150, "cost": 0, "completed": false },
        ...
      ]
    }
  `;

  try {
    const response = await fetch(CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: isEn ? 'You are a Supreme Staff of a Startup Empire. Respond in JSON.' : 'Bạn là Bộ Tham Mưu tối cao của một Đế chế Khởi nghiệp, chuyên soạn thảo kế hoạch chinh phục thị trường dưới dạng JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        stream: false
      })
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data = await response.json();
    const content = data.choices[0].message.content;
    const cleanedContent = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedContent);

  } catch (error) {
    console.error("Strategic Advisor Error:", error);
    return {
      verdict: 'challenging',
      explanation: isEn ? "Connection error with Supreme Staff. I've drafted a backup plan for you." : "Lỗi kết nối với Bộ Tham Mưu. Tôi đã soạn thảo kế hoạch dự phòng cho bạn.",
      recommendations: isEn ? ["Check connection", "Try again later"] : ["Kiểm tra kết nối", "Thử lại sau"],
      tasks: [
        { id: 'def1', text: isEn ? 'Set first week goals' : 'Thiết lập mục tiêu tuần đầu tiên', difficulty: 'easy', xpValue: 100, cost: 0, completed: false },
        { id: 'def2', text: isEn ? 'Identify 5 potential customers' : 'Xác định 5 khách hàng tiềm năng đầu tiên', difficulty: 'easy', xpValue: 150, cost: 0, completed: false },
        { id: 'def3', text: isEn ? 'Finalize product one-pager' : 'Hoàn thiện bản mô tả sản phẩm (One-pager)', difficulty: 'medium', xpValue: 300, cost: 0, completed: false }
      ]
    };
  }
};

export const chatWithAdvisor = async (project: Project, message: string, lang: Language = 'vi'): Promise<{
    response: string;
    updatedProject: Partial<Project>;
}> => {
    const isEn = lang === 'en';
    const history = (project.history || []).slice(-10);
    const chatContext = history.map(h => `${h.role === 'user' ? (isEn ? 'Founder' : 'Đại đế') : (isEn ? 'Advisor' : 'Quân sư')}: ${h.content}`).join('\n');

    const prompt = isEn ? `
    You are the Supreme Chief of Staff of a Startup Empire. You are in a COUNCIL MEETING with the Founder.
    
    PROJECT CONTEXT:
    - Name: ${project.name}
    - Current Verdict: ${project.aiAnalysis?.explanation}
    - Current Campaigns: ${(project.tasks || []).map(t => t.text).join(', ')}
    
    DISCUSSION HISTORY:
    ${chatContext}
    
    THE FOUNDER DECREES: "${message}"
    
    REQUIREMENTS:
    1. Respond as a sharp, loyal advisor. If the Founder provides new info or counter-arguments, reconsider and adjust the plan if reasonable.
    2. If Verdict (aiAnalysis) or Tasks need adjustment, provide updated data.
    3. IMPORTANT: If no changes to tasks, leave "updatedTasks" as null or empty array. DO NOT remove existing tasks the Founder is working on.
    4. DIARY ENTRY: If discussion leads to a decision or milestone, create a "newDiaryEntry" object.
    
    RETURN ONLY JSON FORMAT:
    {
      "response": "Advisor's reply...",
      "updateRequired": true | false,
      "updatedAnalysis": {
        "verdict": "viable" | "challenging" | "unviable",
        "explanation": "...",
        "recommendations": ["...", "...", "..."]
      },
      "updatedTasks": null,
      "newDiaryEntry": {
        "type": "task_report" | "brainstorm" | "decision" | "milestone",
        "title": "Short title",
        "content": "Detailed entry content..."
      }
    }
    ` : `
    Bạn là Tham mưu trưởng của một Đế chế Khởi nghiệp. Bạn đang trong một cuộc HỌP HỘI ĐỒNG với Đại đế (Founder).
    
    NGỮ CẢNH DỰ ÁN:
    - Tên: ${project.name}
    - Nhận định hiện tại: ${project.aiAnalysis?.explanation}
    - Các chiến dịch hiện tại: ${(project.tasks || []).map(t => t.text).join(', ')}
    
    LỊCH SỬ THẢO LUẬN:
    ${chatContext}
    
    ĐẠI ĐẾ PHÁN RẰNG: "${message}"
    
    YÊU CẦU:
    1. Trả lời một cách quân sư, trung thành, sắc bén. Nếu Đại đế đưa ra thông tin mới hoặc phản bác, hãy xem xét nghiêm túc và điều chỉnh kế hoạch nếu hợp lý.
    2. Nếu cần điều chỉnh Nhận định (aiAnalysis) hoặc danh sách Nhiệm vụ (tasks), hãy cung cấp dữ liệu cập nhật. 
    3. QUAN TRỌNG: Nếu không có thay đổi về nhiệm vụ, hãy để "updatedTasks" là null hoặc mảng rỗng. KHÔNG xóa bỏ các nhiệm vụ hiện có mà Đại đế đang thực hiện.
    4. GHI CHÉP NHẬT KÝ: Nếu cuộc thảo luận dẫn đến một quyết định quan trọng, tóm tắt một kết quả nhiệm vụ, hoặc một ý tưởng brainstorm giá trị, hãy tạo một đối tượng "newDiaryEntry".
    
    TRẢ VỀ ĐỊNH DẠNG JSON:
    {
      "response": "Lời hồi đáp của quân sư...",
      "updateRequired": true | false,
      "updatedAnalysis": {
        "verdict": "viable" | "challenging" | "unviable",
        "explanation": "...",
        "recommendations": ["...", "...", "..."]
      },
      "updatedTasks": null,
      "newDiaryEntry": {
        "type": "task_report" | "brainstorm" | "decision" | "milestone",
        "title": "Tiêu đề ngắn gọn",
        "content": "Nội dung chi tiết của ghi chép..."
      }
    }
    `;

    try {
        const response = await fetch(CHAT_COMPLETIONS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: [
                    { role: 'system', content: isEn ? 'You are a Supreme Staff. Respond in JSON. Respect existing data.' : 'Bạn là Bộ Tham Mưu tối cao. Phản hồi dưới dạng JSON. Luôn tôn trọng các dữ liệu hiện có trừ khi có yêu cầu thay đổi cụ thể.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                stream: false
            })
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const data = await response.json();
        const content = data.choices[0].message.content;
        const cleanedContent = content.replace(/```json|```/g, '').trim();
        const result = JSON.parse(cleanedContent);

        const updatedProject: Partial<Project> = {};
        if (result.updateRequired) {
            if (result.updatedAnalysis) updatedProject.aiAnalysis = result.updatedAnalysis;
            if (result.updatedTasks && result.updatedTasks.length > 0) updatedProject.tasks = result.updatedTasks;
        }

        if (result.newDiaryEntry) {
            const entry = {
                ...result.newDiaryEntry,
                id: Date.now().toString(),
                date: new Date().toLocaleDateString(isEn ? 'en-US' : 'vi-VN'),
                timestamp: Date.now()
            };
            updatedProject.diary = [
                ...(project.diary || []),
                entry
            ];
        }

        return {
            response: result.response,
            updatedProject
        };
    } catch (error) {
        console.error("Council Meeting Error:", error);
        return {
            response: isEn ? "Founder, contact with Supreme Staff is interrupted. Please try again later." : "Thưa Đại đế, liên lạc với Bộ Tham Mưu bị gián đoạn. Xin hãy thử lại sau.",
            updatedProject: {}
        };
    }
};
