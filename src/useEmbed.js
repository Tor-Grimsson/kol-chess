import { useLocation } from 'react-router-dom'


let latched = false

export default function useEmbed() {
  const { search } = useLocation()
  if (!latched) {
    const raw = new URLSearchParams(search).get('embed')
    latched = raw !== null && raw !== '0' && raw !== 'false'
  }
  return latched
}
