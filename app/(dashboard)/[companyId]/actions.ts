
'use server'

import { getCompanyTasks } from '@/app/actions'
import { stringify } from 'csv-stringify/sync'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'

export async function downloadCsv(companyId: string) {
  // Security Check: Verify user belongs to company
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) throw new Error('Unauthorized')

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.companyId !== companyId) {
      throw new Error('Unauthorized')
  }

  const tasks = await getCompanyTasks(companyId)

  const data = tasks.map(t => ({
    id: t.id,
    title: t.title,
    status: t.status,
    assigner: t.assigner?.email,
    worker: t.worker?.email,
    project: t.project?.name
  }))

  return stringify(data, { header: true })
}
