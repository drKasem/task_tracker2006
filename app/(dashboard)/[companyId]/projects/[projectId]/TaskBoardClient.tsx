
'use client'

import { useState } from 'react'
import { updateTaskStatus, createTask } from '@/app/actions'

type Task = {
  id: string
  title: string
  status: string // "TODO" | "IN_PROGRESS" | "RESOLVED"
  workerId: string | null
  assignerId: string
}

type User = {
  id: string
  email: string
  role: string
}

type Project = {
  id: string
  tasks: Task[]
  members: User[]
}

export default function TaskBoardClient({ project, user }: { project: Project, user: User }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Columns
  const columns = ['TODO', 'IN_PROGRESS', 'RESOLVED']

  return (
    <div>
      {/* Assigner Controls */}
      {user.role === 'ASSIGNER' && (
        <div className="mb-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            New Task
          </button>
        </div>
      )}

      {/* Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map(status => (
          <div key={status} className="bg-gray-200 p-4 rounded min-h-[200px]">
            <h3 className="font-bold mb-4 text-center">{status}</h3>
            <div className="space-y-2">
              {project.tasks.filter(t => t.status === status).map(task => (
                <div key={task.id} className="bg-white p-3 rounded shadow">
                  <p className="font-medium">{task.title}</p>

                  {/* Worker Controls */}
                  {user.role === 'WORKER' && task.workerId === user.id && (
                    <div className="mt-2">
                      <select
                        value={task.status}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                        className="w-full border p-1 rounded text-sm"
                      >
                         <option value="TODO">TODO</option>
                         <option value="IN_PROGRESS">IN_PROGRESS</option>
                         <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>
                  )}

                  {/* Assigner View / Other View */}
                  <div className="text-xs text-gray-500 mt-2">
                     Assigner: {task.assignerId === user.id ? 'You' : '...'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* New Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create New Task</h2>
            <form action={async (formData) => {
                await createTask(formData)
                setIsModalOpen(false)
            }}>
              <input type="hidden" name="projectId" value={project.id} />
              <input type="hidden" name="assignerId" value={user.id} />

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Title</label>
                <input name="title" required className="w-full border p-2 rounded" />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Assign to (Worker)</label>
                <select name="workerId" className="w-full border p-2 rounded">
                  <option value="">Unassigned</option>
                  {project.members.filter(m => m.role === 'WORKER').map(m => (
                    <option key={m.id} value={m.id}>{m.email}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
