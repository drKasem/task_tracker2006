
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  const company = await prisma.company.create({
    data: {
      name: 'Acme Corp',
    },
  })

  const manager = await prisma.user.create({
    data: {
      email: 'manager@acme.com',
      role: 'MANAGER',
      companyId: company.id,
    },
  })

  const assigner = await prisma.user.create({
    data: {
      email: 'assigner@acme.com',
      role: 'ASSIGNER',
      companyId: company.id,
    },
  })

  const worker = await prisma.user.create({
    data: {
      email: 'worker@acme.com',
      role: 'WORKER',
      companyId: company.id,
    },
  })

  const worker2 = await prisma.user.create({
    data: {
      email: 'worker2@acme.com',
      role: 'WORKER',
      companyId: company.id,
    },
  })

  const project = await prisma.project.create({
    data: {
      name: 'Project Alpha',
      companyId: company.id,
      members: {
        connect: [{ id: assigner.id }, { id: worker.id }],
      },
    },
  })

  await prisma.task.create({
    data: {
      title: 'Task 1',
      status: 'TODO',
      assignerId: assigner.id,
      workerId: worker.id,
      projectId: project.id,
    },
  })

  // Second Company
  const company2 = await prisma.company.create({
      data: {
        name: 'Globex',
      },
    })

  await prisma.user.create({
      data: {
        email: 'manager@globex.com',
        role: 'MANAGER',
        companyId: company2.id,
      },
    })

  console.log({ company, manager, assigner, worker, project })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
