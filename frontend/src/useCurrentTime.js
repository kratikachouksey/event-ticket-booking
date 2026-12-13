import { useEffect, useState } from 'react'

export default function useCurrentTime() {
  const [now, setNow] = useState(0)

  useEffect(() => {
    let interval
    const frame = requestAnimationFrame(() => {
      const update = () => setNow(Date.now())
      update()
      interval = window.setInterval(update, 60_000)
    })

    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(interval)
    }
  }, [])

  return now
}
