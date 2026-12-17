(function(){
"use strict";
var WA="923337075999";
function money(n){return "Rs."+n.toLocaleString("en-US");}
// scroll reveal
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.08}):null;
document.querySelectorAll(".reveal").forEach(function(el){if(io){io.observe(el);}else{el.classList.add("in");}});
// ===== Auto banner sliders (safe on pages without sliders) =====
var reducedMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-slider]").forEach(function(slider){
  var track=slider.querySelector(".slider-track");
  var slides=track?Array.prototype.slice.call(track.children):[];
  if(!track||slides.length<2)return;
  var dotsWrap=slider.querySelector("[data-slider-dots]");
  var prev=slider.querySelector("[data-slider-prev]");
  var next=slider.querySelector("[data-slider-next]");
  var interval=parseInt(slider.dataset.interval,10)||1000;
  var index=0,timer=null,paused=false,resumeTimer=null;
  function perView(){
    var v=parseFloat(getComputedStyle(slider).getPropertyValue("--spv"))||1;
    return Math.max(1,Math.min(slides.length,Math.round(v)));
  }
  function maxIndex(){return Math.max(0,slides.length-perView());}
  function buildDots(){
    if(!dotsWrap)return;
    dotsWrap.innerHTML="";
    for(var i=0;i<=maxIndex();i++){
      (function(i){
        var d=document.createElement("button");
        d.type="button";d.className="slider-dot";
        d.setAttribute("aria-label","Go to slide "+(i+1));
        d.addEventListener("click",function(){go(i);restart();});
        dotsWrap.appendChild(d);
      })(i);
    }
  }
  function render(){
    var spv=perView();
    if(index>maxIndex())index=maxIndex();
    track.style.transform="translateX(-"+(index*(100/spv))+"%)";
    slides.forEach(function(s,i){
      var visible=i>=index&&i<index+spv;
      s.setAttribute("aria-hidden",visible?"false":"true");
      if("inert" in s)s.inert=!visible;
      s.querySelectorAll("a,button").forEach(function(el){
        if(el===s||s.contains(el))el.tabIndex=visible?0:-1;
      });
      if(s.tagName==="A")s.tabIndex=visible?0:-1;
    });
    if(dotsWrap)Array.prototype.forEach.call(dotsWrap.children,function(d,i){
      d.classList.toggle("active",i===index);
      d.setAttribute("aria-current",i===index?"true":"false");
    });
  }
  function go(i){
    var m=maxIndex();
    index=i>m?0:(i<0?m:i);
    render();
  }
  function stop(){if(timer){clearInterval(timer);timer=null;}}
  function start(){
    stop();
    if(reducedMotion||paused||document.hidden)return;
    timer=setInterval(function(){go(index+1);},interval);
  }
  function restart(){start();}
  function pause(){paused=true;stop();}
  function resume(){paused=false;start();}
  if(prev)prev.addEventListener("click",function(){go(index-1);restart();});
  if(next)next.addEventListener("click",function(){go(index+1);restart();});
  slider.addEventListener("mouseenter",pause);
  slider.addEventListener("mouseleave",resume);
  slider.addEventListener("focusin",pause);
  slider.addEventListener("focusout",function(e){if(!slider.contains(e.relatedTarget))resume();});
  document.addEventListener("visibilitychange",function(){if(document.hidden)stop();else start();});
  // swipe / touch
  var startX=null,swiped=false;
  slider.addEventListener("pointerdown",function(e){startX=e.clientX;swiped=false;pause();});
  slider.addEventListener("pointerup",function(e){
    if(startX!==null){
      var dx=e.clientX-startX;
      if(Math.abs(dx)>42){swiped=true;go(index+(dx<0?1:-1));}
    }
    startX=null;
    clearTimeout(resumeTimer);resumeTimer=setTimeout(resume,1600);
  });
  slider.addEventListener("pointercancel",function(){startX=null;clearTimeout(resumeTimer);resumeTimer=setTimeout(resume,1600);});
  slider.addEventListener("click",function(e){
    if(swiped){e.preventDefault();e.stopPropagation();swiped=false;}
  },true);
  var resizeTimer=null;
  window.addEventListener("resize",function(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(function(){buildDots();render();},150);
  });
  buildDots();render();start();
});
// shop filter (+ ?cat= deep link)
var btns=document.querySelectorAll(".filter-btn");
function applyFilter(cat){
  btns.forEach(function(b){b.classList.toggle("active",b.dataset.filter===cat);});
  document.querySelectorAll(".shop-grid .card").forEach(function(c){
    c.style.display=(cat==="All"||c.dataset.cat===cat)?"":"none";
  });
}
if(btns.length){
  btns.forEach(function(b){b.addEventListener("click",function(){applyFilter(b.dataset.filter);});});
  var cat=new URLSearchParams(location.search).get("cat");
  if(cat){applyFilter(cat);}
}
// product gallery thumbs + swipe
var gimg=document.getElementById("galleryImg");
var thumbs=[].slice.call(document.querySelectorAll(".thumb"));
function showThumb(i){
  if(!thumbs.length)return;
  i=(i+thumbs.length)%thumbs.length;
  if(gimg){gimg.src=thumbs[i].dataset.src;var im=thumbs[i].querySelector("img");if(im)gimg.alt=im.alt;}
  thumbs.forEach(function(x){x.classList.remove("active");});
  thumbs[i].classList.add("active");
}
thumbs.forEach(function(t,i){t.addEventListener("click",function(){showThumb(i);});});
if(gimg&&thumbs.length>1){
  var startX=null;
  gimg.addEventListener("touchstart",function(e){startX=e.changedTouches[0].clientX;},{passive:true});
  gimg.addEventListener("touchend",function(e){
    if(startX===null)return;
    var dx=e.changedTouches[0].clientX-startX;startX=null;
    if(Math.abs(dx)<40)return;
    var cur=thumbs.findIndex(function(x){return x.classList.contains("active");});
    showThumb(cur+(dx<0?1:-1));
  },{passive:true});
}
// product quantity + WhatsApp order link
if(window.PRODUCT){
  var qty=document.getElementById("qty"),total=document.getElementById("qtyTotal"),order=document.getElementById("orderBtn");
  function upd(){
    var q=Math.max(1,Math.min(99,parseInt(qty.value,10)||1));qty.value=q;
    var t=q*window.PRODUCT.price;
    if(total){total.textContent=money(t);}
    if(order){order.href="https://wa.me/"+WA+"?text="+encodeURIComponent("Assalam o Alaikum! I want to order: "+window.PRODUCT.name+" — Qty "+q+" — "+money(t)+". Please confirm availability and delivery charges.");}
  }
  var minus=document.getElementById("qtyMinus"),plus=document.getElementById("qtyPlus");
  if(minus){minus.addEventListener("click",function(){qty.value=(parseInt(qty.value,10)||1)-1;upd();});}
  if(plus){plus.addEventListener("click",function(){qty.value=(parseInt(qty.value,10)||1)+1;upd();});}
  if(qty){qty.addEventListener("change",upd);}
  upd();
}
// contact order form
var form=document.getElementById("orderForm");
if(form){
  var sel=document.getElementById("fProduct"),fq=document.getElementById("fQty"),ft=document.getElementById("fTotal");
  function fupd(){
    var price=parseInt(sel.options[sel.selectedIndex].dataset.price,10)||0;
    var q=Math.max(1,Math.min(99,parseInt(fq.value,10)||1));
    ft.textContent=money(price*q);
    return{price:price,q:q};
  }
  sel.addEventListener("change",fupd);fq.addEventListener("change",fupd);fq.addEventListener("input",fupd);fupd();
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var r=fupd();
    var msg="Assalam o Alaikum! I want to order from Hope Herbal Store.\n"+
      "Name: "+document.getElementById("fName").value+"\n"+
      "City: "+document.getElementById("fCity").value+"\n"+
      "Address: "+document.getElementById("fAddress").value+"\n"+
      "Product: "+sel.value+"\n"+
      "Quantity: "+r.q+"\n"+
      "Total: "+money(r.price*r.q)+"\n"+
      "Please confirm availability, delivery charges and payment method.";
    window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(msg),"_blank");
  });
}
// ===== Cart & checkout =====
var CART_KEY="hope_cart";
function cartLoad(){try{var c=JSON.parse(localStorage.getItem(CART_KEY)||"[]");return Array.isArray(c)?c.filter(function(i){return i&&i.slug&&i.price>0&&i.qty>0;}):[];}catch(e){return[];}}
function cartSave(c){try{localStorage.setItem(CART_KEY,JSON.stringify(c));}catch(e){}}
function cartCount(c){return c.reduce(function(s,i){return s+i.qty;},0);}
function cartSubtotal(c){return c.reduce(function(s,i){return s+i.price*i.qty;},0);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(ch){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];});}
function cartAdd(item,qty){
  qty=Math.max(1,Math.min(99,qty||1));
  var c=cartLoad(),found=null;
  c.forEach(function(i){if(i.slug===item.slug)found=i;});
  if(found){found.qty=Math.min(99,found.qty+qty);}
  else{c.push({slug:item.slug,name:item.name,price:item.price,qty:qty,image:item.image||""});}
  cartSave(c);cartRenderAll();return c;
}
function cartSetQty(slug,qty){
  var c=cartLoad();
  c=c.filter(function(i){if(i.slug===slug){i.qty=Math.max(0,Math.min(99,qty));return i.qty>0;}return true;});
  cartSave(c);cartRenderAll();return c;
}
function itemHTML(i,editable){
  return '<div class="cart-item">'+
    (i.image?'<img src="'+esc(i.image)+'" alt="'+esc(i.name)+'">':'<span></span>')+
    '<div><h4>'+esc(i.name)+'</h4><span class="ci-price">'+money(i.price)+'</span>'+
    (editable?'<div class="ci-controls"><span class="ci-stepper"><button type="button" data-cart-dec="'+esc(i.slug)+'" aria-label="Decrease">−</button><span>'+i.qty+'</span><button type="button" data-cart-inc="'+esc(i.slug)+'" aria-label="Increase">+</button></span><button type="button" class="ci-remove" data-cart-remove="'+esc(i.slug)+'">Remove</button></div>'
             :'<div>Qty: <strong>'+i.qty+'</strong></div>')+
    '</div><div class="ci-line">'+money(i.price*i.qty)+'</div></div>';
}
function cartRenderAll(){
  var c=cartLoad(),n=cartCount(c),sub=cartSubtotal(c);
  document.querySelectorAll(".cart-count").forEach(function(b){b.textContent=n;b.hidden=n===0;});
  var di=document.getElementById("drawerItems");
  if(di){
    di.innerHTML=c.length?c.map(function(i){return itemHTML(i,true);}).join("")
      :'<p class="note" style="text-align:center">Your cart is empty.<br><a class="wa-quick" href="/shop">Shop products →</a></p>';
    var ds=document.getElementById("drawerSubtotal");if(ds)ds.textContent=money(sub);
    var dc=document.getElementById("drawerCheckout");if(dc)dc.style.display=c.length?"":"none";
  }
  var cw=document.getElementById("cartWrap"),ce=document.getElementById("cartEmpty");
  if(cw&&ce){
    cw.hidden=!c.length;ce.hidden=!!c.length;
    document.getElementById("cartItems").innerHTML=c.map(function(i){return itemHTML(i,true);}).join("");
    document.getElementById("cartSubtotal").textContent=money(sub);
    document.getElementById("cartTotal").textContent=money(sub);
  }
  var xw=document.getElementById("checkoutWrap"),xe=document.getElementById("checkoutEmpty");
  if(xw&&xe){
    var done=!document.getElementById("orderSuccess").hidden;
    xw.hidden=!c.length||done;xe.hidden=!!c.length||done;
    document.getElementById("summaryItems").innerHTML=c.map(function(i){return itemHTML(i,false);}).join("");
    document.getElementById("sumSubtotal").textContent=money(sub);
    document.getElementById("sumTotal").textContent=money(sub);
  }
}
// drawer + toast (built once, every page)
var overlay=document.createElement("div");overlay.className="cart-overlay";
var drawer=document.createElement("aside");drawer.className="cart-drawer";drawer.setAttribute("aria-label","Shopping cart");
drawer.innerHTML='<div class="drawer-head"><h3>🛒 Your Cart</h3><button type="button" class="drawer-close" aria-label="Close cart">✕</button></div>'+
  '<div class="drawer-items" id="drawerItems"></div>'+
  '<div class="drawer-foot"><div class="sum-row"><span>Subtotal</span><strong id="drawerSubtotal">Rs.0</strong></div>'+
  '<p class="note" style="margin:0">Delivery charges confirmed on WhatsApp.</p>'+
  '<a class="btn btn-gold btn-lg" id="drawerCheckout" href="/checkout">Checkout</a>'+
  '<a class="btn btn-outline" href="/cart">View Cart</a>'+
  '<button type="button" class="btn btn-outline" id="drawerContinue">Continue Shopping</button></div>';
