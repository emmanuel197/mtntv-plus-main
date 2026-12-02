// The movie details page (/movie/:id), ported from WONA's MovieDetailsPage.
// useTitle fetches the movie (or, for an old sample id, looks it up in the sample data) and
// TitleDetails draws the page. Unknown id → "Title not found". A series here → /series/<id>.
import { Navigate, useParams } from 'react-router'
import TitleDetails from './TitleDetails.jsx'
import TitleNotFound from './TitleNotFound.jsx'
import { LoadingScreen, LoadFailed } from '@/shared-ui/LoadingStates.jsx'
import { useTitle } from './useTitle.js'

export default function MovieDetailsPage() {
  const { id } = useParams()
  const { details, moreLikeThis, loading, error, retry } = useTitle('movie', id)

  if (loading) return <LoadingScreen />
  // The server answers "not found" for ids that don't exist: show the same page as for a bad address
  if (error) return /not found/i.test(error.message) ? <TitleNotFound /> : <LoadFailed onRetry={retry} />
  if (!details) return <TitleNotFound />
  // replace: the wrong address isn't kept in the Back button history
  if (details.type === 'show') return <Navigate to={`/series/${id}`} replace />

  // key={id}: a new title starts fresh (My Stuff button, folded description) instead of reusing the old one's state
  return <TitleDetails key={id} details={details} moreLikeThis={moreLikeThis} />
}
