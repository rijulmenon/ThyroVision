import { useState, useEffect } from 'react'

const STORAGE_KEY = 'thyrosense-history'

export function useLocalHistory() {
  const [history, setHistory] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const addEntry = (entry) => {
    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 50) // keep last 50
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }

  const removeEntry = (id) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }

  const clearAll = () => {
    localStorage.removeItem(STORAGE_KEY)
    setHistory([])
  }

  return { history, addEntry, removeEntry, clearAll }
}
