import { useCallback, useEffect, useState } from "react";
import "./PathfindingMaze.css";
import { Play, RotateCcw, Settings, Square } from "lucide-react";

const CELL_SIZE = 20;
const MAZE_WIDTH = 31;
const MAZE_HEIGHT = 21;

const CELL_TYPES = {
  EMPTY: 0,
  WALL: 1,
  START: 2,
  END: 3,
  VISITED: 4,
  PATH: 5,
  CURRENT: 6,
};

const ALGORITHMS = {
  BFS: "Breadth-First Search",
  DFS: "Depth-First Search",
  DIJKSTRA: "Dijkstra's Algorithm",
  ASTAR: "A* Algorithm",
};

const PathfindingMaze = () => {
  const [maze, setMaze] = useState([]);
  const [algorithm, setAlgorithm] = useState("BFS");
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [stats, setStats] = useState({ visited: 0, pathLength: 0, time: 0 });

  // Initialize maze
  const initializeMaze = useCallback(() => {
    const newMaze = Array(MAZE_HEIGHT)
      .fill()
      .map(() => Array(MAZE_WIDTH).fill(CELL_TYPES.EMPTY));

    // Generate walls using recursive backtracking
    for (let x = 0; x < MAZE_HEIGHT; x++) {
      for (let y = 0; y < MAZE_WIDTH; y++) {
        if (x % 2 === 1 && y % 2 === 1) {
          newMaze[x][y] = CELL_TYPES.EMPTY;
        } else {
          newMaze[x][y] = CELL_TYPES.WALL;
        }
      }
    }

    // Create random passages
    const stack = [];
    const visited = new Set();
    const startX = 1,
      startY = 1;

    stack.push([startX, startY]);
    visited.add(`${startX},${startY}`);
    newMaze[startY][startX] = CELL_TYPES.EMPTY;

    while (stack.length > 0) {
      const [x, y] = stack[stack.length - 1];
      const neighbors = [];

      // Check all directions
      const directions = [
        [0, -2],
        [2, 0],
        [0, 2],
        [-2, 0],
      ];
      for (const [dx, dy] of directions) {
        const nx = x + dx;
        const ny = y + dy;

        if (
          nx > 0 &&
          nx < MAZE_WIDTH - 1 &&
          ny > 0 &&
          ny < MAZE_HEIGHT - 1 &&
          !visited.has(`${nx},${ny}`)
        )
          neighbors.push([nx, ny, x + dx / 2, y + dy / 2]);
      }

      if (neighbors.length > 0) {
        const [nx, ny, wx, wy] =
          neighbors[Math.floor(Math.random() * neighbors.length)];
        visited.add(`${nx},${ny}`);
        newMaze[ny][nx] = CELL_TYPES.EMPTY;
        newMaze[wy][wx] = CELL_TYPES.EMPTY;
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }

    // Set start and end points
    newMaze[1][1] = CELL_TYPES.START;
    newMaze[MAZE_HEIGHT - 2][MAZE_WIDTH - 2] = CELL_TYPES.END;

    setMaze(newMaze);
    setIsComplete(false);
    setStats({ visited: 0, pathLength: 0, time: 0 });
  }, []);

  useEffect(() => {
    initializeMaze();
  }, [initializeMaze]);

  const getNeighbors = (x, y) => {
    const neighbors = [];
    const directions = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];

    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx >= 0 && nx < MAZE_WIDTH && ny >= 0 && ny < MAZE_HEIGHT)
        neighbors.push([nx, ny]);
    }
    return neighbors;
  };

  const heuristic = (x1, y1, x2, y2) => Math.abs(x1 - x2) + Math.abs(y1 - y2);

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // BFS Algorithm
  const breadthFirstSearch = async () => {
    const queue = [[1, 1, []]];
    const visited = new Set();
    const visitedCells = [];

    while (queue.length > 0) {
      const [x, y, path] = queue.shift();
      const key = `${x},${y}`;

      if (visited.has(key)) continue;
      visited.add(key);

      if (maze[y][x] !== CELL_TYPES.START && maze[y][x] !== CELL_TYPES.END) {
        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.CURRENT;
          return newMaze;
        });
        await sleep(101 - speed);

        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.VISITED;
          return newMaze;
        });
        visitedCells.push([x, y]);
      }

      if (maze[y][x] === CELL_TYPES.END) {
        // Draw path
        for (const [px, py] of path) {
          if (
            maze[py][px] !== CELL_TYPES.START &&
            maze[py][px] !== CELL_TYPES.END
          ) {
            setMaze((prev) => {
              const newMaze = [...prev];
              newMaze[py][px] = CELL_TYPES.PATH;
              return newMaze;
            });
            await sleep(50);
          }
        }
        return { visited: visitedCells.length, pathLength: path.length };
      }

      for (const [nx, ny] of getNeighbors(x, y)) {
        if (
          !visited.has(`${nx},${ny}`) &&
          (maze[ny][nx] === CELL_TYPES.EMPTY || maze[ny][nx] === CELL_TYPES.END)
        )
          queue.push([nx, ny, [...path, [x, y]]]);
      }
    }
    return { visited: visitedCells.length, pathLength: 0 };
  };

  // DFS Algorithm
  const depthFirstSearch = async () => {
    const stack = [[1, 1, []]];
    const visited = new Set();
    const visitedCells = [];

    while (stack.length > 0) {
      const [x, y, path] = stack.pop();
      const key = `${x},${y}`;

      if (visited.has(key)) continue;
      visited.add(key);

      if (maze[y][x] !== CELL_TYPES.START && maze[y][x] !== CELL_TYPES.END) {
        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.CURRENT;
          return newMaze;
        });
        await sleep(101 - speed);

        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.VISITED;
          return newMaze;
        });
        visitedCells.push([x, y]);
      }

      if (maze[y][x] === CELL_TYPES.END) {
        for (const [px, py] of path) {
          if (
            maze[py][px] !== CELL_TYPES.START &&
            maze[py][px] !== CELL_TYPES.END
          ) {
            setMaze((prev) => {
              const newMaze = [...prev];
              newMaze[py][px] = CELL_TYPES.PATH;
              return newMaze;
            });
            await sleep(50);
          }
        }
        return { visited: visitedCells.length, pathLength: path.length };
      }

      const neighbors = getNeighbors(x, y).reverse();
      for (const [nx, ny] of neighbors) {
        if (
          !visited.has(`${nx},${ny}`) &&
          (maze[ny][nx] === CELL_TYPES.EMPTY || maze[ny][nx] === CELL_TYPES.END)
        )
          stack.push([nx, ny, [...path, [x, y]]]);
      }
    }
    return { visited: visitedCells.length, pathLength: 0 };
  };

  // Dijkstra's Algorithm
  const dijkstraSearch = async () => {
    const distances = {};
    const previous = {};
    const unvisited = new Set();
    const visitedCells = [];

    // Initialize
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (maze[y][x] !== CELL_TYPES.WALL) {
          distances[`${x},${y}`] = x === 1 && y === 1 ? 0 : Infinity;
          unvisited.add(`${x},${y}`);
        }
      }
    }

    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let current = null;
      let minDist = Infinity;

      for (const node of unvisited) {
        if (distances[node] < minDist) {
          minDist = distances[node];
          current = node;
        }
      }

      if (!current || minDist === Infinity) break;

      const [x, y] = current.split(",").map(Number);
      unvisited.delete(current);

      if (maze[y][x] !== CELL_TYPES.START && maze[y][x] !== CELL_TYPES.END) {
        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.CURRENT;
          return newMaze;
        });
        await sleep(101 - speed);

        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.VISITED;
          return newMaze;
        });
        visitedCells.push([x, y]);
      }

      if (maze[y][x] === CELL_TYPES.END) {
        // Reconstruct path
        const path = [];
        let curr = current;
        while (previous[curr]) {
          const [px, py] = curr.split(",").map(Number);
          path.unshift([px, py]);
          curr = previous[curr];
        }

        for (const [px, py] of path) {
          if (
            maze[py][px] !== CELL_TYPES.START &&
            maze[py][px] !== CELL_TYPES.END
          ) {
            setMaze((prev) => {
              const newMaze = [...prev];
              newMaze[py][px] = CELL_TYPES.PATH;
              return newMaze;
            });
            await sleep(50);
          }
        }
        return { visited: visitedCells.length, pathLength: path.length };
      }

      for (const [nx, ny] of getNeighbors(x, y)) {
        const neighbor = `${nx},${ny}`;
        if (unvisited.has(neighbor)) {
          const alt = distances[current] + 1;
          if (alt < distances[neighbor]) {
            distances[neighbor] = alt;
            previous[neighbor] = current;
          }
        }
      }
    }
    return { visited: visitedCells.length, pathLength: 0 };
  };

  // A* Algorithm
  const aStarSearch = async () => {
    const openSet = [
      [1, 1, 0, heuristic(1, 1, MAZE_WIDTH - 2, MAZE_HEIGHT - 2), []],
    ];
    const closedSet = new Set();
    const visitedCells = [];

    while (openSet.length > 0) {
      // Find nodde with lowest f score
      openSet.sort((a, b) => a[3] - b[3]);
      const [x, y, g, f, path] = openSet.shift();
      const key = `${x},${y}`;

      if (closedSet.has(key)) continue;
      closedSet.add(key);

      if (maze[y][x] !== CELL_TYPES.START && maze[y][x] !== CELL_TYPES.END) {
        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.CURRENT;
          return newMaze;
        });
        await sleep(101 - speed);

        setMaze((prev) => {
          const newMaze = [...prev];
          newMaze[y][x] = CELL_TYPES.VISITED;
          return newMaze;
        });
        visitedCells.push([x, y]);
      }

      if (maze[y][x] === CELL_TYPES.END) {
        for (const [px, py] of path) {
          if (
            maze[py][px] !== CELL_TYPES.START &&
            maze[py][px] !== CELL_TYPES.END
          ) {
            setMaze((prev) => {
              const newMaze = [...prev];
              newMaze[py][px] = CELL_TYPES.PATH;
              return newMaze;
            });
            await sleep(50);
          }
        }
        return { visited: visitedCells.length, pathLength: path.length };
      }

      for (const [nx, ny] of getNeighbors(x, y)) {
        if (
          !closedSet.has(`${nx},${ny}`) &&
          (maze[ny][nx] === CELL_TYPES.EMPTY || maze[ny][nx] === CELL_TYPES.END)
        ) {
          const newG = g + 1;
          const newH = heuristic(nx, ny, MAZE_WIDTH - 2, MAZE_HEIGHT - 2);
          const newF = newG + newH;

          openSet.push([nx, ny, newG, newF, [...path, [x, y]]]);
        }
      }
    }
    return { visited: visitedCells.length, pathLength: 0 };
  };

  const runAlgorithm = async () => {
    if (isRunning) return;

    setIsRunning(true);
    setIsComplete(false);

    // Reset maze visualization
    setMaze((prev) =>
      prev.map((row) =>
        row.map((cell) => {
          if (
            cell === CELL_TYPES.VISITED ||
            cell === CELL_TYPES.PATH ||
            cell === CELL_TYPES.CURRENT
          ) {
            return CELL_TYPES.EMPTY;
          }
          return cell;
        })
      )
    );

    const startTime = Date.now();
    let result = { visited: 0, pathLength: 0 };

    try {
      switch (algorithm) {
        case "BFS":
          result = await breadthFirstSearch();
          break;
        case "DFS":
          result = await depthFirstSearch();
          break;
        case "DIJKSTRA":
          result = await dijkstraSearch();
          break;
        case "ASTAR":
          result = await aStarSearch();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error("Algorithm error:", error);
    }

    const endTime = Date.now();
    setStats({
      visited: result.visited,
      pathLength: result.pathLength,
      time: endTime - startTime,
    });

    setIsRunning(false);
    setIsComplete(true);
  };

  const getCellColor = (cellType) => {
    switch (cellType) {
      case CELL_TYPES.WALL:
        return "bg-gray-800";
      case CELL_TYPES.START:
        return "bg-green-500";
      case CELL_TYPES.END:
        return "bg-red-500";
      case CELL_TYPES.VISITED:
        return "bg-blue-300";
      case CELL_TYPES.PATH:
        return "bg-yellow-400";
      case CELL_TYPES.CURRENT:
        return "bg-purple-500";
      default:
        return "bg-white";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            PathFinding Visualizer
          </h1>
          <p className="text-gray-600">
            Watch Different algorithms find the shortest path through a maze
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                disabled={isRunning}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Object.entries(ALGORITHMS).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-gray-600" />
                <label className="text-sm text-gray-600">Speed:</label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-24"
                />
                <span className="text-sm text-gray-600 w-8">{speed}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={runAlgorithm}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRunning ? (
                  <Square className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isRunning ? "Running..." : "Start"}
              </button>

              <button
                onClick={initializeMaze}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                New Maze
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Start</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>End</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-800 rounded"></div>
              <span>Wall</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-300 rounded"></div>
              <span>Visited</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded"></div>
              <span>Path</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-500 rounded"></div>
              <span>Current</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Maze */}
          <div className="bg-white rounded-lg shadow-lg p-6 flex-1">
            <div
              className="inline-block border-2 border-gray-300"
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${MAZE_WIDTH}, ${CELL_SIZE}px)`,
                gap: "1px",
                backgroundColor: "#e5e7eb",
              }}
            >
              {maze.map((row, y) =>
                row.map((cell, x) => (
                  <div
                    key={`${x}-${y}`}
                    className={`${getCellColor(
                      cell
                    )} transition-colors duration-150`}
                    style={{
                      width: `${CELL_SIZE}px`,
                      height: `${CELL_SIZE}px`,
                    }}
                  />
                ))
              )}
            </div>
          </div>

          {/* Statistics */}
          <div className="bg-white rounded-lg shadow-lg p-6 lg:w-80">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Statistics
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Algorithm:</span>
                <span className="font-medium">{ALGORITHMS[algorithm]}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cells Visited:</span>
                <span className="font-medium">{stats.visited}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Path Length:</span>
                <span className="font-medium">
                  {stats.pathLength || "No path found"}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Time Taken:</span>
                <span className="font-medium">{stats.time}ms</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status:</span>
                <span
                  className={`font-medium ${
                    isRunning
                      ? "text-blue-600"
                      : isComplete
                      ? "text-green-600"
                      : "text-gray-600"
                  }`}
                >
                  {isRunning ? "Running" : isComplete ? "Complete" : "Ready"}
                </span>
              </div>
            </div>

            {/* Algorithm info */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-semibold text-gray-800 mb-2">
                Algorithm Info
              </h4>
              <p className="text-sm text-gray-600">
                {algorithm === "BFS" &&
                  "Guarantees shortest path. Explores nodes level by level."}
                {algorithm === "DFS" &&
                  "May not find shortest path. Explores as deep as possible first."}
                {algorithm === "DIJKSTRA" &&
                  "Guarantees shortest path. Works with weighted graphs."}
                {algorithm === "ASTAR" &&
                  "Guarantees shortest path. Uses heuristics for efficiency."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PathfindingMaze;
