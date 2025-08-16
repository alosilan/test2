import React, { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/../lib/store'
import { Pencil, Trash2, Plus, ShieldAlert, Check, X } from 'lucide-react'
import clsx from 'clsx'

const RoleBadge = ({ role }) => {
  const map = {
    ADMIN: 'bg-red-100 text-red-700 border-red-200',
    USER_MANAGER: 'bg-amber-100 text-amber-700 border-amber-200',
    USER: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  return <span className={clsx('px-2 py-1 rounded-full border text-xs font-medium', map[role] || 'bg-gray-100 text-gray-700 border-gray-200')}>{role}</span>
}

const StatusPill = ({ active }) => (
  <span className={clsx('px-2 py-1 rounded-full border text-xs font-medium', active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-600 border-gray-200')}>
    {active ? 'نشط' : 'مُعطّل'}
  </span>
)

const Empty = ({ onCreate }) => (
  <div className="text-center py-20">
    <div className="text-2xl mb-2">لا يوجد مستخدمون</div>
    <div className="text-gray-500 mb-6">ابدأ بإضافة أول مستخدم.</div>
    <button onClick={onCreate} className="inline-flex items-center gap-2 rounded-2xl border shadow px-4 py-2 hover:bg-gray-50">
      <Plus size={18}/> مستخدم جديد
    </button>
  </div>
)

const EditDialog = ({ open, onClose, onSubmit, initial }) => {
  const [name, setName] = useState(initial?.name || '')
  const [email, setEmail] = useState(initial?.email || '')
  const [role, setRole] = useState(initial?.role || 'USER')
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (open) {
      setName(initial?.name || '')
      setEmail(initial?.email || '')
      setRole(initial?.role || 'USER')
    }
  }, [open, initial])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
        <div className="text-lg font-semibold mb-4">{isEdit ? 'تعديل مستخدم' : 'إضافة مستخدم'}</div>
        <div className="grid gap-3">
          <label className="grid gap-1">
            <span className="text-sm text-gray-600">الاسم</span>
            <input className="border rounded-xl px-3 py-2" value={name} onChange={e=>setName(e.target.value)} placeholder="الاسم الكامل"/>
          </label>
          <label className="grid gap-1">
            <span className="text-sm text-gray-600">الإيميل</span>
            <input className="border rounded-xl px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} placeholder="example@mail.com"/>
          </label>
          <label className="grid gap-1">
            <span className="text-sm text-gray-600">الدور</span>
            <select className="border rounded-xl px-3 py-2" value={role} onChange={e=>setRole(e.target.value)}>
              <option value="USER">USER</option>
              <option value="USER_MANAGER">USER_MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 mt-6">
          <button onClick={onClose} className="rounded-xl px-4 py-2 border">إلغاء</button>
          <button onClick={()=>onSubmit({ name, email, role })} className="rounded-xl px-4 py-2 bg-black text-white">حفظ</button>
        </div>
      </div>
    </div>
  )
}

export default function UsersPage() {
  const { users, fetchUsers, addUser, updateUser, deleteUser, toggleActive, currentUser, loading, error } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => { fetchUsers() }, [])

  const data = useMemo(() => {
    const x = q.trim()
    if (!x) return users
    return users.filter(u =>
      (u.name || '').toLowerCase().includes(x.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(x.toLowerCase()) ||
      (u.role || '').toLowerCase().includes(x.toLowerCase())
    )
  }, [users, q])

  const canTouch = (target) => {
    if (currentUser?.role === 'ADMIN') return true
    if (currentUser?.role === 'USER_MANAGER') {
      return target.role !== 'ADMIN'
    }
    return false
  }

  const handleCreate = async (payload) => {
    try {
      await addUser(payload)
      setOpen(false)
      setToast({ type:'success', msg:'تمت إضافة المستخدم' })
    } catch (e) {
      setToast({ type:'error', msg:e.message })
    }
  }

  const handleUpdate = async (id, patch) => {
    try {
      await updateUser(id, patch)
      setOpen(false)
      setEditing(null)
      setToast({ type:'success', msg:'تم حفظ التعديلات' })
    } catch (e) {
      setToast({ type:'error', msg:e.message })
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكد من حذف المستخدم؟')) return
    try {
      await deleteUser(id)
      setToast({ type:'success', msg:'تم حذف المستخدم' })
    } catch (e) {
      setToast({ type:'error', msg:e.message })
    }
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <div className="text-2xl font-semibold">إدارة المستخدمين</div>
          <div className="text-gray-500 text-sm">دورك الحالي: <RoleBadge role={currentUser?.role}/></div>
        </div>
        <div className="flex items-center gap-2">
          <input className="border rounded-2xl px-3 py-2 w-56" placeholder="بحث بالاسم أو الإيميل..." value={q} onChange={e=>setQ(e.target.value)}/>
          <button onClick={()=>{setEditing(null); setOpen(true)}} className="inline-flex items-center gap-2 rounded-2xl border shadow px-4 py-2 hover:bg-gray-50">
            <Plus size={18}/> مستخدم جديد
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-right p-3">الاسم</th>
                <th className="text-right p-3">الإيميل</th>
                <th className="text-right p-3">الدور</th>
                <th className="text-right p-3">الحالة</th>
                <th className="text-right p-3 w-48">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr><td colSpan={5}><Empty onCreate={()=>{setEditing(null); setOpen(true)}}/></td></tr>
              )}
              {data.map(u => (
                <tr key={u.id} className="border-t">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3 text-gray-600">{u.email}</td>
                  <td className="p-3"><RoleBadge role={u.role}/></td>
                  <td className="p-3"><StatusPill active={u.active}/></td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        disabled={!canTouch(u)}
                        onClick={()=>{setEditing(u); setOpen(true)}}
                        className={clsx('inline-flex items-center gap-1 px-3 py-1 rounded-xl border', !canTouch(u) && 'opacity-40 cursor-not-allowed')}
                        title={!canTouch(u) ? 'لا تملك صلاحية تعديل هذا المستخدم' : 'تعديل'}>
                        <Pencil size={16}/> تعديل
                      </button>
                      <button
                        disabled={!canTouch(u)}
                        onClick={()=>handleDelete(u.id)}
                        className={clsx('inline-flex items-center gap-1 px-3 py-1 rounded-xl border', !canTouch(u) && 'opacity-40 cursor-not-allowed')}
                        title={!canTouch(u) ? 'لا تملك صلاحية حذف هذا المستخدم' : 'حذف'}>
                        <Trash2 size={16}/> حذف
                      </button>
                      <button
                        disabled={!canTouch(u)}
                        onClick={()=>toggleActive(u.id).catch(e=>setToast({type:'error', msg:e.message}))}
                        className={clsx('inline-flex items-center gap-1 px-3 py-1 rounded-xl border', !canTouch(u) && 'opacity-40 cursor-not-allowed')}
                        title={!canTouch(u) ? 'لا تملك صلاحية' : (u.active ? 'تعطيل' : 'تفعيل')}>
                        {u.active ? <X size={16}/> : <Check size={16}/> } {u.active ? 'تعطيل' : 'تفعيل'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <EditDialog
          open={open}
          initial={editing}
          onClose={()=>{ setOpen(false); setEditing(null) }}
          onSubmit={(payload)=> editing ? handleUpdate(editing.id, payload) : handleCreate(payload)}
        />
      )}

      {loading && <div className="mt-3 text-sm text-gray-500">...جاري التحميل</div>}
      {error && <div className="mt-3 text-sm text-red-600">{String(error)}</div>}

      {toast && (
        <div className={clsx('fixed bottom-4 left-4 z-50 rounded-xl px-4 py-2 shadow border text-sm', toast.type==='error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200')}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}