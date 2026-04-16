import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { GoalsProvider } from './context/GoalsContext'
import { ProbationAndFeedbackProvider } from './context/ProbationAndFeedbackContext'
import { GoalCascadingProvider } from './context/GoalCascadingContext'
import { RealtimeDataProvider } from './context/RealtimeDataContext.fixed.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RealtimeDataProvider>
        <GoalsProvider>
          <ProbationAndFeedbackProvider>
            <GoalCascadingProvider>
              <App />
            </GoalCascadingProvider>
          </ProbationAndFeedbackProvider>
        </GoalsProvider>
      </RealtimeDataProvider>
    </AuthProvider>
  </StrictMode>,
)