var toast=document.createElement("div");toast.className="toast";
document.body.appendChild(overlay);document.body.appendChild(drawer);document.body.appendChild(toast);
var toastTimer=null;
function showToast(html){toast.innerHTML=html;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove("show");},2600);}
function openDrawer(){overlay.classList.add("open");drawer.classList.add("open");}
function closeDrawer(){overlay.classList.remove("open");drawer.classList.remove("open");}
overlay.addEventListener("click",closeDrawer);
drawer.querySelector(".drawer-close").addEventListener("click",closeDrawer);
drawer.querySelector("#drawerContinue").addEventListener("click",closeDrawer);
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeDrawer();});
function itemFromBtn(b){return{slug:b.dataset.slug,name:b.dataset.name,price:parseInt(b.dataset.price,10)||0,image:b.dataset.image};}
document.addEventListener("click",function(e){
  var add=e.target.closest("[data-add-cart]"),buy=e.target.closest("[data-buy-now]");
  var inc=e.target.closest("[data-cart-inc]"),dec=e.target.closest("[data-cart-dec]"),rem=e.target.closest("[data-cart-remove]");
  if(add){var it=itemFromBtn(add);cartAdd(it,1);showToast("Added to cart: <b>"+esc(it.name)+"</b>");openDrawer();}
  else if(buy){cartAdd(itemFromBtn(buy),1);location.href="/checkout";}
  else if(inc||dec||rem){
    var slug=(inc||dec||rem).dataset.cartInc||(inc||dec||rem).dataset.cartDec||(inc||dec||rem).dataset.cartRemove;
    var cur=cartLoad().filter(function(i){return i.slug===slug;})[0];
    if(cur)cartSetQty(slug,rem?0:cur.qty+(inc?1:-1));
  }
});
// product page Add/Buy (uses quantity stepper)
if(window.PRODUCT){
  var pqty=function(){var q=document.getElementById("qty");return Math.max(1,Math.min(99,parseInt(q&&q.value,10)||1));};
  var pitem=function(){return{slug:window.PRODUCT.slug,name:window.PRODUCT.name,price:window.PRODUCT.price,image:window.PRODUCT.image};};
  var ab=document.getElementById("addCartBtn"),bb=document.getElementById("buyNowBtn");
  if(ab)ab.addEventListener("click",function(){cartAdd(pitem(),pqty());showToast("Added to cart: <b>"+esc(window.PRODUCT.name)+"</b>");openDrawer();});
  if(bb)bb.addEventListener("click",function(){cartAdd(pitem(),pqty());location.href="/checkout";});
}
// checkout
function validPhone(v){return /^(\+92|0)3\d{9}$/.test(String(v||"").replace(/[\s-]/g,""));}
function buildOrderMessage(c,d){
  var lines=["Assalam o Alaikum! I want to place an order at *Hope Herbal Store*.","","*Order Items:*"];
  c.forEach(function(i,idx){lines.push((idx+1)+". "+i.name+" — Qty "+i.qty+" × "+money(i.price)+" = "+money(i.price*i.qty));});
  lines.push("","*Subtotal:* "+money(cartSubtotal(c)));
  lines.push("*Total:* "+money(cartSubtotal(c))+" (delivery charges to be confirmed)");
  lines.push("","*Customer Details:*");
  lines.push("Name: "+d.name);
  lines.push("Mobile: "+d.mobile);
  lines.push("WhatsApp: "+(d.whatsapp||d.mobile));
  if(d.email)lines.push("Email: "+d.email);
  lines.push("City: "+d.city);
  lines.push("Address: "+d.address);
  if(d.postal)lines.push("Postal Code: "+d.postal);
  if(d.notes)lines.push("Notes: "+d.notes);
  lines.push("","Please confirm availability, delivery charges and payment method. JazakAllah!");
  return lines.join("\n");
}
var checkoutForm=document.getElementById("checkoutForm");
if(checkoutForm){
  var fields={name:["cName","eName",function(v){return v.trim().length>=3||"Please enter your full name.";}],
    mobile:["cMobile","eMobile",function(v){return validPhone(v)||"Enter a valid Pakistani mobile number, e.g. 03xxxxxxxxx.";}],
    whatsapp:["cWhatsapp","eWhatsapp",function(v){return !v.trim()||validPhone(v)||"Enter a valid WhatsApp number, e.g. 03xxxxxxxxx.";}],
    email:["cEmail","eEmail",function(v){return !v.trim()||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())||"Enter a valid email address.";}],
    city:["cCity","eCity",function(v){return v.trim().length>=2||"Please enter your city.";}],
    address:["cAddress","eAddress",function(v){return v.trim().length>=10||"Please enter your complete address (house, street, area).";}],
    postal:["cPostal","ePostal",function(v){return !v.trim()||/^\d{5}$/.test(v.trim())||"Postal code should be 5 digits.";}]};
  Object.keys(fields).forEach(function(k){
    var input=document.getElementById(fields[k][0]);
    input.addEventListener("input",function(){input.classList.remove("invalid");document.getElementById(fields[k][1]).textContent="";});
  });
  checkoutForm.addEventListener("submit",function(e){
    e.preventDefault();
    var c=cartLoad();if(!c.length){cartRenderAll();return;}
    var d={},ok=true,firstBad=null;
    Object.keys(fields).forEach(function(k){
      var input=document.getElementById(fields[k][0]),err=document.getElementById(fields[k][1]);
      d[k]=input.value.trim();
      var r=fields[k][2](d[k]);
      if(r!==true){ok=false;input.classList.add("invalid");err.textContent=r;if(!firstBad)firstBad=input;}
      else{input.classList.remove("invalid");err.textContent="";}
    });
    d.notes=document.getElementById("cNotes").value.trim();
    if(!ok){firstBad.focus();firstBad.scrollIntoView({behavior:"smooth",block:"center"});return;}
    var msg=buildOrderMessage(c,d),total=money(cartSubtotal(c)),count=cartCount(c);
    window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(msg),"_blank");
    cartSave([]);
    document.getElementById("successText").innerHTML="Your order of <strong>"+count+" item(s)</strong> totalling <strong>"+total+"</strong> has opened in WhatsApp — just press <strong>send</strong> there and we will confirm availability, delivery charges and payment method. JazakAllah, "+esc(d.name)+"!";
    document.getElementById("orderSuccess").hidden=false;
    cartRenderAll();
    document.getElementById("orderSuccess").scrollIntoView({behavior:"smooth"});
  });
}
cartRenderAll();
window.HopeCart={add:cartAdd,get:cartLoad,setQty:cartSetQty,subtotal:cartSubtotal,count:cartCount,validPhone:validPhone,buildOrderMessage:buildOrderMessage};
})();
document.querySelectorAll('footer .foot-acc h4').forEach(function(h){h.addEventListener('click',function(){if(window.innerWidth<=860){h.parentElement.classList.toggle('open');}});});
