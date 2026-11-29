import React, { useMemo, useState } from 'react'
import Papa from 'papaparse'

const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(n||0))
const statusLabel = s => String(s||'').toLowerCase().replace(/[^a-z]/g,'')
const sampleRows = [
  {type:'Shipment',total:1000,taxable:900,gst:100},
  {type:'Refund',total:-250,taxable:-225,gst:-25},
  {type:'Cancel',total:0,taxable:0,gst:0}
]

function Metric({label,value,sub}) { return <div className="metric"><span>{label}</span><strong>{value}</strong><small>{sub}</small></div> }
function UploadCard({title,subtitle,file,onFile,rows}) {
 return <div className="upload-card">
  <div className="upload-head"><div><h3>{title}</h3><p>{subtitle}</p></div><span className={file?'pill good':'pill'}>{file?'Uploaded':'Awaiting file'}</span></div>
  <label className="dropzone"><input type="file" accept=".csv,.txt" onChange={e=>onFile(e.target.files?.[0])}/><span className="upload-icon">↥</span><b>{file?file.name:'Choose CSV file'}</b><small>Click to browse · CSV only</small></label>
  {rows && <div className="file-summary">{rows.length.toLocaleString()} data rows detected</div>}
 </div>
}

export default function App(){
 const [b2b,setB2b]=useState(null),[b2c,setB2c]=useState(null)
 const [b2bRows,setB2bRows]=useState([]),[b2cRows,setB2cRows]=useState([])
 const [active,setActive]=useState('Overview'),[message,setMessage]=useState('')
 const [search,setSearch]=useState('')
 const [routeRows,setRouteRows]=useState([])
 const readFile=(file,setFile,setRows)=>{
  if(!file)return
  setFile(file); setMessage('')
  Papa.parse(file,{header:true,skipEmptyLines:true,complete:result=>{
   setRows(result.data); setMessage(`${file.name} loaded: ${result.data.length.toLocaleString()} rows`)
  },error:err=>setMessage(`CSV read error: ${err.message}`)})
 }
 const allRows=[...b2bRows,...b2cRows]
 const fields=allRows.length?Object.keys(allRows[0]):[]
 const findField=(patterns)=>fields.find(f=>patterns.some(p=>p.test(f)))
 const totals=useMemo(()=>{
  const countType=(rows,patterns)=>rows.filter(r=>patterns.some(p=>p.test(statusLabel(Object.values(r).join(' '))))).length
  const shipment=countType(allRows,[/shipment/]), refund=countType(allRows,[/refund/]), cancel=countType(allRows,[/cancel/]), replacement=countType(allRows,[/freereplacement/])
  return {rows:allRows.length,shipment,refund,cancel,replacement}
 },[allRows])
 const filtered=allRows.filter(r=>!search||Object.values(r).join(' ').toLowerCase().includes(search.toLowerCase())).slice(0,100)
 const nav=['Overview','MTR Upload & Analysis','Warehouse Routing','Voucher Allocation','Exports','Settings']
 const navIcons=['▦','⇧','⌖','₹','⇩','⚙']
 return <div className="app-shell">
  <aside className="sidebar">
   <div className="brand"><div className="brand-mark">Z</div><div><b>Zennovate</b><small>AMAZON FINANCE SUITE</small></div></div>
   <div className="workspace"><span className="dot"></span> Amazon Seller Workspace <span className="chevron">⌄</span></div>
   <div className="nav-label">WORKSPACE</div>
   {nav.map((n,i)=><button key={n} className={`nav-item ${active===n?'active':''}`} onClick={()=>setActive(n)}><span>{navIcons[i]}</span>{n}</button>)}
   <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">PF</div><div><b>Finance Workspace</b><small>Local processing mode</small></div></div><p className="privacy-note">Files are processed in this browser. Do not upload files to public repositories.</p></div>
  </aside>
  <main className="main">
   <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> {active}</div><div className="top-actions"><span className="local-badge">● LOCAL DATA</span><button className="help-btn">Help</button></div></header>
   <div className="page">
    <div className="page-heading"><div><div className="eyebrow">AMAZON INDIA · FINANCE OPERATIONS</div><h1>{active}</h1><p>Import, analyze, route and prepare Amazon MTR transactions for accounting.</p></div><div className="period-tag">Financial data · CSV</div></div>
    {active==='Overview' && <>
     <div className="metrics-grid">
      <Metric label="ROWS IMPORTED" value={totals.rows.toLocaleString()} sub="Across uploaded MTR files"/>
      <Metric label="SHIPMENT ROWS" value={totals.shipment.toLocaleString()} sub="Detected by transaction type"/>
      <Metric label="REFUND ROWS" value={totals.refund.toLocaleString()} sub="Potential credit-note transactions"/>
      <Metric label="EXCEPTIONS" value={totals.cancel.toLocaleString()} sub="Cancelled rows · review later"/>
     </div>
     <div className="section-grid"><div className="panel"><div className="panel-title"><div><h2>Start an MTR import</h2><p>Upload your Amazon settlement transaction reports (MTR CSV).</p></div><span className="tag">STEP 01</span></div><div className="upload-grid"><UploadCard title="B2B MTR" subtitle="Business transactions" file={b2b} onFile={f=>readFile(f,setB2b,setB2bRows)} rows={b2bRows}/><UploadCard title="B2C MTR" subtitle="Consumer transactions" file={b2c} onFile={f=>readFile(f,setB2c,setB2cRows)} rows={b2cRows}/></div>{message&&<div className="notice">{message}</div>}<button className="primary" onClick={()=>setActive('MTR Upload & Analysis')}>Open MTR Analysis →</button></div>
     <div className="panel side-panel"><h2>Workflow</h2><p>Designed for your multi-GSTIN Amazon workflow.</p>{['Upload B2B + B2C MTR files','Analyze transaction types & tax values','Route by warehouse prefix and GSTIN','Allocate Sales / Credit Note vouchers','Review & export for TallyPrime'].map((s,i)=><div className="workflow" key={s}><span className={`step ${i===0?'current':''}`}>{i+1}</span><div>{s}<small>{i===0?'Ready to begin':i===1?'Next stage':'Planned module'}</small></div></div>)}</div></div>
    </>}
    {active==='MTR Upload & Analysis'&&<div className="panel"><h2>Upload and analyze MTR</h2><p>Upload files above from Overview, then review imported rows here. Analysis is currently a starter implementation; transaction-field mapping and tax calculations will be developed next.</p><div className="metrics-grid compact"><Metric label="B2B ROWS" value={b2bRows.length.toLocaleString()} sub={b2b?.name||'No file'}/><Metric label="B2C ROWS" value={b2cRows.length.toLocaleString()} sub={b2c?.name||'No file'}/><Metric label="TOTAL ROWS" value={allRows.length.toLocaleString()} sub="Combined import"/></div><input className="search" placeholder="Search imported rows..." value={search} onChange={e=>setSearch(e.target.value)}/>{allRows.length>0&&<div className="table-wrap"><table><thead><tr>{fields.slice(0,7).map(f=><th key={f}>{f}</th>)}</tr></thead><tbody>{filtered.map((r,i)=><tr key={i}>{fields.slice(0,7).map(f=><td key={f}>{String(r[f]??'').slice(0,100)}</td>)}</tr>)}</tbody></table><div className="table-footer">Showing up to 100 rows · {allRows.length} imported</div></div>}</div>}
    {active==='Warehouse Routing'&&<div className="panel"><h2>Warehouse routing</h2><p>Routing rules will use fulfillment-center prefixes, GSTIN state validation and configured company mappings. Unknown prefixes will remain unallocated—not automatically assigned to Kashmir.</p><div className="rule-grid">{[['IN','Jammu & Kashmir','01'],['DED4 / DEL4 / DEL5','Haryana','06'],['LK / LKO1','Uttar Pradesh','09'],['CCX1 / CCX2','West Bengal','19'],['BOM / BOM5 / BOM7 / PNQ','Maharashtra','27']].map(([prefix,state,gstin])=><div className="rule" key={prefix}><b>{prefix}</b><span>{state}</span><small>GST state code {gstin}</small></div>)}</div><p className="notice">Prefix mappings are provisional configuration and must be confirmed against your actual Amazon report and registered GSTINs before accounting allocation.</p></div>}
    {active==='Voucher Allocation'&&<div className="panel"><h2>Voucher Allocation</h2><p>Planned: company-wise Sales Vouchers for Shipments and Credit Notes for Refunds, with cancelled rows excluded and free replacements held for review.</p><div className="coming">MODULE NOT YET IMPLEMENTED</div><p>Allocation will include taxable value, CGST, SGST, IGST, total, invoice-wise/consolidated mode, duplicate checks and exceptions.</p></div>}
    {active==='Exports'&&<div className="panel"><h2>Exports</h2><p>Export functionality is planned after field mapping and reconciliation rules are validated.</p><div className="coming">CSV / EXCEL EXPORT · PLANNED</div></div>}
    {active==='Settings'&&<div className="panel"><h2>Settings</h2><p>Company profiles, GSTIN configuration, prefix rules and voucher preferences will be configurable here.</p><div className="coming">CONFIGURATION MODULE · PLANNED</div></div>}
    <footer>ZENNOVATE · MTR IMPORTER <span>Version 0.1 · Starter build</span></footer>
   </div>
  </main>
 </div>
}
