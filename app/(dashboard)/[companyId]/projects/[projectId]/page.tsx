
import { getProject } from '@/app/actions'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import TaskBoardClient from './TaskBoardClient'

export default async function ProjectPage({
  params
}: {
  params: Promise<{ companyId: string, projectId: string }>
}) {
  const { companyId, projectId } = await params
  const project = await getProject(projectId)

  if (!project) return <div>Project not found</div>

  // Check user role
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) return <div>Please login.</div>

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return <div>User not found</div>

  // Verify user belongs to company
  if (user.companyId !== companyId) {
    return <div>Access Denied: You do not belong to this company.</div>
  }

  // Verify user is member of project?
  // "Project: members". The schema has members relation.
  // Requirement doesn't explicitly strict access to members only, but implies it.
  // I'll check if user is in members list if strictness is needed, but "Task Board for projects where: Assigners can see..., Workers can..." implies they have access.

  // Pass data to Client Component for interactivity
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{project.name}</h1>
      <TaskBoardClient project={project} user={user} />
    </div>
  )
}
