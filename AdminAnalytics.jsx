import { useState, useEffect } from 'react'
import './AdminAnalytics.css'

function parseDate(d){
  if (!d) return null
  const t = Date.parse(d)
  return isNaN(t) ? null : new Date(t)
}

function generateSampleActivity(users){
  // add a lastActive random date in last 60 days for demo
  const now = Date.now()
  return users.map(u => ({
    ...u,
    lastActive: new Date(now - Math.floor(Math.random()*60*24*3600*1000)).toISOString()
  }))
}

function bucketByPeriod(users, period){
  const now = new Date()
  const buckets = {}
  const days = period === 'day' ? 1 : period === 'week' ? 7 : 30
  for(let i=0;i<days;i++){
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()-i)
    const key = d.toISOString().slice(0,10)
    buckets[key]=0
  }

  users.forEach(u => {
    const d = parseDate(u.lastActive || u.lastLogin || u.createdAt)
    if (!d) return
    const key = d.toISOString().slice(0,10)
    if (key in buckets) buckets[key]++
  })

  // return array oldest->newest
  return Object.keys(buckets).reverse().map(k => ({ date:k, count: buckets[k] }))
}

function countActive(users, period){
  const now = Date.now()
  let cutoff = now - 24*3600*1000
  if (period==='week') cutoff = now - 7*24*3600*1000
  if (period==='month') cutoff = now - 30*24*3600*1000

  let active=0, total=users.length
  users.forEach(u=>{
    const d = parseDate(u.lastActive || u.lastLogin || u.createdAt)
    if (d && d.getTime() >= cutoff) active++
  })
  return { active, inactive: total-active, total }
}

function PieChart({active, inactive}){
  const total = active+inactive || 1
  const a = (active/total)*100
  const b = 100-a
  const radius = 50
  const circ = 2*Math.PI*radius
  const dashA = (a/100)*circ
  return (
    <svg width="140" height="140" viewBox="0 0 140 140" className="chart-pie">
      <g transform="translate(70,70)">
        <circle r={radius} fill="#fff8" />
        <circle r={radius} cx="0" cy="0" fill="transparent" stroke="#67a4ff" strokeWidth="20" strokeDasharray={`${dashA} ${circ-dashA}`} strokeLinecap="round" transform="rotate(-90)" />
        <circle r={radius-10} fill="white" />
        <text x="0" y="6" textAnchor="middle" fontSize="14" fontWeight="700">{Math.round((active/total)*100)}%</text>
      </g>
    </svg>
  )
}

function BarChart({data}){
  const max = Math.max(...data.map(d=>d.count),1)
  return (
    <svg className="chart-bar" viewBox={`0 0 ${data.length*30} 120`} preserveAspectRatio="none">
      {data.map((d,i)=>{
        const h = (d.count/max)*80 + 8
        return (
          <g key={d.date} transform={`translate(${i*30+6},0)`}> 
            <rect x={0} y={100-h} width={18} height={h} rx={4} className="bar-rect" />
            <text x={9} y={116} textAnchor="middle" fontSize="8">{d.date.slice(5)}</text>
          </g>
        )
      })}
    </svg>
  )
}

export default function AdminAnalytics(){
  const [users, setUsers] = useState([])
  const [period, setPeriod] = useState('week')
  const [data, setData] = useState([])
  const [summary, setSummary] = useState({active:0,inactive:0,total:0})

  useEffect(()=>{
    const u = JSON.parse(localStorage.getItem('users') || '[]')
    setUsers(u)
  }, [])

  useEffect(()=>{
    const arr = bucketByPeriod(users, period)
    setData(arr)
    setSummary(countActive(users, period))
  }, [users, period])

  const simulate = ()=>{
    const u = JSON.parse(localStorage.getItem('users') || '[]')
    if (u.length===0){
      alert('No users in system to simulate. Create users first.')
      return
    }
    const updated = generateSampleActivity(u)
    localStorage.setItem('users', JSON.stringify(updated))
    setUsers(updated)
  }

  return (
    <div className="admin-analytics">
      <div className="analytics-header">
        <h3>User Activity</h3>
        <div className="analytics-controls">
          <select value={period} onChange={e=>setPeriod(e.target.value)}>
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
          </select>
          <button onClick={simulate} className="apply-btn">Simulate Activity</button>
        </div>
      </div>

      <div className="analytics-body">
        <div className="analytics-left">
          <div className="summary-card">
            <h4>Active ({period})</h4>
            <div className="summary-values">
              <div className="big">{summary.active}</div>
              <div className="small">of {summary.total} users</div>
            </div>
          </div>
          <div className="chart-pair">
            <PieChart active={summary.active} inactive={summary.inactive} />
            <div className="legend">
              <div><span className="dot dot-active"/> Active</div>
              <div><span className="dot dot-inactive"/> Inactive</div>
            </div>
          </div>
        </div>
        <div className="analytics-right">
          <h4>Activity over time</h4>
          <div className="bar-wrap">
            <BarChart data={data} />
          </div>
        </div>
      </div>
    </div>
  )
}
