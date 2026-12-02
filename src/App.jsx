import Signup from "./pages/Signup.jsx"
import AuthConfirmation from "./pages/AuthConfirmation.jsx"

export default function App() {
  const path = window.location.pathname

  if (path.startsWith("/auth-confirmed")) {
    return <AuthConfirmation />
  }

  return <Signup />
}
