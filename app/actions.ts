
'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Mock Auth - ideally this would come from headers or session
// For now we will allow passing userId or simulate it.
// I'll create a helper to get current user, which defaults to the manager for now.
// Later I will add a way to switch users.

export async function getCompany(companyId: string) {
  return await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      projects: true,
      users: true,
    }
  })
}

export async function getCompanyTasks(companyId: string) {
  // Verify company exists
  const company = await prisma.company.findUnique({ where: { id: companyId } })
  if (!company) throw new Error('Company not found')

  // Get all tasks for all projects in the company
  return await prisma.task.findMany({
    where: {
      project: {
        companyId: companyId
      }
    },
    include: {
      assigner: true,
      worker: true,
      project: true
    }
  })
}

export async function getProject(projectId: string) {
  return await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      tasks: {
        include: {
          worker: true,
          assigner: true,
        }
      },
      members: true,
    }
  })
}

export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  const projectId = formData.get('projectId') as string
  const assignerId = formData.get('assignerId') as string
  const workerId = formData.get('workerId') as string // Optional

  if (!title || !projectId || !assignerId) {
    throw new Error('Missing fields')
  }

  await prisma.task.create({
    data: {
      title,
      projectId,
      assignerId,
      workerId: workerId || undefined,
      status: 'TODO'
    }
  })

  revalidatePath(`/`) // Revalidate broadly for now
}

export async function updateTaskStatus(taskId: string, status: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: { status }
  })
  revalidatePath(`/`)
}

export async function getUsers(companyId: string) {
    return await prisma.user.findMany({
        where: { companyId }
    })
}
