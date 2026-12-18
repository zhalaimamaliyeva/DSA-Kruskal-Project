# Union-Find and Kruskal's Minimum Spanning Tree

## Project Overview

This project is an interactive educational website that explains the **Union-Find data structure** and **Kruskal's Minimum Spanning Tree (MST) algorithm**.

The main goal is to help students understand how Kruskal's algorithm works through explanations, visual demonstrations, step-by-step simulations, and a Python implementation.

## Features

- **Algorithm Explanation:** Introduces the problem of finding a Minimum Spanning Tree.
- **Step-by-Step Example:** Demonstrates how Kruskal's algorithm selects edges.
- **Interactive Simulator:** Allows users to explore the algorithm visually.
- **Union-Find Laboratory:** Demonstrates the `find` and `union` operations.
- **Python Implementation:** Includes the Python code for Kruskal's algorithm.
- **Python API Integration:** Connects the website to a Python backend to calculate the Minimum Spanning Tree.
- **Quiz:** Tests the user's understanding of the main concepts.

## Technologies Used

- **HTML** – Website structure.
- **CSS** – Website design and styling.
- **JavaScript** – Interactive elements and algorithm visualization.
- **Python** – Implementation of Kruskal's algorithm.
- **Git and GitHub** – Version control and project hosting.
- **Render** – Python backend hosting.
- **GitHub Pages** – Website hosting.

## Project Structure

```text
DSA-Kruskal-Project/
│
├── index.html
├── style.css
├── script.js
├── api.py
├── kruskal.py
├── requirements.txt
└── README.md
```

### Main Files

- `index.html` – Contains the structure of the website.
- `style.css` – Contains the styles and visual design.
- `script.js` – Handles user interactions, simulations, and communication with the Python API.
- `api.py` – Provides the backend API.
- `kruskal.py` – Contains the Python implementation of Kruskal's algorithm.
- `requirements.txt` – Lists the Python dependencies.
- `README.md` – Provides information about the project.

## How to Use

1. Open the project website.
2. Explore the explanations of Kruskal's algorithm and Union-Find.
3. Follow the step-by-step example.
4. Use the interactive simulator to understand how edges are selected.
5. Explore the Python implementation.
6. Complete the quiz to test your knowledge.

## Live Demo

**Website:**  
https://zhalaimamaliyeva.github.io/DSA-Kruskal-Project/

**Backend API:**  
https://dsa-kruskal-api.onrender.com

## Algorithm Complexity

Kruskal's algorithm mainly uses sorting and the Union-Find data structure.

- **Time Complexity:** \(O(E \log E)\)
- **Space Complexity:** \(O(V + E)\)

Where:
- `V` represents the number of vertices.
- `E` represents the number of edges.

## Project Purpose

This project was developed as part of a Data Structures and Algorithms course. It combines theoretical knowledge with practical implementation to make graph algorithms easier to understand.

---
