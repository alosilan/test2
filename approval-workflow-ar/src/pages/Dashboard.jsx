import React from 'react'
import { useStore } from '../lib/store'
import { Link } from 'react-router-dom'

function StateBadge({state}){
  const map = {
    DRAFT: 'badge-gray',
    PENDING_SUPERVISOR: 'badge-amber',
    PENDING_MANAGER: 'badge-blue',
    FINAL_APPROVED: 'badge-green',
    REJECTED: 'badge-red'
  }
  const label = {
    DRAFT:'مسودة',
    PENDING_SUPERVISOR:'بانتظار المشرف',
    PENDING_MANAGER:'بانتظار المدير',
    FINAL_APPROVED:'معتمد نهائيًا',
    REJECTED:'مرفوض'
  }[state]
  return <span className={`badge ${map[state]}`}>{label}</span>
}

export default function Dashboard(){
  const user = useStore(s=>s.auth.user)
  const txns = useStore(s=>s.data.transactions)
  const my = user.role==='EMPLOYEE' ? txns.filter(t=>t.creator_id===user.id) :
            user.role==='SUPERVISOR' ? txns.filter(t=>t.assigned_supervisor_id===user.id) :
            txns

  const pending = txns.filter(t=> (user.role==='SUPERVISOR' && t.state==='PENDING_SUPERVISOR') ||
                                   (user.role==='MANAGER' && t.state==='PENDING_MANAGER'))

  const income = txns.filter(t=>t.state==='FINAL_APPROVED' && t.type==='INCOME').reduce((a,b)=>a+Number(b.amount),0)
  const expense = txns.filter(t=>t.state==='FINAL_APPROVED' && t.type==='EXPENSE').reduce((a,b)=>a+Number(b.amount),0)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card"><div className="text-gray-600 text-sm">المعلّقات</div><div className="text-2xl font-bold">{pending.length}</div></div>
      <div className="card"><div className="text-gray-600 text-sm">إجمالي الدخل (معتمد)</div><div className="text-2xl font-bold">{income.toFixed(2)}</div></div>
      <div className="card"><div className="text-gray-600 text-sm">إجمالي المصروف (معتمد)</div><div className="text-2xl font-bold">{expense.toFixed(2)}</div></div>

      <div className="md:col-span-3 card">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold">أحدث المعاملات</div>
          {user.role!=='MANAGER' && <Link className="btn btn-primary" to="/transactions/new">+ إضافة معاملة</Link>}
        </div>
        <table className="table">
          <thead><tr><th>التاريخ</th><th>النوع</th><th>المبلغ</th><th>الوصف</th><th>الحالة</th></tr></thead>
          <tbody>
            {my.slice(-10).reverse().map(t=>(
              <tr key={t.id}>
                <td>{t.txn_date}</td>
                <td>{t.type==='INCOME'?'دخل':t.type==='EXPENSE'?'مصروف':'تحويل'}</td>
                <td>{t.amount}</td>
                <td><Link to={`/transactions/${t.id}`} className="underline">{t.description||'-'}</Link></td>
                <td><StateBadge state={t.state}/></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
