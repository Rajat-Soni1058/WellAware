# WellAware

WellAware is a local demo for university support teams. It uses academic and engagement signals to estimate student support priority and help staff decide whether to offer a voluntary check-in. Use fictional credentials and student information.

## How to use the site

1. **Sign in.** Enter an organization name and a demo password. Any non-empty values are accepted. The dashboard shows your organization name and the current model status.
2. **Open Students.** The directory shows students with pending check-ins. Search by name or student ID, or filter by program and example priority. Open a student profile to see their signals, timeline, and live support-priority estimate.
3. **Analyze a student.** Select **Analyze Student** from the directory. Enter all ten signal values or load the **Low**, **Medium**, or **High Example** preset. Select **Analyze Student** to view the prediction, class probabilities, explanation cards, and recommended next step. Use **Clear** to restore the form defaults. **Add to Demo Students** creates a temporary directory entry with a pending check-in.
4. **Review Early Signals.** View counts and charts calculated from the current demo student records, including students who meet more than one signal criterion.
5. **Record a check-in.** Select **Start Check-in** from a student profile or **Support Actions**. Choose **Talk to my advisor**, **Explore support options**, or **Not right now**, then select **Record Check-in**. The record moves from **Pending Check-ins** to **Completed Check-ins**, and the student leaves the pending directory. Scheduled follow-ups stay in their own section.
6. **Review Insights and Settings.** Insights shows synthetic demonstration charts. Settings lets you try the account and notification controls. Open **Privacy & Governance** from the sidebar for details about data use and human review.

Sign-in, added demo students, and check-in changes last for the current browser session. Reloading the page resets them and returns you to sign-in.

## How predictions work

The React frontend in [`src/`](src/) sends ten numeric signals to FastAPI at `POST /predict`. An existing student profile also sends its internal demo ID. The backend loads a locally trained logistic regression model from [`backend/artifacts/`](backend/artifacts/) and returns LOW, MEDIUM, and HIGH probabilities, a priority label, and feature explanations. HIGH takes priority when its probability reaches the configured threshold, which defaults to 0.40. Below that threshold, the greater of LOW and MEDIUM determines the label. Explanations use SHAP, with a labeled coefficient fallback when needed.

Use [API health](http://127.0.0.1:8000/health) to check model readiness or [Swagger](http://127.0.0.1:8000/docs) to try the API.

## WellAware AI Assistant

The dashboard assistant sends messages to the backend `POST /chat` endpoint. Configure `AI_URL`, `AI_PROVIDER`, and `AI_API_KEY` in the project-root `.env` file. `AI_PROVIDER` is `openai` or `gemini`; OpenAI-compatible Chat Completions also require `AI_MODEL`. Set `AI_URL` to the complete chat-completions endpoint for OpenAI-compatible services or the complete `generateContent` endpoint for Gemini. The assistant remains available with a configuration notice until its required settings are provided. API keys are read only by the backend and must not use a `VITE_` prefix.

## Setup and startup

Install Node.js 20 or later and 64-bit Python 3.12 or 3.11. Open PowerShell in the `servicenow_hackathon` project folder.

On the first run, install the frontend dependencies and run the setup script. It creates `.venv`, installs the Python dependencies, and trains the demo model if its artifact is missing. On later runs, start with `npm.cmd run dev:all`.

Wait for the terminal to show **Ready**, then open [WellAware](http://127.0.0.1:5173/). Press **Ctrl+C** in the launcher terminal to stop both services. If port **5173** or **8000** is already in use, stop the existing instance before starting another.

```powershell
npm.cmd install
npm.cmd run setup:all
npm.cmd run dev:all
```

