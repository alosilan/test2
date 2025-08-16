import React from 'react'
import { useStore } from '../lib/store'
import { Link } from 'react-router-dom'

export default function Inbox(){
  const user = useStore(s=>s.auth.user)
  const txns = useStore(s=>s.data.transactions)

  const list = txns.filter(t=> (user.role==='SUPERVISOR' && t.state==='PENDING_SUPERVISOR') ||
                                (user.role==='MANAGER' && t.state==='PENDING_MANAGER'))

  return (
    <div className="card">
      <div className="font-semibold mb-3">المعاملات المعلّقة</div>
      <table className="table">
        <thead><tr><th>التاريخ</th><th>النوع</th><th>المبلغ</th><th>الوصف</th><th>منشئها</th></tr></thead>
        <tbody>
          {list.map(t=>(
            <tr key={t.id}>
              <td>{t.txn_date}</td>
              <td>{t.type==='INCOME'?'دخل':t.type==='EXPENSE'?'مصروف':'تحويل'}</td>
              <td>{t.amount}</td>
              <td><Link to={`/transactions/${t.id}`} className="underline">{t.description||'-'}</Link></td>
              <td>{t.creator_name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
