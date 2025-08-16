import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../lib/store'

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

export default function TransactionDetail(){
  const { id } = useParams()
  const { user } = useStore(s=>s.auth)
  const data = useStore(s=>s.data)
  const tx = data.transactions.find(t=>t.id===id)
  const [edit, setEdit] = useState(tx ? { description: tx.description || '', amount: tx.amount || 0, type: tx.type || 'INCOME', txn_date: tx.txn_date || '' } : { })
  const [comment, setComment] = useState('')

  if(!tx) return <div className="card">المعاملة غير موجودة</div>

  const canEditDraft = tx.state==='DRAFT' && tx.creator_id===user.id
  const isSupervisor = user.role==='SUPERVISOR'
  const isManager = user.role==='MANAGER'

  const doSubmit = ()=> data.submitTransaction(tx.id)
  const doApprove = ()=> data.approveTransaction(tx.id, user.role)
  const doReject = ()=> { if(!comment) return; data.rejectTransaction(tx.id, user.role, comment); setComment('') }
  const doComment = ()=> { if(!comment) return; data.addComment(tx.id, comment); setComment('') }
  const doSave = ()=> data.editTransaction(tx.id, edit)
  const doLock = ()=> data.lockTransaction(tx.id)
  const doRevise = ()=> data.reviseRejectedToDraft(tx.id, user.id)

  const comments = data.comments.filter(c=>c.txn_id===tx.id)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 card">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold">تفاصيل المعاملة</div>
          <StateBadge state={tx.state}/>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><div className="text-gray-500">النوع</div><div>{tx.type==='INCOME'?'دخل':tx.type==='EXPENSE'?'مصروف':'تحويل'}</div></div>
          <div><div className="text-gray-500">المبلغ</div><div>{tx.amount}</div></div>
          <div><div className="text-gray-500">التاريخ</div><div>{tx.txn_date}</div></div>
          <div><div className="text-gray-500">المنشئ</div><div>{tx.creator_name}</div></div>
        </div>

        <div className="mt-3">
          <div className="text-gray-500 text-sm mb-1">الوصف</div>
          {(canEditDraft || isSupervisor || isManager) ? (
            <textarea className="input h-28" value={edit.description} onChange={e=>setEdit({...edit, description:e.target.value})}/>
          ) : (<div>{tx.description || '-'}</div>)}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <div className="label">المبلغ</div>
            {(canEditDraft || isSupervisor || isManager)
              ? <input className="input" type="number" value={edit.amount} onChange={e=>setEdit({...edit, amount:Number(e.target.value)})}/>
              : <div>{tx.amount}</div>
            }
          </div>
          <div>
            <div className="label">النوع</div>
            {(canEditDraft || isSupervisor || isManager)
              ? <select className="input" value={edit.type} onChange={e=>setEdit({...edit, type:e.target.value})}>
                  <option value="INCOME">دخل</option>
                  <option value="EXPENSE">مصروف</option>
                  <option value="TRANSFER">تحويل</option>
                </select>
              : <div>{tx.type==='INCOME'?'دخل':tx.type==='EXPENSE'?'مصروف':'تحويل'}</div>
            }
          </div>
          <div>
            <div className="label">تاريخ العملية</div>
            {(canEditDraft || isSupervisor || isManager)
              ? <input className="input" type="date" value={edit.txn_date} onChange={e=>setEdit({...edit, txn_date:e.target.value})}/>
              : <div>{tx.txn_date}</div>
            }
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {canEditDraft && <button className="btn btn-primary" onClick={doSave}>حفظ</button>}
          {canEditDraft && <button className="btn btn-primary" onClick={doSubmit}>إرسال للمشرف</button>}
          {isSupervisor && tx.state==='PENDING_SUPERVISOR' && <button className="btn btn-primary" onClick={doApprove}>اعتماد وإرسال للمدير</button>}
          {isManager && tx.state==='PENDING_MANAGER' && <button className="btn btn-primary" onClick={doApprove}>اعتماد نهائي</button>}
          {isManager && tx.state==='FINAL_APPROVED' && !tx.final_locked && <button className="btn btn-primary" onClick={doLock}>قفل السجل</button>}
          {(isSupervisor && tx.state==='PENDING_SUPERVISOR') || (isManager && tx.state==='PENDING_MANAGER') ? (
            <button className="btn btn-danger" onClick={doReject}>رفض مع تعليق</button>
          ): null}
          {tx.state==='REJECTED' && <button className="btn btn-ghost" onClick={doRevise}>إرجاع للمسودة (وفق السياسة)</button>}
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">التعليقات</div>
        <div className="space-y-2">
          {comments.map(c=>(
            <div key={c.id} className="border rounded-xl p-2 bg-white/60">
              <div className="text-xs text-gray-500">{c.role} • {new Date(c.created_at).toLocaleString()}</div>
              <div className="text-sm">{c.body}</div>
            </div>
          ))}
          <div className="mt-2">
            <textarea className="input h-24" placeholder="أضف تعليقًا للمراجعة..." value={comment} onChange={e=>setComment(e.target.value)}></textarea>
            <button className="btn btn-primary mt-2" onClick={doComment}>إضافة تعليق</button>
          </div>
        </div>
      </div>
    </div>
  )
}
