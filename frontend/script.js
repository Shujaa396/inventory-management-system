(() => {
  const STORE_KEY = "inventoryhub.products.v1";
  const seed = [
    {id:"seed-1",name:"MacBook Air 13-inch",sku:"APP-001",category:"Electronics",price:1099,quantity:12,threshold:5},
    {id:"seed-2",name:"Wireless Mouse",sku:"ACC-014",category:"Accessories",price:29.99,quantity:4,threshold:5},
    {id:"seed-3",name:"USB-C Hub 7-in-1",sku:"ACC-021",category:"Accessories",price:49.5,quantity:28,threshold:6},
    {id:"seed-4",name:"Mechanical Keyboard",sku:"ACC-032",category:"Accessories",price:89,quantity:0,threshold:5},
    {id:"seed-5",name:"27-inch 4K Monitor",sku:"MON-004",category:"Electronics",price:379,quantity:8,threshold:3}
  ];
  const $ = id => document.getElementById(id);
  let products = loadProducts(), toastTimer;
  function loadProducts(){try{const saved=localStorage.getItem(STORE_KEY);return saved?JSON.parse(saved):seed.slice()}catch{return seed.slice()}}
  function persist(){try{localStorage.setItem(STORE_KEY,JSON.stringify(products))}catch{notify("Browser storage is full. Export your data and remove some items.")}}
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function money(n){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(n)||0)}
  function status(p){return p.quantity===0?"out":p.quantity<=p.threshold?"low":"in"}
  function label(s){return s==="out"?"Out of stock":s==="low"?"Low stock":"In stock"}
  function render(){
    const units=products.reduce((s,p)=>s+Number(p.quantity),0),value=products.reduce((s,p)=>s+Number(p.quantity)*Number(p.price),0);
    $("totalProducts").textContent=products.length.toLocaleString();$("totalUnits").textContent=units.toLocaleString();$("inventoryValue").textContent=money(value);$("lowStockCount").textContent=products.filter(p=>status(p)!=="in").length.toLocaleString();$("navCount").textContent=products.length;
    const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort(),chosen=$("categoryFilter").value;
    $("categoryFilter").innerHTML='<option value="">All categories</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("");$("categoryFilter").value=cats.includes(chosen)?chosen:"";
    const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value,f=$("stockFilter").value;
    const shown=products.filter(p=>(!q||[p.name,p.sku,p.category].some(v=>String(v).toLowerCase().includes(q)))&&(!cat||p.category===cat)&&(!f||status(p)===f));
    $("inventoryRows").innerHTML=shown.map(p=>{const s=status(p);return '<tr><td><div class="product-cell"><span class="product-avatar">'+esc(p.name.trim().charAt(0).toUpperCase()||"P")+'</span><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.sku||"No SKU")+'</small></span></div></td><td class="sku-cell">'+esc(p.sku||"—")+'</td><td><span class="category-pill">'+esc(p.category)+'</span></td><td class="price-cell">'+money(p.price)+'</td><td><strong class="qty">'+Number(p.quantity).toLocaleString()+'</strong></td><td><span class="status '+s+'"><i></i>'+label(s)+'</span></td><td><div class="row-actions"><button data-edit="'+esc(p.id)+'" aria-label="Edit '+esc(p.name)+'" title="Edit">✎</button><button data-delete="'+esc(p.id)+'" aria-label="Delete '+esc(p.name)+'" title="Delete">⌫</button></div></td></tr>'}).join("");
    $("emptyState").classList.toggle("visible",shown.length===0);$("resultCount").textContent="Showing "+shown.length+" of "+products.length+" products";
  }
  function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2800)}
  function openModal(p){$("productForm").reset();$("formError").textContent="";$("productId").value=p?.id||"";$("modalTitle").textContent=p?"Edit product":"Add a product";$("productName").value=p?.name||"";$("productSku").value=p?.sku||"";$("productCategory").value=p?.category||"";$("productPrice").value=p?.price??"";$("productQuantity").value=p?.quantity??"";$("productThreshold").value=p?.threshold??5;$("saveProductBtn").textContent=p?"Save changes":"Save product";$("modalBackdrop").classList.add("open");$("modalBackdrop").setAttribute("aria-hidden","false");setTimeout(()=>$("productName").focus(),50)}
  function closeModal(){$("modalBackdrop").classList.remove("open");$("modalBackdrop").setAttribute("aria-hidden","true")}
  function exportCsv(){const rows=[["Name","SKU","Category","Unit Price","Quantity","Low Stock Threshold"],...products.map(p=>[p.name,p.sku,p.category,p.price,p.quantity,p.threshold])],csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})),a=document.createElement("a");a.href=url;a.download="inventoryhub-products.csv";a.click();URL.revokeObjectURL(url);notify("Inventory CSV exported.")}
  $("productForm").addEventListener("submit",e=>{e.preventDefault();const id=$("productId").value,name=$("productName").value.trim(),sku=$("productSku").value.trim(),category=$("productCategory").value.trim(),price=Number($("productPrice").value),quantity=Number($("productQuantity").value),threshold=Number($("productThreshold").value);
    if(!name||!category||!Number.isFinite(price)||price<0||!Number.isInteger(quantity)||quantity<0||!Number.isInteger(threshold)||threshold<0){$("formError").textContent="Enter valid details. Price must be non-negative; quantity and alert level must be whole numbers.";return}
    if(sku&&products.some(p=>p.sku.toLowerCase()===sku.toLowerCase()&&p.id!==id)){$("formError").textContent="That SKU is already in use. Choose a unique code.";return}
    const item={id:id||"p-"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,sku,category,price,quantity,threshold};products=id?products.map(p=>p.id===id?item:p):[item,...products];persist();render();closeModal();notify(id?"Product updated.":"Product added.");
  });
  $("inventoryRows").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=products.find(x=>x.id===edit.dataset.edit);if(p)openModal(p)}if(del){const p=products.find(x=>x.id===del.dataset.delete);if(p&&confirm('Delete "'+p.name+'"? This cannot be undone.')){products=products.filter(x=>x.id!==p.id);persist();render();notify("Product deleted.")}}});
  ["addProductBtn","panelAddBtn","emptyAddBtn"].forEach(id=>$(id).addEventListener("click",()=>openModal()));
  ["closeModal","cancelModal"].forEach(id=>$(id).addEventListener("click",closeModal));
  $("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  ["searchInput","categoryFilter","stockFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
  $("exportBtn").addEventListener("click",exportCsv);$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$("sidebar").classList.remove("open")));
  $("year").textContent=new Date().getFullYear();render();
})();