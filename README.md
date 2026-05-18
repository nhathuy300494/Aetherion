# 🏛️ Aetherion

[Tiếng Việt](#tiếng-việt) | [English](#english)

---

## English

**Aetherion** is a gamified startup management and advisory application that helps Founders (Emperors) build their business empires with the support of the **Supreme Staff (AI)**.

The application is not just a financial calculation tool but a strategic companion, recording every step of your startup journey.

### ✨ Key Features

#### 1. 🏛️ Empire Command Center
*   **Treasury:** Track cash flow, investment capital, and actual revenue.
*   **Conquest Roadmap:** A list of missions drafted by AI specifically for your project, categorized by: *Immediate*, *Challenge*, and *Long-term*.
*   **Prestige System (XP):** Accumulate points by completing missions to rank up from *Apprentice* to *Legend*.

#### 2. 🏛️ Council Meeting - *Unique Feature*
Discuss directly with the **Chief of Staff (LLM)**. You can:
*   Challenge AI risk assessments.
*   Add real-world context (e.g., "I already have a manufacturing facility").
*   Request roadmap adjustments based on your will.

#### 3. 📜 Empire Diary
A Startup Database recording the entire journey:
*   **Mission Reports:** Summarize results after completing goals.
*   **Brainstorms:** Store great ideas arising during discussions.
*   **Decisions:** Record important strategic changes.

### 🚀 Tech Stack
*   **Frontend:** React 19 (TypeScript), Vite.
*   **Styling:** Vanilla CSS (Custom Imperial Theme).
*   **AI Engine:** Flexible integration with any LLM (OpenAI, Claude, or Local Models via Ollama/vLLM).

---

## Tiếng Việt

**Startup Empire** là một ứng dụng quản lý và cố vấn khởi nghiệp được "game hóa", giúp các Founder (Đại đế) xây dựng đế chế kinh doanh của mình với sự hỗ trợ từ **Bộ Tham Mưu (AI)**. 

Ứng dụng không chỉ là một công cụ tính toán tài chính mà còn là một người bạn đồng hành chiến lược, ghi lại từng bước tiến của bạn trong hành trình khởi nghiệp.

### ✨ Tính năng chính

#### 1. 🏛️ Bảng điều khiển Đế chế (Command Center)
*   **Ngân khố:** Theo dõi dòng tiền, vốn đầu tư và doanh thu thực tế.
*   **Lộ trình Chinh phục:** Danh sách nhiệm vụ được AI soạn thảo riêng cho dự án của bạn.
*   **Hệ thống Uy tín (XP):** Tích lũy điểm khi hoàn thành nhiệm vụ để thăng hạng.

#### 2. 🏛️ Họp hội đồng (Council Meeting)
Đàm luận trực tiếp với **Tham mưu trưởng (LLM)** để điều chỉnh chiến lược và lộ trình nhiệm vụ.

#### 3. 📜 Nhật ký Đế chế (Empire Diary)
Cơ sở dữ liệu (Startup Database) ghi lại toàn bộ hành trình: Báo cáo nhiệm vụ, Brainstorm và Quyết sách.

---

## 🛠️ Installation / Cài đặt

1.  **Clone repository:**
    ```bash
    git clone https://github.com/your-username/startup-empire.git
    cd startup-empire
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup / Cấu hình môi trường:**
    Copy `.env.example` to `.env` and fill in your API details:
    ```bash
    cp .env.example .env
    ```

4.  **Run app:**
    ```bash
    npm run dev
    ```

---

## 🧠 LLM Configuration / Cấu hình Bộ Tham Mưu

The project supports flexible API sources / Dự án hỗ trợ linh hoạt các nguồn API:

*   **Local Model (Ollama/LM Studio):**
    *   `VITE_LLM_BASE_URL=/v1`
    *   `VITE_LLM_PROXY_TARGET=http://localhost:11434`
    *   `VITE_LLM_MODEL=llama3`
*   **OpenAI/Claude:**
    *   `VITE_LLM_API_KEY=your_api_key`
    *   `VITE_LLM_MODEL=gpt-4o`

---

## 🤝 Contributing & License

Contributions are welcome! / Mọi ý đóng góp đều được trân trọng!
Distributed under the MIT License. / Phân phối dưới giấy phép MIT.

---
*May your Empire flourish! / Chúc các Đại đế sớm chinh phục được thị trường!* 🏛️💰🏆
🏆
