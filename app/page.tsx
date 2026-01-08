
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

async function login(formData: FormData) {
  'use server'
  const userId = formData.get('userId') as string
  const cookieStore = await cookies()
  cookieStore.set('userId', userId)

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user) {
      redirect(`/${user.companyId}`)
  }
}

export default async function Home() {
  const users = await prisma.user.findMany({
    include: { company: true }
  })

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">Login (Dev)</h1>
        <p className="mb-4 text-gray-600 text-center">Select a user to simulate login.</p>

        <form action={login} className="space-y-3">
          {users.map(user => (
            <button
              key={user.id}
              name="userId"
              value={user.id}
              className="w-full p-3 text-left border rounded hover:bg-gray-50 flex justify-between items-center group"
            >
              <div>
                <div className="font-bold">{user.role}</div>
                <div className="text-sm text-gray-500">{user.email}</div>
              </div>
              <div className="text-xs bg-gray-200 px-2 py-1 rounded group-hover:bg-gray-300">
                {user.company.name}
              </div>
            </button>
          ))}
        </form>
      </div>
    </div>
  )
}
