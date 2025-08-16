import { create } from 'zustand'

const API_BASE = 'http://localhost:3001'

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'API Error')
  }
  return res.json()
}

export const useStore = create((set, get) => ({
  users: [],
  currentUser: { id: 2, name: 'Mona Manager', role: 'USER_MANAGER' }, // افتراضيًا داخل الجلسة
  loading: false,
  error: null,

  // تحميل المستخدمين
  fetchUsers: async () => {
    set({ loading: true, error: null })
    try {
      const users = await api('/users')
      set({ users, loading: false })
    } catch (e) {
      set({ error: e.message, loading: false })
    }
  },

  // إضافة مستخدم
  addUser: async (payload) => {
    const actor = get().currentUser
    if (actor?.role === 'USER_MANAGER' && payload.role === 'ADMIN') {
      throw new Error('User Manager لا يمكنه إنشاء مستخدم بدور ADMIN')
    }
    const newUser = await api('/users', { method: 'POST', body: { ...payload, active: true } })
    set({ users: [...get().users, newUser] })
    return newUser
  },

  // تحديث مستخدم
  updateUser: async (id, patch) => {
    const actor = get().currentUser
    const target = get().users.find(u => u.id === id)
    if (!target) throw new Error('المستخدم غير موجود')

    // قيود الأمان
    if (actor?.role === 'USER_MANAGER' && (target.role === 'ADMIN' || patch.role === 'ADMIN')) {
      throw new Error('User Manager لا يمكنه تعديل ADMIN أو ترقيته إلى ADMIN')
    }

    const updated = await api(`/users/${id}`, { method: 'PATCH', body: patch })
    set({ users: get().users.map(u => (u.id === id ? updated : u)) })
    return updated
  },

  // حذف مستخدم
  deleteUser: async (id) => {
    const actor = get().currentUser
    const target = get().users.find(u => u.id === id)
    if (!target) throw new Error('المستخدم غير موجود')
    if (actor?.role === 'USER_MANAGER' && target.role === 'ADMIN') {
      throw new Error('User Manager لا يمكنه حذف ADMIN')
    }
    await api(`/users/${id}`, { method: 'DELETE' })
    set({ users: get().users.filter(u => u.id !== id) })
  },

  // تفعيل/تعطيل
  toggleActive: async (id) => {
    const user = get().users.find(u => u.id === id)
    if (!user) throw new Error('المستخدم غير موجود')
    return get().updateUser(id, { active: !user.active })
  },
}))