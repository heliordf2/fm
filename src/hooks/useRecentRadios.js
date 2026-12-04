import { useCallback, useEffect, useState } from 'react'
import { getAllRadios } from '../data/radioRepository.js'

const STORAGE_KEY = 'radio-fm-recent-v1'
const MAX_RECENT = 10
const radioIds = new Set(getAllRadios().map((radio) => radio.id))

function loadRecent() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value.filter((id) => radioIds.has(id)).slice(0, MAX_RECENT) : []
  } catch { return [] }
}

export function useRecentRadios() {
  const [recentIds, setRecentIds] = useState(loadRecent)
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(recentIds)) } catch { /* Storage may be unavailable. */ } }, [recentIds])
  const addRecent = useCallback((id) => {
    if (!radioIds.has(id)) return
    setRecentIds((current) => [id, ...current.filter((item) => item !== id)].slice(0, MAX_RECENT))
  }, [])
  return { recentIds, addRecent }
}
