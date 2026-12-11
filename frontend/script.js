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
  const cfg = window.INVENTORYHUB_SUPABASE || {};
  const cloudReady = Boolean(cfg.url && cfg.anonKey && !cfg.url.includes("YOUR-PROJECT"));
  const db = cloudReady && window.supabase ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  let products = [], toastTimer, currentUser = null, busy = false;
  function loadLocal(){try{const saved=localStorage.getItem(STORE_KEY);return saved?JSON.parse(saved):seed.slice()}catch{return seed.slice()}}
  function persistLocal(){try{localStorage.setItem(STORE_KEY,JSON.stringify(products))}catch{notify("Browser storage is full. Export your data and remove some items.")}}
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function money(n){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(n)||0)}
  function status(p){return InventoryUtils.getStockStatus(p)}
  function label(s){return s==="out"?"Out of stock":s==="low"?"Low stock":"In stock"}
  function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000)}
  function setBusy(value){busy=value;document.querySelectorAll("#authForm button,#productForm button").forEach(b=>b.disabled=value)}
  function showAuth(message=""){ $("authGate").classList.toggle("visible",Boolean(db&&!currentUser)); $("authError").textContent=message; $("appShell").classList.toggle("locked",Boolean(db&&!currentUser)); }
  function render(){
    const summary=InventoryUtils.calculateSummary(products);
    $("totalProducts").textContent=summary.totalProducts.toLocaleString();$("totalUnits").textContent=summary.totalUnits.toLocaleString();$("inventoryValue").textContent=money(summary.inventoryValue);$("lowStockCount").textContent=summary.lowStockCount.toLocaleString();$("navCount").textContent=products.length;
    const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort(),chosen=$("categoryFilter").value;
    $("categoryFilter").innerHTML='<option value="">All categories</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("");$("categoryFilter").value=cats.includes(chosen)?chosen:"";
    const shown=InventoryUtils.filterProducts(products,{query:$("searchInput").value,category:$("categoryFilter").value,stock:$("stockFilter").value});
    $("inventoryRows").innerHTML=shown.map(p=>{const s=status(p);return '<tr><td><div class="product-cell"><span class="product-avatar">'+esc(p.name.trim().charAt(0).toUpperCase()||"P")+'</span><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.sku||"No SKU")+'</small></span></div></td><td class="sku-cell">'+esc(p.sku||"—")+'</td><td><span class="category-pill">'+esc(p.category)+'</span></td><td class="price-cell">'+money(p.price)+'</td><td><strong class="qty">'+Number(p.quantity).toLocaleString()+'</strong></td><td><span class="status '+s+'"><i></i>'+label(s)+'</span></td><td><div class="row-actions"><button data-edit="'+esc(p.id)+'" aria-label="Edit '+esc(p.name)+'" title="Edit">✎</button><button data-delete="'+esc(p.id)+'" aria-label="Delete '+esc(p.name)+'" title="Delete">⌫</button></div></td></tr>'}).join("");
    $("emptyState").classList.toggle("visible",shown.length===0);$("resultCount").textContent="Showing "+shown.length+" of "+products.length+" products";
    $("storageLabel").textContent=db?"Cloud database • changes sync to your account":"Demo mode • saved only in this browser";
    $("userEmail").textContent=currentUser?.email||"Demo workspace";$("signOutBtn").hidden=!db||!currentUser;
  }
  async function loadCloud(){
    const {data,error}=await db.from("inventory_items").select("id,name,sku,category,price,quantity,threshold").order("created_at",{ascending:false});
    if(error)throw error;
    products=(data||[]).map(p=>({...p,price:Number(p.price),quantity:Number(p.quantity),threshold:Number(p.threshold)}));
    render();
  }
  function openModal(p){$("productForm").reset();$("formError").textContent="";$("productId").value=p?.id||"";$("modalTitle").textContent=p?"Edit product":"Add a product";$("productName").value=p?.name||"";$("productSku").value=p?.sku||"";$("productCategory").value=p?.category||"";$("productPrice").value=p?.price??"";$("productQuantity").value=p?.quantity??"";$("productThreshold").value=p?.threshold??5;$("saveProductBtn").textContent=p?"Save changes":"Save product";$("modalBackdrop").classList.add("open");$("modalBackdrop").setAttribute("aria-hidden","false");setTimeout(()=>$("productName").focus(),50)}
  function closeModal(){$("modalBackdrop").classList.remove("open");$("modalBackdrop").setAttribute("aria-hidden","true")}
  function exportCsv(){const csv=InventoryUtils.toCsv(products),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})),a=document.createElement("a");a.href=url;a.download="inventoryhub-products.csv";a.click();URL.revokeObjectURL(url);notify("Inventory CSV exported.")}
  async function saveProduct(e){
    e.preventDefault();if(busy)return;
    const id=$("productId").value,name=$("productName").value.trim(),sku=$("productSku").value.trim(),category=$("productCategory").value.trim(),price=Number($("productPrice").value),quantity=Number($("productQuantity").value),threshold=Number($("productThreshold").value);
    const validationError=InventoryUtils.validateProduct({name,category,price,quantity,threshold});if(validationError){$("formError").textContent=validationError;return}
    if(sku&&products.some(p=>(p.sku||"").toLowerCase()===sku.toLowerCase()&&p.id!==id)){$("formError").textContent="That SKU is already in use. Choose a unique code.";return}
    const item={name,sku:sku||null,category,price,quantity,threshold};
    try{
      setBusy(true);
      if(db){
        const result=id?await db.from("inventory_items").update(item).eq("id",id).select().single():await db.from("inventory_items").insert({...item,user_id:currentUser.id}).select().single();
        if(result.error)throw result.error;
        if(id)products=products.map(p=>p.id===id?{...result.data,price:Number(result.data.price)}:p);
        else products=[{...result.data,price:Number(result.data.price)},...products];
      }else{
        const localItem={...item,id:id||"p-"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)};
        products=id?products.map(p=>p.id===id?localItem:p):[localItem,...products];persistLocal();
      }
      render();closeModal();notify(id?"Product updated.":"Product added.");
    }catch(err){$("formError").textContent=err.message||"Could not save product."}
    finally{setBusy(false)}
  }
  async function deleteProduct(id){
    const p=products.find(x=>x.id===id);if(!p||!confirm('Delete "'+p.name+'"? This cannot be undone.'))return;
    try{
      if(db){const {error}=await db.from("inventory_items").delete().eq("id",id);if(error)throw error}
      products=products.filter(x=>x.id!==id);if(!db)persistLocal();render();notify("Product deleted.");
    }catch(err){notify(err.message||"Could not delete product.")}
  }
  $("productForm").addEventListener("submit",saveProduct);
  $("inventoryRows").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=products.find(x=>x.id===edit.dataset.edit);if(p)openModal(p)}if(del)deleteProduct(del.dataset.delete)});
  ["addProductBtn","panelAddBtn","emptyAddBtn"].forEach(id=>$(id).addEventListener("click",()=>openModal()));
  ["closeModal","cancelModal"].forEach(id=>$(id).addEventListener("click",closeModal));
  $("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  ["searchInput","categoryFilter","stockFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
  $("exportBtn").addEventListener("click",exportCsv);$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$("sidebar").classList.remove("open")));
  $("authForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!db||busy)return;
    const email=$("authEmail").value.trim(),password=$("authPassword").value,mode=$("authMode").value;
    if(password.length<8){$("authError").textContent="Use a password with at least 8 characters.";return}
    try{
      setBusy(true);$("authError").textContent="";
      const result=mode==="signup"?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
      if(result.error)throw result.error;
      if(mode==="signup"&&!result.data.session){$("authError").textContent="Account created. Check your email to confirm your address, then sign in.";return}
      currentUser=result.data.user;await loadCloud();showAuth();notify("Signed in successfully.");
    }catch(err){$("authError").textContent=err.message||"Authentication failed."}
    finally{setBusy(false)}
  });
  $("authToggle").addEventListener("click",()=>{
    const signup=$("authMode").value!=="signup";$("authMode").value=signup?"signup":"signin";$("authTitle").textContent=signup?"Create your account":"Welcome back";$("authSubmit").textContent=signup?"Create account":"Sign in";$("authToggle").textContent=signup?"Already have an account? Sign in":"New to InventoryHub? Create an account";$("authError").textContent="";
  });
  $("signOutBtn").addEventListener("click",async()=>{if(!db)return;const {error}=await db.auth.signOut();if(error){notify(error.message);return}currentUser=null;products=[];render();showAuth();});
  $("year").textContent=new Date().getFullYear();
  if(!db){products=loadLocal();render();$("demoNotice").hidden=false}
  else{
    $("demoNotice").hidden=true;$("appShell").classList.add("locked");$("authGate").classList.add("visible");
    db.auth.getSession().then(async({data,error})=>{
      if(error){showAuth(error.message);return}
      currentUser=data.session?.user||null;
      if(currentUser){try{await loadCloud()}catch(err){notify(err.message||"Could not load cloud inventory.")}}
      showAuth();
    });
    db.auth.onAuthStateChange((_event,session)=>{
      currentUser=session?.user||null;
      if(!currentUser){products=[];render();showAuth()}
      else setTimeout(async()=>{try{await loadCloud();showAuth()}catch(err){notify(err.message||"Could not load inventory.")}},0);
    });
  }
})();