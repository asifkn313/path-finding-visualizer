import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import PathfindingMaze from './PathfindingMaze.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PathfindingMaze />
  </StrictMode>,
)
