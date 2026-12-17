import Signup from "./pages/Signup.jsx"
import AuthConfirmation from "./pages/AuthConfirmation.jsx"
import Home from "./pages/Home.jsx"
import DeleteAccount from "./pages/DeleteAccount.jsx"
import PrivacyPreferences from "./pages/PrivacyPreferences.jsx"
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx"
import ResetPassword from "./pages/ResetPassword.jsx"
import TermsOfUse from "./pages/TermsOfUse.jsx"

export default function App() {
  const path = window.location.pathname

  if (path === "/") {
    return <Home />
  }

  if (path === "/signup") {
    return <Signup />
  }

  if (path === "/privacy-policy") {
    return <PrivacyPolicy />
  }

  if (path === "/privacy-preferences") {
    return <PrivacyPreferences />
  }

  if (path === "/terms-of-use") {
    return <TermsOfUse />
  }

  if (path === "/delete-account") {
    return <DeleteAccount />
  }

  if (path.startsWith("/auth-confirmed")) {
    return <AuthConfirmation />
  }

  if (path.startsWith("/reset-password")) {
    return <ResetPassword />
  }

  return <Signup />
}
