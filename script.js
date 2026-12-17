(function () {
  var WA = "923337075999";
  var products = window.PRODUCTS || [];
  function money(n) { return "Rs." + n.toLocaleString("en-PK"); }

  document.getElementById("year").textContent = new Date().getFullYear();

  // Category filter
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll("#productGrid .card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        card.style.display = (f === "all" || card.getAttribute("data-cat") === f) ? "" : "none";
      });
    });
  });

  // Product detail dialog
  var dialog = document.getElementById("detailDialog");
  var content = document.getElementById("dialogContent");
  document.querySelectorAll("[data-detail]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var p = products[Number(btn.getAttribute("data-detail"))];
      if (!p) return;
      var html = "";
      if (p.img) html += '<img src="/images/' + p.img + '" alt="">';
      html += '<div class="modal-body"><span class="cat">' + p.cat + "</span><h3>" + p.name + "</h3>";
      html += "<p>" + p.desc + "</p>";
      p.details.forEach(function (d) {
        html += "<h4>" + d[0] + "</h4><p>" + d[1] + "</p>";
      });
      html += '<div class="price" style="margin:1rem 0"><b>' + money(p.price) + "</b><s>" + money(p.compare) + "</s></div>";
      html += '<a class="btn btn-wa" style="width:100%" href="' + p.order + '" target="_blank" rel="noopener">Order on WhatsApp — ' + money(p.price) + "</a>";
      html += '<p style="font-size:.85rem;margin-top:.9rem">Herbal product — not intended to diagnose, treat, cure or prevent any disease. Results vary.</p></div>';
      content.innerHTML = html;
      if (dialog.showModal) dialog.showModal();
    });
  });
  document.getElementById("dialogClose").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });

  // Order form -> WhatsApp
  var sel = document.getElementById("fProduct");
  var qty = document.getElementById("fQty");
  var total = document.getElementById("orderTotal");
  function updateTotal() {
    var p = products[Number(sel.value)];
    var q = Math.max(1, Number(qty.value) || 1);
    if (p) total.innerHTML = "<b>" + p.name + "</b> × " + q + " = <b>" + money(p.price * q) + "</b><br><small>Delivery charges confirmed on WhatsApp.</small>";
  }
  sel.addEventListener("change", updateTotal);
  qty.addEventListener("input", updateTotal);
  updateTotal();

  document.getElementById("orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = products[Number(sel.value)];
    var q = Math.max(1, Number(qty.value) || 1);
    var name = document.getElementById("fName").value.trim();
    var city = document.getElementById("fCity").value.trim();
    var address = document.getElementById("fAddress").value.trim();
    var msg = "Assalam-o-Alaikum! I want to order from Hope Herbal Store.\n\n" +
      "Name: " + name + "\nCity: " + city + "\nAddress: " + address + "\n\n" +
      "Product: " + p.name + "\nQuantity: " + q + "\nPrice: " + money(p.price) + " x " + q + " = " + money(p.price * q) +
      "\n\nPlease confirm availability, delivery charges and total.";
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank");
  });
})();
