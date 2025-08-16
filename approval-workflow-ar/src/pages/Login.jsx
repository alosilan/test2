import React, { useState } from 'react'
import { useStore } from '../lib/store'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = useState('manager@demo.local')
  const [password, setPassword] = useState('password')
  const [err, setErr] = useState('')
  const login = useStore(s=>s.auth.login)
  const navigate = useNavigate()

  const submit = (e)=>{
    e.preventDefault()
    const ok = login(email, password)
    if(!ok){ setErr('بيانات الدخول غير صحيحة'); return }
    navigate('/')
  }

  return (
    <div className="max-w-md mx-auto mt-16 card">
      <h1 className="text-xl font-semibold mb-4">تسجيل الدخول</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <div className="label">الإيميل</div>
          <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
        </div>
        <div>
          <div className="label">كلمة المرور</div>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/>
        </div>
        {err && <div className="text-red-600 text-sm">{err}</div>}
        <button className="btn btn-primary w-full">دخول</button>
      </form>
    </div>
  )
}
