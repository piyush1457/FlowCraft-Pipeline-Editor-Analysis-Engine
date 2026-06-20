"""
main.py — VectorShift Pipeline Analysis Backend
FastAPI server that:
  1. Counts nodes and edges in the submitted pipeline
  2. Checks whether the graph is a Directed Acyclic Graph (DAG)
     using Kahn's Algorithm (BFS-based topological sort)
  3. Returns { num_nodes, num_edges, is_dag }
"""

from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any
from collections import defaultdict, deque

app = FastAPI(title="VectorShift Pipeline API")

# ── CORS — allow the React dev server (port 3000) to reach us ──────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / response models ───────────────────────────────────────────────

class PipelineRequest(BaseModel):
    nodes: list[Any]
    edges: list[Any]

class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag:    bool


# ── Helpers ────────────────────────────────────────────────────────────────

def _check_dag(nodes: list[Any], edges: list[Any]) -> bool:
    """
    Kahn's Algorithm — BFS topological sort.
    If we can process all nodes without any remaining in-degree > 0, it's a DAG.
    Returns True if the graph is a DAG, False if it contains a cycle.
    """
    # Collect node IDs
    node_ids = {n["id"] for n in nodes}

    # Build adjacency list and in-degree map
    adj:      dict[str, list[str]] = defaultdict(list)
    in_degree: dict[str, int]      = {nid: 0 for nid in node_ids}

    for edge in edges:
        src = edge.get("source")
        tgt = edge.get("target")
        # Only count edges between known nodes
        if src in node_ids and tgt in node_ids:
            adj[src].append(tgt)
            in_degree[tgt] += 1

    # Seed the queue with all nodes that have in-degree 0
    queue     = deque(nid for nid, deg in in_degree.items() if deg == 0)
    processed = 0

    while queue:
        node = queue.popleft()
        processed += 1
        for neighbour in adj[node]:
            in_degree[neighbour] -= 1
            if in_degree[neighbour] == 0:
                queue.append(neighbour)

    # If we processed all nodes, no cycle exists
    return processed == len(node_ids)


# ── Global State Storage ───────────────────────────────────────────────────

# Stores the results of the most recent pipeline run in memory
LAST_PIPELINE_RESULTS = {
    "num_nodes": 0,
    "num_edges": 0,
    "is_dag": True,
    "status": "No pipeline has been submitted from the frontend yet."
}


# ── Routes ─────────────────────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"ping": "pong"}


@app.get("/pipelines/parse")
def parse_pipeline_info(response: Response):
    global LAST_PIPELINE_RESULTS
    # Disable browser cache so refreshing the tab always retrieves the latest submitted stats
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return LAST_PIPELINE_RESULTS


@app.post("/pipelines/parse", response_model=PipelineResponse)
def parse_pipeline(payload: PipelineRequest):
    global LAST_PIPELINE_RESULTS
    num_nodes = len(payload.nodes)
    num_edges = len(payload.edges)
    is_dag    = _check_dag(payload.nodes, payload.edges)

    # Cache the latest run details
    LAST_PIPELINE_RESULTS = {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "is_dag": is_dag,
        "status": "Showing the results of frontend submission."
    }

    # Print logs to the backend terminal in real time
    print("\n[BACKEND RECEIVE] --- Pipeline Received ---")
    print(f"Nodes count: {num_nodes}")
    print(f"Edges count: {num_edges}")
    print(f"Is DAG: {is_dag}")
    print("-------------------------------------------\n")

    return PipelineResponse(
        num_nodes=num_nodes,
        num_edges=num_edges,
        is_dag=is_dag,
    )
