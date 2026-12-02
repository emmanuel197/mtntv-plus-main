// The series details page (/series/:id), ported from WONA's SeriesDetailsPage: the same top part
// as a movie, plus the season picker and episode list (both drawn by TitleDetails / EpisodeList).
// useTitle fetches the series with its seasons and episodes. Unknown id → "Title not found".
import { Navigate, useParams } from 'react-router'
import TitleDetails from './TitleDetails.jsx'
import TitleNotFound from './TitleNotFound.jsx'
import { LoadingScreen, LoadFailed } from '@/shared-ui/LoadingStates.jsx'
import { useTitle } from './useTitle.js'

export default function SeriesDetailsPage() {
  const { id } = useParams()
  const { details, moreLikeThis, loading, error, retry } = useTitle('show', id)

  if (loading) return <LoadingScreen />
  if (error) return /not found/i.test(error.message) ? <TitleNotFound /> : <LoadFailed onRetry={retry} />
  if (!details) return <TitleNotFound />
  if (details.type !== 'show') return <Navigate to={`/movie/${id}`} replace />

  // key={id}: a new series starts at Season 1 instead of keeping the last one's season
  return <TitleDetails key={id} details={details} moreLikeThis={moreLikeThis} />
}
