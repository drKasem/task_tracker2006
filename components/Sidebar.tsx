
import React from 'react'
import Link from 'next/link'

export default function Sidebar({ companyId }: { companyId: string }) {
  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <h1 className="text-xl font-bold mb-6">Task Tracker</h1>
      <nav>
        <ul className="space-y-2">
          <li>
            <Link href={`/${companyId}`} className="block hover:bg-gray-700 p-2 rounded">
              Dashboard
            </Link>
          </li>
          {/* Projects will be listed here or in dashboard */}
        </ul>
      </nav>

      {/* User Switcher for Demo */}
       <div className="mt-8 pt-4 border-t border-gray-600">
         <p className="text-sm text-gray-400 mb-2">Dev: Switch User</p>
         <Link href="/" className="text-sm underline">Back to Home</Link>
       </div>
    </aside>
  )
}
