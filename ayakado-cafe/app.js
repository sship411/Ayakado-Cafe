// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Only run ordering logic on order page
const cartCountEl = document.getElementById("cartCount");

const menuData = [
  // Breakfast
  { id:"b1", category:"breakfast", name:"Tamago Sando", price:650, desc:"Soft egg sandwich, lightly seasoned." },
  { id:"b2", category:"breakfast", name:"Avocado Toast", price:800, desc:"Avocado, olive oil, lemon, toasted bread." },
  { id:"b3", category:"breakfast", name:"French Toast", price:900, desc:"Classic sweet toast, served warm." },
  { id:"b4", category:"breakfast", name:"Morning Set (Coffee + Toast)", price:700, desc:"Simple set to start your day." },

  // Lunch (includes Egusi & Fufu)
  { id:"l1", category:"lunch", name:"Egusi Soup + Fufu", price:1450, desc:"Rich egusi soup served with fufu." },
  { id:"l2", category:"lunch", name:"Chicken Teriyaki Plate", price:1200, desc:"Rice + teriyaki chicken + salad." },
  { id:"l3", category:"lunch", name:"Veggie Curry Rice", price:1100, desc:"Vegetable curry with steamed rice." },
  { id:"l4", category:"lunch", name:"Daily Pasta", price:1150, desc:"Ask staff for today’s pasta." },

  // Dinner (includes Egusi & Fufu)
  { id:"d1", category:"dinner", name:"Egusi Soup + Fufu", price:1650, desc:"Dinner portion egusi soup with fufu." },
  { id:"d2", category:"dinner", name:"Grilled Chicken & Salad", price:1500, desc:"Grilled chicken with fresh salad." },
  { id:"d3", category:"dinner", name:"Beef Stew + Bread", price:1600, desc:"Slow-cooked stew with bread." },
  { id:"d4", category:"dinner", name:"Seasonal Soup & Plate", price:1400, desc:"Seasonal soup with a side plate." },

  // Drinks
  { id:"dr1", category:"drinks", name:"House Coffee", price:450, desc:"Hot coffee." },
  { id:"dr2", category:"drinks", name:"Cafe Latte", price:550, desc:"Espresso + milk." },
  { id:"dr3", category:"drinks", name:"Matcha Latte", price:650, desc:"Matcha + milk." },
  { id:"dr4", category:"drinks", name:"Iced Tea", price:450, desc:"Refreshing iced tea." }
];

const cart = new Map(); // id -> quantity

function yen(n){ return `¥${n.toLocaleString("ja-JP")}`; }

function addToCart(itemId){
  cart.set(itemId, (cart.get(itemId) || 0) + 1);
  renderCart();
}

function removeFromCart(itemId){
  const q = cart.get(itemId) || 0;
  if (q <= 1) cart.delete(itemId);
  else cart.set(itemId, q - 1);
  renderCart();
}

function clearCart(){
  cart.clear();
  renderCart();
}

function renderItems(category, containerId){
  const container = document.getElementById(containerId);
  if (!container) return;

  const items = menuData.filter(m => m.category === category);
  container.innerHTML = items.map(item => `
    <div class="item">
      <div class="row">
        <div class="name">${item.name}</div>
        <div class="price">${yen(item.price)}</div>
      </div>
      <div class="desc">${item.desc}</div>
      <button class="btn add" data-add="${item.id}">Add to Cart</button>
    </div>
  `).join("");

  container.querySelectorAll("[data-add]").forEach(btn=>{
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

function renderCart(){
  // Update badge
  const totalCount = Array.from(cart.values()).reduce((a,b)=>a+b,0);
  if (cartCountEl) cartCountEl.textContent = String(totalCount);

  const cartList = document.getElementById("cartList");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartList || !cartTotal) return;

  if (cart.size === 0){
    cartList.classList.add("muted");
    cartList.innerHTML = "No items yet.";
    cartTotal.textContent = yen(0);
    const links = document.getElementById("orderLinks");
    if (links) links.classList.add("hidden");
    return;
  }

  cartList.classList.remove("muted");

  let total = 0;
  const lines = Array.from(cart.entries()).map(([id, qty])=>{
    const item = menuData.find(m=>m.id===id);
    const lineTotal = item.price * qty;
    total += lineTotal;

    return `
      <div class="cart-line">
        <div>
          <b>${item.name}</b><br/>
          <span class="muted">${yen(item.price)} × ${qty}</span>
        </div>
        <div style="text-align:right">
          <div><b>${yen(lineTotal)}</b></div>
          <div style="display:flex; gap:6px; justify-content:flex-end; margin-top:6px;">
            <button class="btn" data-minus="${id}" title="Remove one">−</button>
            <button class="btn" data-plus="${id}" title="Add one">+</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  cartList.innerHTML = lines;
  cartTotal.textContent = yen(total);

  cartList.querySelectorAll("[data-plus]").forEach(b=>{
    b.addEventListener("click", ()=>addToCart(b.dataset.plus));
  });
  cartList.querySelectorAll("[data-minus]").forEach(b=>{
    b.addEventListener("click", ()=>removeFromCart(b.dataset.minus));
  });
}

// Hook buttons on order page
const clearBtn = document.getElementById("clearCart");
if (clearBtn) clearBtn.addEventListener("click", clearCart);

// Form submit: create WhatsApp + Email message
const orderForm = document.getElementById("orderForm");
if (orderForm){
  orderForm.addEventListener("submit", (e)=>{
    e.preventDefault();

    if (cart.size === 0){
      alert("Your cart is empty. Please add items first.");
      return;
    }

    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();
    const notes = document.getElementById("custNotes").value.trim();

    let total = 0;
    const itemsText = Array.from(cart.entries()).map(([id, qty])=>{
      const item = menuData.find(m=>m.id===id);
      const lineTotal = item.price * qty;
      total += lineTotal;
      return `- ${item.name} x${qty} (${yen(lineTotal)})`;
    }).join("\n");

    const msg =
`Hello AYAKADO CAFE ☕️
Order Request:
Name: ${name}
Phone: ${phone}

Items:
${itemsText}

Total: ${yen(total)}
Notes: ${notes || "None"}

Thank you!`;

    const encoded = encodeURIComponent(msg);

    // WhatsApp
    const sendWA = document.getElementById("sendWA");
    if (sendWA){
      sendWA.href = `https://wa.me/818045559494?text=${encoded}`;
    }

    // Email
    const sendEmail = document.getElementById("sendEmail");
    if (sendEmail){
      sendEmail.href = `mailto:neyoayaka@gmail.com?subject=${encodeURIComponent("AYAKADO CAFE Order")}&body=${encoded}`;
    }

    const links = document.getElementById("orderLinks");
    if (links) links.classList.remove("hidden");
  });

  // Render menu items
  renderItems("breakfast", "breakfastItems");
  renderItems("lunch", "lunchItems");
  renderItems("dinner", "dinnerItems");
  renderItems("drinks", "drinkItems");

  renderCart();
}