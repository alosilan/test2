import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import clsx from 'clsx'
import { BarChart3, CheckCircle2, Inbox, UsersRound, FileText, LogOut } from 'lucide-react'

export default function AppLayout(){
  const user = useStore(s=>s.auth.user)
  const logout = useStore(s=>s.auth.logout)
  const navigate = useNavigate()

  const menu = [
    { to:'/', label:'لوحة المعلومات', icon: BarChart3, roles:['EMPLOYEE','SUPERVISOR','MANAGER'] },
    { to:'/transactions/new', label:'معاملة جديدة', icon: CheckCircle2, roles:['EMPLOYEE','SUPERVISOR'] },
    { to:'/inbox', label:'المعلّقات', icon: Inbox, roles:['SUPERVISOR','MANAGER'] },
    { to:'/users', label:'المستخدمون', icon: UsersRound, roles:['SUPERVISOR','MANAGER'] },
    { to:'/reports', label:'التقارير', icon: FileText, roles:['MANAGER'] },
  ].filter(i=>i.roles.includes(user?.role))

  return (
    <div>
      <header className="border-b">
        <div className="container-page flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-brand-700 to-indigo-600">نظام الموافقات</div>
            <nav className="flex items-center gap-1">
              {menu.map(item=>{
                const Icon = item.icon
                return (
                  <NavLink key={item.to} to={item.to} className={({isActive})=>clsx('navlink flex items-center gap-2', isActive && 'bg-white')}>
                    <Icon size={18}/><span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-600">
              مرحبًا، <span className="font-semibold">{user?.name}</span> ({user?.role})
            </div>
            <button className="btn btn-ghost flex items-center gap-2" onClick={()=>{logout(); navigate('/login')}}><LogOut size={16}/>تسجيل الخروج</button>
          </div>
        </div>
      </header>
      <div className="container-page">
        <div className="hero mb-6">
          <div className="text-lg">سير العمل: موظف → مشرف → مدير</div>
          <div className="opacity-90 text-sm">نظام فخم بمظهر حديث، بطاقات زجاجية، وتدرجات ألوان.</div>
        </div>
        <Outlet/>
      </div>
    </div>
  )
}
