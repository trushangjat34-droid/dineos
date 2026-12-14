/* Shared GST bill. Amounts come from the database; this file only displays them. */
(function(){
  var inr=function(n){return '₹'+(+n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  window.billFromOrder=function(o,R){
    var items=o.order_items.map(function(x){return{name:x.name,qty:x.qty,price:+x.price,rate:+x.gst_rate,net:x.net==null?+x.price*x.qty:+x.net}}),g={};
    items.forEach(function(i){var t=o.included?i.net/(1+i.rate/100):i.net;g[i.rate]=(g[i.rate]||0)+t});
    return{number:o.number,status:o.status,table:o.table_number,order_type:o.order_type,total:+o.total,subtotal:+o.subtotal,cgst:+o.cgst,sgst:+o.sgst,service_charge:+o.service_charge,discount:+(o.discount||0),coupon_code:o.coupon_code,coupon_discount:+(o.coupon_discount||0),round_off:+o.round_off,invoice_no:o.invoice_no,tax_mode:o.tax_mode,included:o.included,created_at:o.created_at,
      restaurant:{logo:R.logo_url,badge:R.logo_badge,color:R.brand_color,footer:R.bill_footer,follow:R.follow_url,name:R.name,gstin:R.gstin,fssai:R.fssai,address:R.address,city:R.city,phone:R.phone,service_pct:R.service_charge_pct},items:items,
      tax_lines:Object.keys(g).map(function(r){return{rate:+r,taxable:Math.round(g[r]*100)/100}}).sort(function(a,b){return a.rate-b.rate})};
  };
  window.billHtml=function(d){
    var r0=d.restaurant||{},bb=window.__bb||{},r=Object.assign({},r0,{logo:r0.logo||bb.logo,badge:r0.logo?r0.badge:bb.badge,color:r0.color||bb.color,footer:r0.footer||bb.footer,follow:r0.follow||bb.follow}),comp=d.tax_mode==='composition',dt=new Date(d.created_at),
        rates=(d.tax_lines||[]).map(function(t){return t.rate}).filter(function(x){return x>0}),
        half=function(x){return (x/2)+'%'},
        lab=rates.length===1?' @ '+half(rates[0]):'',
        rows=(d.items||[]).map(function(i){return '<tr><td>'+esc(i.name)+'</td><td class="n">'+i.qty+'</td><td class="n">'+inr(i.price)+'</td><td class="n">'+inr(i.price*i.qty)+'</td></tr>'}).join('');
    var ac=/^#[0-9a-fA-F]{6}$/.test(r.color||'')?r.color:null,hl=function(u){return String(u).replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,'')};
    var h='<div class="bill"'+(ac?' style="border-top:4px solid '+ac+'"':'')+'><div class="b-h">'+(r.logo?'<img class="b-logo'+(r.badge?' badge':'')+'" src="'+esc(r.logo)+'" alt="" onerror="this.remove()">':'')+'<b class="b-name">'+esc(r.name)+'</b>'+(r.address?'<span>'+esc(r.address)+'</span>':'')+(r.city?'<span>'+esc(r.city)+'</span>':'')+(r.phone?'<span>Phone: '+esc(r.phone)+'</span>':'')+(r.gstin?'<span>GSTIN: '+esc(r.gstin)+'</span>':'')+(r.fssai?'<span>FSSAI Lic. No: '+esc(r.fssai)+'</span>':'')+'</div>'+
      '<div class="b-t">'+(comp?'BILL OF SUPPLY':'TAX INVOICE')+'</div>'+
      '<div class="b-m"><span>Invoice '+esc(d.invoice_no||'-')+'</span><span>'+(d.order_type==='takeaway'?'Pickup':'Table '+esc(d.table))+'</span><span>'+dt.toLocaleDateString('en-IN')+' '+dt.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})+'</span></div>'+
      '<table class="b-i"><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Amount</th></tr></thead><tbody>'+rows+'</tbody></table><div class="b-s">'+
      (+d.discount>0?'<div><span>Items total</span><span>'+inr((d.items||[]).reduce(function(a,i){return a+i.price*i.qty},0))+'</span></div><div class="b-d"><span>Discount'+(d.coupon_code?' · Offer '+esc(d.coupon_code):'')+(d.discount>(d.coupon_discount||0)?' · Rewards':'')+'</span><span>-'+inr(d.discount)+'</span></div>':'')+'<div><span>'+(d.included&&!comp?'Taxable value (prices include GST)':'Subtotal')+'</span><span>'+inr(d.subtotal)+'</span></div>'+
      (+d.service_charge>0?'<div><span>Service charge'+(r.service_pct?' ('+r.service_pct+'%)':'')+'</span><span>'+inr(d.service_charge)+'</span></div>':'')+
      (comp?'':'<div><span>CGST'+lab+'</span><span>'+inr(d.cgst)+'</span></div><div><span>SGST'+lab+'</span><span>'+inr(d.sgst)+'</span></div>')+
      (+d.round_off!==0?'<div><span>Round off</span><span>'+(d.round_off>0?'+':'-')+inr(Math.abs(d.round_off))+'</span></div>':'')+
      '<div class="b-tot"><span>TOTAL</span><span>'+inr(d.total)+'</span></div></div>'+
      (!comp&&rates.length>1?'<div class="b-x">'+(d.tax_lines||[]).filter(function(t){return t.rate>0}).map(function(t){return 'Taxable at '+t.rate+'% GST: '+inr(t.taxable)+' (CGST '+half(t.rate)+' + SGST '+half(t.rate)+')'}).join('<br>')+'</div>':'')+
      '<div class="b-f">'+(comp?'Composition taxable person. Not eligible to collect tax on supplies.':'GST is calculated as per the rates set by the restaurant.')+'<br>'+esc(r.footer||'Thank you. Please visit again.')+(r.follow?'<br>'+esc(hl(r.follow)):'')+'<br><i>Powered by DINEOS</i></div></div>';
    return h;
  };
  window.printBill=function(html){
    var p=document.getElementById('printArea');if(!p){p=document.createElement('div');p.id='printArea';document.body.appendChild(p)}
    p.innerHTML=html;window.print();
  };
  var st=document.createElement('style');st.textContent=
   '.bill{background:#14120f;border:1px solid rgba(217,180,106,.36);padding:20px 18px;font-size:.84rem;color:#efe7d6;max-width:420px;margin:0 auto}.b-h{display:grid;gap:2px;text-align:center;color:#a29a8a;font-size:.78rem}.b-name{font:400 .95rem Michroma,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#f3dfae}'+
   '.b-t{text-align:center;margin:12px 0 4px;font:400 .66rem Michroma,sans-serif;letter-spacing:.28em;color:#d9b46a}.b-m{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.72rem;color:#a29a8a;border-block:1px dashed rgba(217,180,106,.3);padding:6px 0;margin-bottom:8px}'+
   '.b-i{width:100%;border-collapse:collapse}.b-i th,.b-i td{padding:5px 2px;border:0;white-space:normal;font-size:.8rem}.b-i th{font:600 .66rem Manrope,sans-serif;letter-spacing:.08em;color:#d9b46a}.b-i .n{text-align:right;white-space:nowrap}'+
   '.b-s{border-top:1px dashed rgba(217,180,106,.3);margin-top:6px;padding-top:6px;display:grid;gap:3px}.b-s div{display:flex;justify-content:space-between}.b-tot{border-top:1px solid #d9b46a;margin-top:4px;padding-top:6px;font-weight:700;font-size:1rem;color:#f3dfae}'+
   '.b-d{color:#d9b46a}.b-x{margin-top:8px;font-size:.7rem;color:#a29a8a}.b-f{margin-top:12px;text-align:center;font-size:.7rem;color:#a29a8a}'+
   '.b-logo{max-width:150px;max-height:64px;margin:0 auto 6px;object-fit:contain}.b-logo.badge{background:#fff;padding:5px 8px;border-radius:8px}#printArea{display:none}@media print{.bill,.b-logo{-webkit-print-color-adjust:exact;print-color-adjust:exact}.b-logo{filter:grayscale(1)}body>*:not(#printArea){display:none!important}#printArea{display:block!important}#printArea .bill,.bill{background:#fff!important;color:#000!important;border:1px solid #000;max-width:340px}#printArea *{color:#000!important}.b-name{color:#000!important}.b-f,.b-h,.b-m,.b-x{color:#333!important}}';
  document.head.appendChild(st);
})();
