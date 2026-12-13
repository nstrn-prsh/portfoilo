'use client'

import { useState, useEffect } from 'react'

const Copyright = () => {
  const [year, setYear] = useState<number>(2024)

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <p className="text-slate-500 text-sm text-center">
      © {year} Nastaran Poursharif. All rights reserved.
    </p>
  )
}

export default Copyright