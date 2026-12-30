import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Projects from './components/Projects'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Navbar />
    <main>
      <Hero />
      <Projects />
    </main>
  </StrictMode>,
)
