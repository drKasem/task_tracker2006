
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import prisma from '../lib/prisma'
import { getCompany, getCompanyTasks, createTask, updateTaskStatus } from '../app/actions'

// Mock next/cache
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

describe('Server Actions', () => {
  let companyId: string
  let projectId: string
  let assignerId: string
  let workerId: string

  beforeAll(async () => {
    // Create test data
    const company = await prisma.company.create({
      data: { name: 'Test Company' }
    })
    companyId = company.id

    const assigner = await prisma.user.create({
      data: { email: 'test_assigner@test.com', role: 'ASSIGNER', companyId }
    })
    assignerId = assigner.id

    const worker = await prisma.user.create({
      data: { email: 'test_worker@test.com', role: 'WORKER', companyId }
    })
    workerId = worker.id

    const project = await prisma.project.create({
      data: { name: 'Test Project', companyId }
    })
    projectId = project.id
  })

  afterAll(async () => {
    // Cleanup
    await prisma.task.deleteMany({ where: { project: { companyId } } })
    await prisma.project.deleteMany({ where: { companyId } })
    await prisma.user.deleteMany({ where: { companyId } })
    await prisma.company.deleteMany({ where: { id: companyId } })
  })

  it('should fetch company details', async () => {
    const company = await getCompany(companyId)
    expect(company).toBeDefined()
    expect(company?.name).toBe('Test Company')
  })

  it('should create a task', async () => {
    const formData = new FormData()
    formData.append('title', 'Test Task')
    formData.append('projectId', projectId)
    formData.append('assignerId', assignerId)
    formData.append('workerId', workerId)

    await createTask(formData)

    const tasks = await getCompanyTasks(companyId)
    expect(tasks).toHaveLength(1)
    expect(tasks[0].title).toBe('Test Task')
    expect(tasks[0].workerId).toBe(workerId)
  })

  it('should update task status', async () => {
    const tasks = await getCompanyTasks(companyId)
    const taskId = tasks[0].id

    await updateTaskStatus(taskId, 'IN_PROGRESS')

    const updatedTask = await prisma.task.findUnique({ where: { id: taskId } })
    expect(updatedTask?.status).toBe('IN_PROGRESS')
  })
})
