import React, { useState } from 'react'
import { useStore } from '../lib/store'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'

export default function NewTransaction(){
  const user = useStore(s=>s.auth.user)
  const create = useStore(s=>s.data.createTransaction)
  const navigate = useNavigate()

  const [type, setType] = useState('INCOME')
  const [amount, setAmount] = useState('')
  const [desc, setDesc] = useState('')
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))

  const submit = (e)=>{
    e.preventDefault()
    const id = create({ type, amount: Number(amount||0), description: desc, txn_date: date, creator_id: user.id })
    navigate(`/transactions/${id}`)
  }

  return (
    <div className="max-w-lg card">
      <h1 className="text-xl font-semibold mb-4">معاملة جديدة</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <div className="label">نوع المعاملة</div>
          <select className="input" value={type} onChange={e=>setType(e.target.value)}>
            <option value="INCOME">دخل</option>
            <option value="EXPENSE">مصروف</option>
            <option value="TRANSFER">تحويل</option>
          </select>
        </div>
        <div>
          <div className="label">المبلغ</div>
          <input className="input" type="number" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} />
        </div>
        <div>
          <div className="label">الوصف</div>
          <input className="input" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="وصف مختصر"/>
        </div>
        <div>
          <div className="label">تاريخ العملية</div>
          <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </div>
        <button className="btn btn-primary">حفظ المسودة</button>
      </form>
    </div>
  )
}
