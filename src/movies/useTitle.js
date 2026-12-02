// The title a details page shows. Real titles (number ids, e.g. /movie/12259) come from the server;
// the old sample ids (e.g. /movie/t-esin-baba) still use the sample data until every screen is switched.
// Returns { details, moreLikeThis, loading, error, retry }.
import { useServerData } from '@/catalogue/useServerData.js'
import { moreLikeThis, titleDetails } from '@/catalogue/loaders.js'
import { getMoreLikeThis, getTitleDetails } from './movies-sample-data.js'

const isServerId = (id) => /^\d+$/.test(String(id))

export function useTitle(kind, id) {
  const real = isServerId(id)
  const info = useServerData(real ? `${kind}:${id}` : null, () => titleDetails(kind, id))
  const similar = useServerData(real ? `related:${kind}:${id}` : null, () => moreLikeThis(kind, id))

  if (!real) {
    return { details: getTitleDetails(id), moreLikeThis: getMoreLikeThis(id), loading: false, error: null, retry: () => {} }
  }
  return { details: info.data, moreLikeThis: similar.data ?? [], loading: info.loading, error: info.error, retry: info.retry }
}
