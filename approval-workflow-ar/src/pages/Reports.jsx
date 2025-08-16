import React, { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts'

export default function Reports(){
  const txns = useStore(s=>s.data.transactions)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const filtered = useMemo(()=>{
    return txns.filter(t=>{
      if(t.state!=='FINAL_APPROVED') return false
      if(from && t.txn_date < from) return false
      if(to && t.txn_date > to) return false
      return true
    })
  }, [txns, from, to])

  const totals = useMemo(()=>{
    const income = filtered.filter(t=>t.type==='INCOME').reduce((a,b)=>a+Number(b.amount),0)
    const expense = filtered.filter(t=>t.type==='EXPENSE').reduce((a,b)=>a+Number(b.amount),0)
    return { income, expense, net: income - expense }
  }, [filtered])

  const byDate = useMemo(()=>{
    const map = {}
    filtered.forEach(t=>{
      map[t.txn_date] ||= { date: t.txn_date, income:0, expense:0 }
      map[t.txn_date][t.type==='INCOME'?'income':'expense'] += Number(t.amount)
    })
    return Object.values(map).sort((a,b)=>a.date.localeCompare(b.date))
  }, [filtered])

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-semibold mb-3">الفترة</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div><div className="label">من تاريخ</div><input className="input" type="date" value={from} onChange={e=>setFrom(e.target.value)}/></div>
          <div><div className="label">إلى تاريخ</div><input className="input" type="date" value={to} onChange={e=>setTo(e.target.value)}/></div>
          <div className="grid grid-cols-3 gap-3">
            <div className="card"><div className="text-xs text-gray-500">الدخل</div><div className="text-lg font-bold">{totals.income.toFixed(2)}</div></div>
            <div className="card"><div className="text-xs text-gray-500">المصروف</div><div className="text-lg font-bold">{totals.expense.toFixed(2)}</div></div>
            <div className="card"><div className="text-xs text-gray-500">الصافي</div><div className="text-lg font-bold">{totals.net.toFixed(2)}</div></div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-3">اتجاهات التدفق النقدي</div>
        <div style={{width:'100%', height:300}}>
          <ResponsiveContainer>
            <LineChart data={byDate}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="income" />
              <Line type="monotone" dataKey="expense" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-3">إجمالي الدخل مقابل المصروف</div>
        <div style={{width:'100%', height:300}}>
          <ResponsiveContainer>
            <BarChart data={[{ name:'الإجمالي', income: totals.income, expense: totals.expense }]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="income" />
              <Bar dataKey="expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
