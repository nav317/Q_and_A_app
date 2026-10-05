# Local PDF Question-Answering Application (RAG)

A full-stack Retrieval-Augmented Generation (RAG) application that enables users to upload PDF documents and ask questions based strictly on their content.

- **Backend:** FastAPI, LangChain, ChromaDB, Ollama Client
- **Frontend:** Next.js (React), Tailwind CSS

---

## Prerequisites

Ensure you have the following installed on your system:

- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)
- [Ollama](https://ollama.com/) (Running locally or access to a remote host with an API key)

---

## Backend Setup Instructions

python -m venv .venv

# Activate Virtual Environment:
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1

# On Windows (CMD):
.venv\Scripts\activate

# On macOS / Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create keys.env file
OLLAMA_HOST=http://localhost:11434
OLLAMA_API_KEY=  (Leave blank if using local Ollama)
FRONTEND_URL=http://localhost:3000
CHROMA_DB_PATH=./chroma_db

# Start the Backend Server
python full_stack_.py
API Base URL: http://localhost:8000
Interactive Docs: http://localhost:8000/docs

# Frontend Implementation & Setup
Navigate to the frontend directory:

Install Node Dependencies:
npm install

Create .env.local file
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

To create a new project with tailwind CSS
npx create-next-app@latest q_and_a_app --typescript --tailwind --app

Replace the Code Components of 
/app/page.tsx with the one provided in the repository

Start Development Server:
npm run dev 

Web Interface: http://localhost:3000

## System Architecture

```text
[ Next.js Frontend ] (Port 3000)
        │
        ├── Upload PDF  ──► [ FastAPI Backend ] (Port 8000)
        └── Query Text ──►          │
                                    ├── Parsed & Chunked via LangChain
                                    ├── Embeddings stored in ChromaDB
                                    └── Context + Query sent to Ollama LLM
									
.
├── backend/
│   ├── full_stack_.py      # FastAPI application & entry point
│   ├── rag_engine.py       # RAG logic (PDF loader, ChromaDB, Ollama)
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Backend environment configuration
│
└── frontend/
    ├── app/
    │   └── page.tsx        # Next.js main UI component
    ├── .env.local          # Frontend environment configuration
    └── package.json        # Node.js dependencies

