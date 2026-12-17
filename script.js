(function(){
"use strict";
var WA="923337075999";
function money(n){return "Rs."+n.toLocaleString("en-US");}
// scroll reveal
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.08}):null;
document.querySelectorAll(".reveal").forEach(function(el){if(io){io.observe(el);}else{el.classList.add("in");}});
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
// product gallery thumbs
var gimg=document.getElementById("galleryImg");
document.querySelectorAll(".thumb").forEach(function(t){
  t.addEventListener("click",function(){
    if(gimg){gimg.src=t.dataset.src;}
    document.querySelectorAll(".thumb").forEach(function(x){x.classList.remove("active");});
    t.classList.add("active");
  });
});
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
})();
