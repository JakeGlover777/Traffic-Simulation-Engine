
import { useEffect, useState } from 'react'
import './App.css'

const API = '/api/simulations'

const initialState = {
  currentTick: 0,
  running: false,
  vehicleCount: 0,
  trafficDensity: 0,
  congestionLevel: 'Low',
  vehiclesSpawned: 0,
  vehiclesCompleted: 0,
  averageSpeed: 0,
  nearCollisions: 0,
}

function App() {
  const [simulation, setSimulation] = useState(initialState)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [connected, setConnected] = useState(false)
  const [activePage, setActivePage] = useState('overview')

  async function fetchSimulation() {
    try {
      const response = await fetch(`${API}/current`)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()
      setSimulation(data)
      setConnected(true)
      setError('')
    } catch {
      setConnected(false)
      setError('Cannot connect to Spring Boot. Check Docker.')
    }
  }

  async function fetchHistory() {
    try {
      const response = await fetch(`${API}/history`)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()
      setHistory(Array.isArray(data) ? data : [])
    } catch {
      // Keep existing history if a request fails.
    }
  }

  async function startSimulation() {
    setLoading(true)

    try {
      const response = await fetch(`${API}/start`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()
      setSimulation(data)
      setError('')
    } catch {
      setError('Could not start the simulation.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSimulation()
    fetchHistory()

    const simulationInterval = setInterval(fetchSimulation, 500)
    const historyInterval = setInterval(fetchHistory, 2000)

    return () => {
      clearInterval(simulationInterval)
      clearInterval(historyInterval)
    }
  }, [])

  const progress = Math.min(
      (simulation.currentTick / 100) * 100,
      100
  )

  const stats = [
    {
      label: 'Active Vehicles',
      value: simulation.vehicleCount,
      icon: '🚗',
    },
    {
      label: 'Vehicles Spawned',
      value: simulation.vehiclesSpawned,
      icon: '🚙',
    },
    {
      label: 'Vehicles Completed',
      value: simulation.vehiclesCompleted,
      icon: '🏁',
    },
    {
      label: 'Average Speed',
      value: Number(simulation.averageSpeed || 0).toFixed(2),
      icon: '⚡',
    },
    {
      label: 'Traffic Density',
      value: Number(simulation.trafficDensity || 0).toFixed(3),
      icon: '📊',
    },
    {
      label: 'Near Collisions',
      value: simulation.nearCollisions,
      icon: '⚠️',
    },
  ]

  return (
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-icon">🚦</span>
            <div>
              <strong>Traffic Engine</strong>
              <span>Simulation Platform</span>
            </div>
          </div>

          <div className="sidebar-label">WORKSPACE</div>

          <button
              type="button"
              className={`nav-item ${activePage === 'overview' ? 'active' : ''}`}
              onClick={() => setActivePage('overview')}
          >
            <span>▦</span> Overview
          </button>

          <button
              type="button"
              className={`nav-item ${activePage === 'history' ? 'active' : ''}`}
              onClick={() => setActivePage('history')}
          >
            <span>◷</span> Simulation History
          </button>

          <div className="sidebar-bottom">
            <div className="connection">
              <span className={`connection-dot ${connected ? '' : 'offline'}`} />
              {connected ? 'Backend Connected' : 'Backend Offline'}
            </div>
            <small>Java 25 · Spring Boot · React</small>
          </div>
        </aside>

        <main className="main-content">
          {error && <div className="error-banner">{error}</div>}

          {activePage === 'overview' && (
              <>
                <header className="page-header">
                  <div>
                    <span className="eyebrow">SIMULATION OVERVIEW</span>
                    <h1>Traffic Simulation Engine</h1>
                    <p>Monitor traffic behaviour and simulation performance.</p>
                  </div>

                  <span className={`status-pill ${simulation.running ? 'running' : ''}`}>
                <span className="status-dot" />
                    {simulation.running ? 'Simulation Running' : 'Idle'}
              </span>
                </header>

                <section className="panel controls-panel">
                  <div className="control-heading">
                    <div>
                      <h2>Simulation Control</h2>
                      <p>Start a new simulation and monitor its progress.</p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={startSimulation}
                        disabled={loading || simulation.running || !connected}
                    >
                      {loading
                          ? 'Starting...'
                          : simulation.running
                              ? 'Simulation Active'
                              : '▶ Start Simulation'}
                    </button>
                  </div>

                  <div className="progress-info">
                    <span>Simulation Progress</span>
                    <strong>{simulation.currentTick} / 100 ticks</strong>
                  </div>

                  <div className="progress-track">
                    <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                    />
                  </div>
                </section>

                <div className="section-title">
                  <h2>Live Statistics</h2>
                  <span>Updated every 500ms</span>
                </div>

                <section className="stats-grid">
                  {stats.map((stat) => (
                      <div className="stat-card" key={stat.label}>
                        <div className="stat-icon">{stat.icon}</div>
                        <span className="stat-label">{stat.label}</span>
                        <strong className="stat-value">{stat.value}</strong>
                      </div>
                  ))}
                </section>

                <section className="details-grid">
                  <div className="panel congestion-panel">
                    <h2>Traffic Conditions</h2>
                    <p>Current simulation congestion level</p>

                    <div className="congestion-content">
                      <div className="congestion-icon">🚦</div>
                      <div>
                        <span className="stat-label">Congestion Level</span>
                        <h3>{simulation.congestionLevel}</h3>
                      </div>
                    </div>

                    <div className="congestion-footer">
                      Live traffic density:
                      <strong>
                        {Number(simulation.trafficDensity || 0).toFixed(3)}
                      </strong>
                    </div>
                  </div>

                  <div className="panel summary-panel">
                    <h2>Simulation Summary</h2>
                    <p>Current engine state</p>

                    <div className="summary-row">
                      <span>Current Tick</span>
                      <strong>{simulation.currentTick}</strong>
                    </div>

                    <div className="summary-row">
                      <span>Engine Status</span>
                      <strong>{simulation.running ? 'Running' : 'Idle'}</strong>
                    </div>

                    <div className="summary-row">
                      <span>Vehicles on Road</span>
                      <strong>{simulation.vehicleCount}</strong>
                    </div>
                  </div>
                </section>
              </>
          )}

          {activePage === 'history' && (
              <>
                <header className="page-header">
                  <div>
                    <span className="eyebrow">SIMULATION RECORDS</span>
                    <h1>Simulation History</h1>
                    <p>
                      Review completed traffic simulation runs stored in PostgreSQL.
                    </p>
                  </div>
                </header>

                <section className="panel history-panel">
                  <div className="history-heading">
                    <div>
                      <h2>Completed Simulations</h2>
                      <p>Historical simulation data retrieved from your backend.</p>
                    </div>

                    <span className="history-count">{history.length} runs</span>
                  </div>

                  <div className="table-container">
                    <table>
                      <thead>
                      <tr>
                        <th>Run ID</th>
                        <th>Vehicles Spawned</th>
                        <th>Completed</th>
                        <th>Avg. Speed</th>
                        <th>Congestion</th>
                      </tr>
                      </thead>

                      <tbody>
                      {history.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="empty-history">
                              No completed simulations yet.
                            </td>
                          </tr>
                      ) : (
                          [...history].reverse().map((run) => (
                              <tr key={run.id}>
                                <td>#{run.id}</td>
                                <td>{run.vehiclesSpawned}</td>
                                <td>{run.vehiclesCompleted}</td>
                                <td>{Number(run.averageSpeed || 0).toFixed(2)}</td>
                                <td>{run.congestionLevel}</td>
                              </tr>
                          ))
                      )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
          )}

          <footer className="footer">
            Traffic Simulation Engine · Java / Spring Boot / React
          </footer>
        </main>
      </div>
  )
}

export default App
