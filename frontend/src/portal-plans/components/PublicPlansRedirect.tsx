import { Navigate, useLocation, useParams } from 'react-router-dom'

// Keeps old /plan/public links working, with their search and view params.
function PublicPlansRedirect() {
  const { locale } = useParams()
  const { search } = useLocation()

  return <Navigate to={{ pathname: `/${locale}/plan`, search }} replace />
}

export default PublicPlansRedirect
