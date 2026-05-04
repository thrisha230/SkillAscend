import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('Beginner')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState(null)
  const [error, setError] = useState(null)
  const [authError, setAuthError] = useState(null)

  // Check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('skillascend_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAuthError(null)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      if (data.status === 'success') {
        const userData = { email, token: data.token }
        setUser(userData)
        localStorage.setItem('skillascend_user', JSON.stringify(userData))
      } else {
        setAuthError('Login failed. Please try again.')
      }
    } catch (err) {
      setAuthError('Server connection error.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('skillascend_user')
    setRoadmap(null)
    setTopic('')
  }

  const generatePath = async (e) => {
    e.preventDefault()
    if (!topic) return

    setLoading(true)
    setError(null)
    setRoadmap(null)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/generate?topic=${encodeURIComponent(topic)}&difficulty=${encodeURIComponent(difficulty)}`, {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Failed to generate roadmap.')
      const data = await response.json()
      setRoadmap(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card glass">
          <div className="auth-header">
            <h1>SkillAscend</h1>
            <p>Start your learning journey today</p>
          </div>
          
          <form onSubmit={handleLogin} className="auth-form">
            <div className="input-group">
              <label>Gmail Address</label>
              <input 
                type="email" 
                placeholder="you@gmail.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            {authError && <p className="error-text">{authError}</p>}
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In / Sign Up'}
            </button>
            <p className="auth-footer">Anyone with a Gmail can join instantly.</p>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-logo">SkillAscend</div>
        <div className="nav-user">
          <span>{user.email}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <header>
        <h1>SkillAscend</h1>
        <p className="subtitle">AI-Powered Learning Path Generator</p>
      </header>

      <main>
        <section className="card glass">
          <form onSubmit={generatePath} className="search-container">
            <input 
              type="text" 
              placeholder="What do you want to learn?" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button type="submit" className="generate-btn" disabled={loading}>
              {loading ? 'Generating...' : 'Generate Path'}
            </button>
          </form>

          {error && <div className="error-message">{error}</div>}
          
          {loading && !roadmap && (
            <div className="loading">Analyzing and structuring your journey...</div>
          )}

          {roadmap && (
            <div className="roadmap">
              <div className="roadmap-header">
                <h2>Roadmap: {roadmap.topic}</h2>
                <span className="badge">{roadmap.difficulty}</span>
                <span className="badge time">Est: {roadmap.estimated_time}</span>
              </div>

              {roadmap.phases.map((phase, pIdx) => (
                <div key={pIdx} className="phase-card">
                  <h3 className="phase-title">{phase.name}</h3>
                  <div className="steps-grid">
                    {phase.steps.map((step, sIdx) => (
                      <div key={sIdx} className="step-card">
                        <div className="step-header">
                          <span className="step-title">{step.title}</span>
                          <span className="step-duration">{step.duration}</span>
                        </div>
                        <p className="step-desc">{step.description}</p>
                        <div className="resources">
                          {step.resources.map((res, rIdx) => (
                            <a 
                              key={rIdx} 
                              href={`https://www.google.com/search?q=${encodeURIComponent(res)}`} 
                              target="_blank" 
                              rel="noreferrer"
                              className="resource-link"
                            >
                              🔗 {res}
                            </a>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
