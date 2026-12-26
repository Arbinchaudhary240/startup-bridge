import { useNavigate } from 'react-router-dom'
import AuthModal from '../features/auth/AuthModal'

export default function AuthRoute({ mode }) {
  const navigate = useNavigate()

  return (
    <AuthModal
      mode={mode}
      onClose={() => navigate('/')}
      onRegistered={() => navigate('/login', { replace: true })}
      onAuthenticated={() => navigate('/profile', { replace: true })}
    />
  )
}
