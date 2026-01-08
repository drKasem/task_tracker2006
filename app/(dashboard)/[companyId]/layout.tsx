
import React from 'react'
import Sidebar from '@/components/Sidebar'
import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function CompanyLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ companyId: string }>
}) {
  const { companyId } = await params

  // Basic validation that company exists
  const company = await prisma.company.findUnique({
    where: { id: companyId }
  })

  if (!company) {
    return <div>Company not found</div>
  }

  // Security Check: Ensure user belongs to this company
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) {
     return <div>Please login first.</div>
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user || user.companyId !== companyId) {
      return <div>Access Denied: You do not belong to this company.</div>
  }

  return (
    <div className="flex">
      <Sidebar companyId={companyId} />
      <main className="flex-1 p-8 bg-gray-100 min-h-screen">
        {children}
      </main>
    </div>
  )
}
