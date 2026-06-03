# InfoCreon Internship - Revenue Based Financing Simulator

**Live URL:** [https://aca-poc80-frontend.graysand-cf4c4844.southeastasia.azurecontainerapps.io](https://aca-poc80-frontend.graysand-cf4c4844.southeastasia.azurecontainerapps.io)

**Status:** Phase 2 Complete (Automation Certified 🤖)

PoC #80 for the Real Rails Intelligence Library. This simulator provides a high-fidelity environment for modeling Revenue-Based Financing (RBF) contracts and comparing them against traditional equity dilution.

## 🔷 Intelligence Dashboard

![Wide Screen Dashboard](screenshots/wide-screen.png)
*Cinematic Dark Dashboard featuring real-time RBF modeling.*

## 📱 Intelligence Hub & Signature

![Sidebar and Signature](screenshots/sidebar.png)
*Slide-over Intelligence Panel and Architect Signature.*

![Developer Signature](screenshots/dev-sign.png)
*Architect Metadata Signature.*

<br/>
<br/>

## 🚀 Key Features

- **Intelligence Hub:** Always-open scrollable sidebar providing real-time insights and market context.
- **Dynamic RBF Modeling:** Interactive revenue slider and contract term adjustments with instant payback curve updates.
- **Downside Stress Cases:** One-click recession simulation (Growth override) to test cash-flow resilience.
- **Equity Comparison:** Side-by-side visualization comparing RBF costs against founder ownership loss in an equity raise.
- **Macro Intelligence:** Live benchmark data fetched from **FRED** (Treasury Yields) and **World Bank** (GDP Growth).
- **Data Portability:** Export full amortization plans and sample benchmark data as CSV directly from the dashboard.
- **Deal Signal:** Algorithmic indicator identifying the most capital-efficient path.

## 🛠️ Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Framer Motion.
- **Backend:** Python 3.14, FastAPI, Pydantic, Scipy-based bisection (IRR).

<br/>
<br/>

## 🐳 Docker Setup (Phase 2)

To run the application in a truly portable, cloud-mirrored environment:

1.  **Build and Start**:
    ```bash
    docker compose up --build
    ```
2.  **Access the Application**:
    - **Frontend**: [http://localhost:3000](http://localhost:3000)
    - **Backend API**: [http://localhost:8000/health](http://localhost:8000/health)

3.  **Validation**:
    Ensure the frontend successfully fetches data from the backend container (check the "Intelligence Dashboard" for live data).

4.  **Stop**:
    ```bash
    docker compose down
    ```

## 🛠️ Local Development (Phase 1)

## 📖 Prerequisites

- **Python 3.14+**
- **Node.js 20+**

---

## 💻 Local Setup & Execution

### 1. Backend Setup
From the root directory:
```powershell
# Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```
*The API will be live at `http://127.0.0.1:8000`.*

### 2. Frontend Setup
In a **new** terminal window:
```powershell
cd frontend
npm install
npm run dev
```
*The dashboard will be live at `http://127.0.0.1:3000`.*

---

## 🔍 Validation

To verify the engineering integrity of the project:

- **Logic Engine:** `pytest backend/tests`
- **User Flow (E2E):** `cd frontend; npm run test:e2e` (Ensure both servers are running first).

---

## 🤖 Automated Quality Gate (Phase 2 Finale)

To ensure the cloud-deployed system is fully operational, we use automated Selenium E2E testing.

### 🧪 Running Selenium Tests
1.  **Environment Setup**:
    ```bash
    pip install selenium webdriver-manager
    ```
2.  **Execute Validation**:
    ```bash
    python test_poc80.py
    ```
3.  **Result**: 
    A `Test_Report_RBF_Simulator.txt` will be generated with a Pass/Fail status for Visual Load, API Handshake, and Signature verification.

---

## 🧠 Why this matters

RBF is a "Success-Linked" rail. It preserves founder ownership by trading short-term cash flow for long-term equity. This tool turns complex amortization into a stark visual choice for founders and allocators.

*Build for the Intelligence Library.*
