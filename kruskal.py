
class DisjointSet:
    def __init__(self, vertices):
        self.parent = {}
        self.rank = {}

        for vertex in vertices:
            self.parent[vertex] = vertex
            self.rank[vertex] = 0

    def find(self, vertex):
        if self.parent[vertex] != vertex:
            self.parent[vertex] = self.find(self.parent[vertex])

        return self.parent[vertex]

    def union(self, root_u, root_v):
        if self.rank[root_u] < self.rank[root_v]:
            self.parent[root_u] = root_v
        elif self.rank[root_u] > self.rank[root_v]:
            self.parent[root_v] = root_u
        else:
            self.parent[root_v] = root_u
            self.rank[root_u] += 1


def kruskal_with_steps(vertices, edges):
    ds = DisjointSet(vertices)

    mst = []
    total_cost = 0
    accepted_count = 0
    components = len(vertices)
    steps = []

    vertex_index = {
        vertex: i for i, vertex in enumerate(vertices)
    }

    sorted_edges = sorted(
        enumerate(edges),
        key=lambda item: item[1][2]
    )

    order = [
        {
            "u": vertex_index[edge[0]],
            "v": vertex_index[edge[1]],
            "w": edge[2],
            "i": original_index
        }
        for original_index, edge in sorted_edges
    ]

    status = ["pending"] * len(edges)

    def snapshot(kind, msg, ru=None, rv=None):
        steps.append({
            "kind": kind,
            "msg": msg,
            "st": status.copy(),
            "parent": [
                vertex_index[ds.parent[v]]
                for v in vertices
            ],
            "rank": [ds.rank[v] for v in vertices],
            "total": total_cost,
            "acc": accepted_count,
            "comps": components,
            "ru": ru,
            "rv": rv
        })

    snapshot(
        "init",
        f"{len(vertices)} villages, {len(edges)} possible roads. "
        "Edges are sorted by weight. Every village starts in its own set."
    )

    for k, item in enumerate(sorted_edges):
        if accepted_count == len(vertices) - 1:
            break

        original_index, edge = item
        u, v, weight = edge

        status[k] = "current"

        root_u = ds.find(u)
        root_v = ds.find(v)

        ru = vertex_index[root_u]
        rv = vertex_index[root_v]

        snapshot(
            "exam",
            f"Examine {u}–{v} (weight {weight}). "
            f"find({u}) = {root_u}, find({v}) = {root_v}.",
            ru,
            rv
        )

        if root_u != root_v:
            ds.union(root_u, root_v)

            status[k] = "accepted"
            mst.append((u, v, weight))
            total_cost += weight
            accepted_count += 1
            components -= 1

            msg = (
                f"Different roots, so no cycle. "
                f"Accept {u}–{v} and union the two sets. "
                f"Total cost = {total_cost}."
            )

        else:
            status[k] = "rejected"

            msg = (
                f"Same root ({root_u}): both villages are already "
                f"connected, so {u}–{v} would create a cycle. Reject."
            )

        snapshot("dec", msg, ru, rv)

    if accepted_count == len(vertices) - 1:
        final_msg = (
            f"Done: {accepted_count} = V−1 edges accepted. "
            f"The minimum spanning tree costs {total_cost}."
        )
    else:
        final_msg = (
            f"All edges processed but only {accepted_count} of "
            f"{len(vertices) - 1} edges were accepted. "
            f"The graph is disconnected. Minimum spanning forest "
            f"has {components} components and total cost {total_cost}."
        )

    snapshot("end", final_msg)

    return mst, total_cost, steps, order


def kruskal(vertices, edges):
    mst, total_cost, steps, order = kruskal_with_steps(
        vertices, edges
    )
    return mst, total_cost


if __name__ == "__main__":
    edges = [
        ("A", "B", 4),
        ("A", "C", 2),
        ("B", "C", 5),
        ("B", "D", 10),
        ("C", "D", 3),
        ("C", "E", 8),
        ("D", "E", 7),
        ("D", "F", 6),
        ("E", "F", 1)
    ]

    vertices = sorted(set(
        vertex
        for u, v, weight in edges
        for vertex in (u, v)
    ))

    mst, total_cost, steps, order = kruskal_with_steps(
        vertices, edges
    )

    for step in steps:
        print(step)

    print("Minimum Spanning Tree:", mst)
    print("Total Cost:", total_cost)
