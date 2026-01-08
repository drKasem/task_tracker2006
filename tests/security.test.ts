
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import prisma from '../lib/prisma'
import { downloadCsv } from '../app/(dashboard)/[companyId]/actions'

// Mock cookies
vi.mock('next/headers', () => ({
  cookies: () => ({
    get: (key: string) => {
        if (key === 'userId') return { value: global.testUserId }
        return undefined
    }
  })
}))

// Mock next/cache
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

// Global var for test user id
declare global {
    var testUserId: string | undefined
}

describe('Security Checks', () => {
  let company1Id: string
  let company2Id: string
  let user1Id: string
  let user2Id: string

  beforeAll(async () => {
    const c1 = await prisma.company.create({ data: { name: 'C1' } })
    company1Id = c1.id
    const c2 = await prisma.company.create({ data: { name: 'C2' } })
    company2Id = c2.id

    const u1 = await prisma.user.create({ data: { email: 'u1@c1.com', role: 'MANAGER', companyId: company1Id } })
    user1Id = u1.id
    const u2 = await prisma.user.create({ data: { email: 'u2@c2.com', role: 'MANAGER', companyId: company2Id } })
    user2Id = u2.id
  })

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [user1Id, user2Id] } } })
    await prisma.company.deleteMany({ where: { id: { in: [company1Id, company2Id] } } })
  })

  it('should allow user to download csv of own company', async () => {
    global.testUserId = user1Id
    await expect(downloadCsv(company1Id)).resolves.toBeDefined()
  })

  it('should DENY user from downloading csv of other company', async () => {
    global.testUserId = user1Id
    await expect(downloadCsv(company2Id)).rejects.toThrow('Unauthorized')
  })
})
