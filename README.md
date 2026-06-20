# FlowCraft Pipeline Editor & Analysis Engine

A full-stack, node-based interactive pipeline canvas that lets users construct logical workflows, configure various node properties, connect inputs/outputs, and analyze graph topological structures. 

The application is built using a decoupled architecture, leveraging **React / React Flow** on the frontend and **Python / FastAPI** on the backend.

---

## Table of Contents
1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Core Features & Engineering Enhancements](#core-features--engineering-enhancements)
4. [Detailed Node Catalog](#detailed-node-catalog)
5. [Backend API & DAG Cycle Detection](#backend-api--dag-cycle-detection)
6. [Getting Started](#getting-started)

---

## Project Structure

```bash
FlowCraft/                  # Project Root Directory
├── backend/                  # FastAPI Backend Application
│   ├── main.py               # API routes, Graph validation logic, Kahn's algorithm
│   └── venv/                 # Python virtual environment
└── frontend/                 # React Frontend Application
    ├── public/               # Public assets
    └── src/                  # React Source Code
        ├── nodes/            # Node component registry (BaseNode + 9 types)
        ├── App.js            # Main application layout wrapper
        ├── index.css         # Obsidian glassmorphic design system stylesheets
        ├── store.js          # Zustand state management container
        ├── submit.js         # API integration client & centered modal card
        └── ui.js             # React Flow canvas configuration and drag-and-drop handlers
```

---

## Tech Stack

### Frontend
* **React 18**: Component-based user interface.
* **React Flow**: Canvas rendering, drag-and-drop nodes, zooming, panning, and dynamic edge rendering.
* **Zustand**: Reactive, immutable central store for pipeline node and edge states.
* **Vanilla CSS**: Custom Google Inter typography, scrollbar modifications, visual overlays, and glassmorphic designs.

### Backend
* **FastAPI**: Lightweight, high-performance ASGI Python web framework.
* **Pydantic**: Data schema serialization.
* **Uvicorn**: Lightning-fast ASGI web server implementation.

---

## Core Features & Engineering Enhancements

### 1. Robust BaseNode Abstraction
All 9 custom node types wrap around a centralized [BaseNode.js](file:///c:/Users/piyus/Desktop/Assignment/VectorShift/frontend/src/nodes/BaseNode.js) component. This abstraction handles header styling, color tokens, left/right handle layouts, deleted node triggers, and custom field styling. Adding a new node type requires minimal boilerplate.

### 2. State-Synchronized Input Fields
Every input field, select dropdown, and text area across all node types is fully bound to the Zustand store. The store synchronizes initial settings on component mount and maps modifications in real time, making sure no data is lost when panning off-screen or unmounting nodes.

### 3. Text Node Auto-Resizing
The Text Node measures typed text using a 2D HTML5 Canvas context for width, and updates height dynamically by reading the element's actual `scrollHeight`. This ensures that long sentences wrap and expand the card container without text clipping.

### 4. Dynamic Handle Generation & Orphaned Edge Pruning
Typing variables in double curly braces (e.g. `{{input_var}}`) in a Text Node automatically spawns a target input handle on the left. If a user deletes or renames a variable, the application automatically prunes any stale connections pointing to the old handle ID from the Zustand store.

### 5. Premium Obsidian Styling & Centered Overlay Modal
Features a dark theme with backdrop blur properties, glowing hover translations, customized violet edge paths, and a centered results modal with a dark blurred screen blocker indicating modal validation states.

---

## Detailed Node Catalog

The workspace supports **9 distinct node types** grouped into the editor toolbar:

### Basic Nodes
* **Input Node**: Captures values coming into the pipeline. Supports renaming the parameter name and choosing the data type (`Text`, `File`, `Number`, `Boolean`).
  * *Handles*: `value` (Output/Source)
* **Output Node**: Outputs parsed parameters. Supports parameter renaming and formatting outputs as `Text`, `Image`, `File`, or `JSON`.
  * *Handles*: `value` (Input/Target)
* **LLM Node**: Integrates LLM instructions. Configures model targets (e.g., `gpt-4o`, `claude-3-opus`, `gemini-1.5-pro`).
  * *Handles*: `system` (Input/Target), `prompt` (Input/Target), `response` (Output/Source)
* **Text Node**: Text compiler. Dynamically extracts brace variables (`{{varName}}`) into target handles and resizes dimensions based on character lengths.
  * *Handles*: Dynamic variables (Input/Target), `output` (Output/Source)

### Advanced Nodes
* **Chat Prompt Node**: Constructs system template prompts. Configures prompt instructions and execution roles (`user`, `assistant`, `system`).
  * *Handles*: `context` (Input/Target), `system` (Output/Source), `prompt` (Output/Source)
* **File Input Node**: Configures spreadsheet, markdown, PDF, or image file uploads, including single or multi-file ingest bounds.
  * *Handles*: `file` (Output/Source), `filename` (Output/Source)
* **Webhook Node**: Triggers actions via HTTP requests. Configures endpoints, REST verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), and authentication schemes (`None`, `API Key`, `Bearer Token`, `Basic`).
  * *Handles*: `body` (Output/Source), `headers` (Output/Source)
* **Code Executor Node**: Runs sandboxed scripts. Configures script languages (`Python`, `JavaScript`, `Bash`, `TypeScript`), time limits, and input payloads.
  * *Handles*: `input_data` (Input/Target), `env` (Input/Target), `result` (Output/Source), `stderr` (Output/Source)
* **JSON Formatter Node ({ })**: Formats, minifies, or filters JSON inputs using specific JSONPath selectors (e.g., `$.data.id`).
  * *Handles*: `json_in` (Input/Target), `json_out` (Output/Source), `extracted` (Output/Source)

---

## Backend API & DAG Cycle Detection

The Python FastAPI backend exposes endpoints to analyze pipeline architectures:

### Topological Sort Validation
When a pipeline is submitted, the backend extracts nodes and edges, compiling them into an adjacency list representation. It checks whether the pipeline contains circular references (loops) using **Kahn's Algorithm (BFS topological sort)**:
1. Computes the in-degrees of all nodes.
2. Enqueues all nodes with an in-degree of `0`.
3. Sequentially pops nodes, processed count incremented, and decrements the in-degrees of their neighbors. If a neighbor's in-degree drops to `0`, it is enqueued.
4. If the final processed count equals the number of nodes, the graph is successfully validated as a **Directed Acyclic Graph (DAG)**. If not, a cycle is present.

### API Endpoints
* `POST /pipelines/parse`: Accepts `{ nodes: [...], edges: [...] }` payloads and returns:
  ```json
  {
    "num_nodes": 9,
    "num_edges": 8,
    "is_dag": true
  }
  ```
* `GET /pipelines/parse`: Returns the results cached from the most recent pipeline check.

---

## Getting Started

### Prerequisites
* **Node.js** (v16.x or higher)
* **Python** (v3.9 or higher)

### 1. Run the Backend Server
Navigate to the `backend` folder, set up a virtual environment, install requirements, and run Uvicorn:
```bash
cd backend
python -m venv venv
# Activate on Windows:
venv\Scripts\activate
# Activate on macOS/Linux:
source venv/bin/activate

pip install fastapi uvicorn pydantic
uvicorn main:app --reload --port 8000
```
The server will run on `http://127.0.0.1:8000`.

### 2. Run the Frontend Client
Navigate to the `frontend` folder, install npm dependencies, and start the development server:
```bash
cd frontend
npm install
npm start
```
The frontend client will open on `http://localhost:3000`.
