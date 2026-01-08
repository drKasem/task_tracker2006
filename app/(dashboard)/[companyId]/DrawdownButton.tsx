
'use client'

import { downloadCsv } from './actions'

export default function DrawdownButton({ companyId }: { companyId: string }) {
  const handleDownload = async () => {
    // We can't trigger a download directly from a Server Action return without a roundtrip trick or opening a new tab.
    // Easiest is to call a server action that returns the CSV string, then blob it here.
    const csvData = await downloadCsv(companyId)
    const blob = new Blob([csvData], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tasks-${companyId}.csv`
    a.click()
  }

  return (
    <button
      onClick={handleDownload}
      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
    >
      Drawdown (CSV Export)
    </button>
  )
}
