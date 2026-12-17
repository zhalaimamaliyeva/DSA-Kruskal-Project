
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from kruskal import kruskal_with_steps

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class GraphData(BaseModel):
    vertices: list[str]
    edges: list[tuple[str, str, int]]


@app.post("/api/kruskal")
def run_kruskal(data: GraphData):
    mst, total_cost, steps, order = kruskal_with_steps(
        data.vertices,
        data.edges
    )

    return {
        "mst": [list(edge) for edge in mst],
        "total_cost": total_cost,
        "vertices": data.vertices,
        "number_of_vertices": len(data.vertices),
        "number_of_selected_edges": len(mst),
        "is_connected": (
            len(data.vertices) > 0
            and len(mst) == len(data.vertices) - 1
        ),
        "order": order,
        "steps": steps
    }
