import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './features/auth/AuthContext'
import AuthPage from './features/auth/AuthPage'
import ProtectedLayout from './features/auth/ProtectedLayout'
import Dashboard from './features/decks/Dashboard'
import DecksPage from './features/decks/DecksPage'
import WordsPage from './features/decks/WordsPage'
import LearnPage from './features/learn/LearnPage'
import StudyPage from './features/study/StudyPage'
import UsersPage from './features/admin/UsersPage'
import LessonsPage from './features/lessons/LessonsPage'
import LessonPage from './features/lessons/LessonPage'
import GamesPage from './features/games/GamesPage'
import MatchGame from './features/games/MatchGame'
import ListenGame from './features/games/ListenGame'
import SentenceBuilder from './features/games/SentenceBuilder'
import ProfilePage from './features/profile/ProfilePage'
import QuizPage from './features/quiz/QuizPage'
import { PinyinProvider } from './lib/pinyinPref'
import { ToastProvider } from './components/Toast'
import { ConfirmProvider } from './components/Confirm'
import { RewardProvider } from './components/useReward'
import { MascotProvider } from './components/MascotDock'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PinyinProvider>
      <ToastProvider>
        <ConfirmProvider>
          <MascotProvider>
          <RewardProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/signup" element={<AuthPage mode="signup" />} />
                <Route element={<ProtectedLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="/decks" element={<DecksPage />} />
                  <Route path="/decks/:deckId/words" element={<WordsPage />} />
                  <Route path="/learn/:deckId" element={<LearnPage />} />
                  <Route path="/study/:deckId" element={<StudyPage />} />
                  <Route path="/quiz/:deckId" element={<QuizPage />} />
                  <Route path="/lessons" element={<LessonsPage />} />
                  <Route path="/lessons/:lessonId" element={<LessonPage />} />
                  <Route path="/games" element={<GamesPage />} />
                  <Route path="/games/match" element={<MatchGame />} />
                  <Route path="/games/listen" element={<ListenGame />} />
                  <Route path="/games/sentence" element={<SentenceBuilder />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/achievements" element={<Navigate to="/profile" replace />} />
                  <Route path="/admin/users" element={<UsersPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </AuthProvider>
          </RewardProvider>
          </MascotProvider>
        </ConfirmProvider>
      </ToastProvider>
      </PinyinProvider>
    </QueryClientProvider>
  )
}
