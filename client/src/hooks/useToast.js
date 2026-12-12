import { useEffect, useState } from 'react'

// A message that hides itself after 3 seconds.
// const [toast, showToast] = useToast()  ->  showToast('Saved')  and  <Toast message={toast} />
function useToast() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3000)
    return () => clearTimeout(timer) // a new message restarts the 3 seconds
  }, [message])

  return [message, setMessage]
}

export default useToast
