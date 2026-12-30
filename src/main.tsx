import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { audit, localLabel, makeReport, offsetLabel, summarize, type Mode } from './audit.ts'
import './styles.css'

type Lang = 'fa'|'en'
const strings = {
  fa: {
    heading:'ممیزی اختلاف ساعت تهران', subtitle:'اختلاف یک ساعت را پیش از انتشار داشبورد پیدا کنید.',
    intro:'هشت لحظهٔ UTC ثابت، تغییر ساعت تابستانی پیش و پس از سال ۲۰۲۲ را بررسی می‌کنند. این ابزار بدون شبکه، دادهٔ منطقهٔ زمانی مرورگر را با مرجع مستقل مقایسه می‌کند.',
    mode:'شیوهٔ بررسی', runtime:'مرورگر واقعی (Intl)', legacy:'شبیه‌سازی دادهٔ قدیمی', fixed:'شبیه‌سازی آفست ثابت', live:'نتیجهٔ محیط فعلی مرورگر', sim:'شبیه‌سازی آموزشی؛ نتیجهٔ مرورگر نیست',
    pass:'مطابق مرجع', fail:'مغایرت', unknown:'نامشخص', count:'آزمون', start:'لحظهٔ مرجع UTC', expected:'آفست مورد انتظار', observed:'آفست مشاهده‌شده', local:'زمان محلی مشاهده‌شده', delta:'اختلاف (دقیقه)', status:'وضعیت',
    export:'دانلود گزارش JSON', title:'جزئیات آزمون‌ها', caption:'تاریخ‌ها میلادی‌اند و مقایسه با لحظهٔ UTC انجام می‌شود.',
    next:'اگر مغایرتی دیدید، نسخهٔ دادهٔ منطقه زمانی در مرورگر، سیستم عامل یا سرور برنامه را خارج از این ابزار بررسی کنید. این ابزار آفست را اصلاح نمی‌کند و دقت تمام تاریخ‌ها یا آینده را تضمین نمی‌کند.',
    sources:'منابع مرجع', historical:'آفست زمستان و تابستان سال ۲۰۲۲ متفاوت بود. آفست ۳:۳۰ ثابت برای همهٔ تاریخ‌های تاریخی معتبر نیست.',
    foot:'پردازش فقط در دستگاه شما · بدون حساب کاربری، دادهٔ شخصی یا درخواست شبکه',
    rows:{winter22:'زمستان ۲۰۲۲',summer22:'تابستان ۲۰۲۲',before:'یک ثانیه قبل از پایان DST',after:'لحظهٔ پایان DST',spring23:'بهار ۲۰۲۳',summer23:'تابستان ۲۰۲۳',winter26:'زمستان ۲۰۲۶',summer26:'تابستان ۲۰۲۶'}
  }, en: {
    heading:'Tehran Offset Audit',subtitle:'Catch a one-hour dashboard drift before release.',
    intro:'Eight fixed UTC instants probe summer time before and after 2022. Compare the browser runtime against an independent reference offline.',
    mode:'Audit mode',runtime:'Actual browser Intl',legacy:'Simulate stale DST data',fixed:'Simulate a fixed offset',live:'Observed in this browser runtime',sim:'Educational simulation, not a browser observation',
    pass:'Match',fail:'Mismatch',unknown:'Unknown',count:'probes',start:'Reference UTC instant',expected:'Expected offset',observed:'Observed offset',local:'Observed local time',delta:'Drift (minutes)',status:'Result',
    export:'Download JSON report',title:'Probe results',caption:'Dates are Gregorian; the comparison uses UTC instants.',
    next:'If there is a mismatch, investigate the timezone data in the browser, operating system or server separately. This tool does not adjust offsets or guarantee correctness for every historical or future date.',
    sources:'Reference sources',historical:'Winter and summer had different offsets in 2022. A fixed +03:30 is not valid for every historical date.',
    foot:'Local processing · No account, personal information or network requests',
    rows:{winter22:'Winter 2022',summer22:'Summer 2022',before:'One second before DST end',after:'DST end instant',spring23:'Spring 2023',summer23:'Summer 2023',winter26:'Winter 2026',summer26:'Summer 2026'}
  }
}
function App() {
 const [lang,setLang]=useState<Lang>('fa'), [mode,setMode]=useState<Mode>('runtime')
 const t=strings[lang], rows=useMemo(()=>audit(mode),[mode]), summary=summarize(rows)
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.title=t.heading},[lang,t.heading])
 function download() {
   const blob=new Blob([JSON.stringify(makeReport(mode,rows),null,2)],{type:'application/json'})
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tehran-offset-audit.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="shell">
   <header className="top"><div className="brand"><span aria-hidden="true" className="logo">±</span><span dir="ltr">OFFSET / 01</span></div><button type="button" onClick={()=>setLang(lang==='fa'?'en':'fa')} lang={lang==='fa'?'en':'fa'}>{lang==='fa'?'English':'فارسی'}</button></header>
   <main>
   <section className="hero"><div className="eyebrow" dir="ltr">ASIA / TEHRAN · UTC+03:30</div><h1>{t.heading}</h1><p className="subtitle">{t.subtitle}</p><p>{t.intro}</p></section>
   <section className="controls" aria-label={t.mode}><label htmlFor="mode">{t.mode}</label><select id="mode" value={mode} onChange={e=>setMode(e.target.value as Mode)}><option value="runtime">{t.runtime}</option><option value="legacy">{t.legacy}</option><option value="fixed">{t.fixed}</option></select><span className={mode==='runtime'?'badge actual':'badge simulated'} role="status">{mode==='runtime'?t.live:t.sim}</span></section>
   <section className="summary" aria-label={t.status} aria-live="polite">
    {(['pass','fail','unknown'] as const).map(k=><div className={'stat '+k} key={k}><span>{t[k]}</span><strong data-testid={'count-'+k}>{summary[k]}</strong><small>{t.count}</small></div>)}
   </section>
   <section className="table-panel"><div className="table-heading"><h2>{t.title}</h2><button onClick={download}>{t.export}</button></div><p id="caption">{t.caption}</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label={t.title}><table aria-describedby="caption"><thead><tr><th scope="col">{t.start}</th><th scope="col">{t.expected}</th><th scope="col">{t.observed}</th><th scope="col">{t.local}</th><th scope="col">{t.delta}</th><th scope="col">{t.status}</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} data-testid={'row-'+r.id}><th scope="row"><span>{t.rows[r.id as keyof typeof t.rows]}</span><code dir="ltr">{r.instant}</code></th><td><code dir="ltr">{offsetLabel(r.expected)}</code></td><td><code dir="ltr">{offsetLabel(r.observed)}</code></td><td><code dir="ltr">{localLabel(r.instant,r.observed)}</code></td><td dir="ltr">{r.delta===null?'—':r.delta>0?'+'+r.delta:r.delta}</td><td className={r.status}><span aria-hidden="true">{r.status==='pass'?'✓':r.status==='fail'?'!':'?'}</span> {t[r.status]}</td></tr>)}</tbody></table></div>
   </section>
   <section className="notes"><div><h2>{t.sources}</h2><ul>
     <li><a href="https://github.com/eggert/tz/blob/main/NEWS" target="_blank" rel="noopener noreferrer">IANA tzdata NEWS</a></li>
     <li><a href="https://github.com/vercel/next.js/discussions/47493" target="_blank" rel="noopener noreferrer">Next.js #47493</a></li>
     <li><a href="https://github.com/jellyfin/jellyfin-web/issues/5497" target="_blank" rel="noopener noreferrer">Jellyfin #5497</a></li>
     <li><a href="https://github.com/chatwoot/chatwoot/issues/12385" target="_blank" rel="noopener noreferrer">Chatwoot #12385</a></li>
   </ul></div><div><p><strong>{t.historical}</strong></p><p>{t.next}</p></div></section>
   </main><footer>{t.foot}</footer></div>
}
createRoot(document.getElementById('root')!).render(<App/>)
