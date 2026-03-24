const produtos = [
  {
    id: 1,
    nome: "Fone Bluetooth Pro",
    cat: "eletronicos",
    preco: 189.9,
    precoOld: 299.9,
    emoji: "🎧",
    stars: "★★★★★",
    badge: "37% off",
  },
  {
    id: 2,
    nome: "Smartwatch Fit X3",
    cat: "eletronicos",
    preco: 349.0,
    precoOld: 499.0,
    emoji: "⌚",
    stars: "★★★★☆",
    badge: "30% off",
  },
  {
    id: 3,
    nome: "Carregador 65W GaN",
    cat: "eletronicos",
    preco: 89.9,
    precoOld: null,
    emoji: "🔌",
    stars: "★★★★★",
    badge: null,
  },
  {
    id: 4,
    nome: "Luminária LED",
    cat: "casa",
    preco: 79.9,
    precoOld: 119.0,
    emoji: "💡",
    stars: "★★★★☆",
    badge: "33% off",
  },
  {
    id: 5,
    nome: "Jogo de Panelas",
    cat: "casa",
    preco: 259.9,
    precoOld: 380.0,
    emoji: "🍳",
    stars: "★★★★★",
    badge: "32% off",
  },
  {
    id: 6,
    nome: "Vaso Minimalista",
    cat: "casa",
    preco: 49.9,
    precoOld: null,
    emoji: "🪴",
    stars: "★★★☆☆",
    badge: null,
  },
  {
    id: 7,
    nome: "Camiseta Oversized",
    cat: "moda",
    preco: 59.9,
    precoOld: 89.9,
    emoji: "👕",
    stars: "★★★★☆",
    badge: "33% off",
  },
  {
    id: 8,
    nome: "Tênis Runner Flex",
    cat: "esporte",
    preco: 219.0,
    precoOld: 319.0,
    emoji: "👟",
    stars: "★★★★★",
    badge: "31% off",
  },
  {
    id: 9,
    nome: "Kit Skincare",
    cat: "beleza",
    preco: 129.9,
    precoOld: 179.9,
    emoji: "🧴",
    stars: "★★★★☆",
    badge: "28% off",
  },
  {
    id: 10,
    nome: "Mochila Urbana",
    cat: "moda",
    preco: 149.9,
    precoOld: null,
    emoji: "🎒",
    stars: "★★★★★",
    badge: null,
  },
  {
    id: 11,
    nome: "Bola de Futebol",
    cat: "esporte",
    preco: 69.9,
    precoOld: 99.9,
    emoji: "⚽",
    stars: "★★★★☆",
    badge: "30% off",
  },
  {
    id: 12,
    nome: "Perfume Floral",
    cat: "beleza",
    preco: 189.0,
    precoOld: 249.0,
    emoji: "🌸",
    stars: "★★★★★",
    badge: "24% off",
  },
];

let carrinho = [];
let catAtual = "todos";
let ordemAtual = "relevancia";
let busca = "";

const stripe = Stripe(window.STRIPE_PUBLIC_KEY);
function renderizar() {
  let lista = [...produtos];

  if (catAtual !== "todos") lista = lista.filter((p) => p.cat === catAtual);
  if (busca)
    lista = lista.filter((p) =>
      p.nome.toLowerCase().includes(busca.toLowerCase()),
    );
  if (ordemAtual === "menor") lista.sort((a, b) => a.preco - b.preco);
  if (ordemAtual === "maior") lista.sort((a, b) => b.preco - a.preco);
  if (ordemAtual === "desconto") lista = lista.filter((p) => p.badge);

  const grid = document.getElementById("prod-grid");

  if (lista.length === 0) {
    grid.innerHTML =
      '<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:3rem;">Nenhum produto encontrado.</p>';
    return;
  }

  grid.innerHTML = lista
    .map(
      (p) => `
    <div class="prod-card">
      <div class="prod-thumb" style="background:var(--surface);">
        ${p.badge ? `<span class="prod-badge">${p.badge}</span>` : ""}
        <span class="prod-fav" title="Favoritar">♡</span>
        <span style="font-size:3.5rem">${p.emoji}</span>
      </div>
      <div class="prod-body">
        <p class="prod-cat">${p.cat}</p>
        <p class="prod-name">${p.nome}</p>
        <p class="prod-stars">${p.stars}</p>
        <div class="prod-footer">
          <div>
            <span class="prod-price">R$ ${p.preco.toFixed(2).replace(".", ",")}</span>
            ${p.precoOld ? `<span class="prod-price-old">R$ ${p.precoOld.toFixed(2).replace(".", ",")}</span>` : ""}
          </div>
          <button class="add-btn" onclick="addCarrinho(${p.id})">+ Adicionar</button>
        </div>
      </div>
    </div>
  `,
    )
    .join("");
}

function addCarrinho(id) {
  const prod = produtos.find((p) => p.id === id);
  const existe = carrinho.find((p) => p.id === id);

  if (existe) {
    existe.qty++;
  } else {
    carrinho.push({ ...prod, qty: 1 });
  }

  atualizarCarrinho();
  abrirCarrinho();
}

function removerItem(id) {
  carrinho = carrinho.filter((p) => p.id !== id);
  atualizarCarrinho();
}

function atualizarCarrinho() {
  const total = carrinho.reduce((acc, p) => acc + p.preco * p.qty, 0);
  const count = carrinho.reduce((acc, p) => acc + p.qty, 0);

  document.getElementById("cart-count").textContent = count;

  const itemsEl = document.getElementById("cart-items");
  const footerEl = document.getElementById("cart-footer");

  if (carrinho.length === 0) {
    itemsEl.innerHTML =
      '<div class="cart-empty"><span class="cart-empty-icon">🛒</span><p>Seu carrinho está vazio</p></div>';
    footerEl.style.display = "none";
    return;
  }

  itemsEl.innerHTML = carrinho
    .map(
      (p) => `
    <div class="cart-item">
      <div class="cart-item-thumb">${p.emoji}</div>
      <div class="cart-item-info">
        <p class="cart-item-name">${p.nome} ${p.qty > 1 ? `(${p.qty}x)` : ""}</p>
        <p class="cart-item-price">R$ ${(p.preco * p.qty).toFixed(2).replace(".", ",")}</p>
      </div>
      <button class="cart-item-remove" onclick="removerItem(${p.id})">✕</button>
    </div>
  `,
    )
    .join("");

  footerEl.style.display = "block";
  document.getElementById("cart-total").textContent =
    `R$ ${total.toFixed(2).replace(".", ",")}`;
}

function abrirCarrinho() {
  document.getElementById("cart-overlay").classList.add("open");
  document.getElementById("cart-panel").classList.add("open");
}

function toggleCart() {
  document.getElementById("cart-overlay").classList.toggle("open");
  document.getElementById("cart-panel").classList.toggle("open");
}

function finalizar() {
  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio!");
    return;
  }

  const lineItems = carrinho.map((item) => ({
    price_data: {
      currency: "brl",
      product_data: {
        name: item.nome,
      },
      unit_amount: Math.round(item.preco * 100),
    },
    quantity: item.qty,
  }));

  fetch(window.location.origin + "/create-checkout-session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      line_items: lineItems,
      success_url: window.location.origin + "/success",
      cancel_url: window.location.origin,
    }),
  })
    .then((response) => response.json())
    .then((session) => {
      return stripe.redirectToCheckout({ sessionId: session.id });
    })
    .then((result) => {
      if (result.error) {
        alert(result.error.message);
      }
    })
    .catch((error) => {
      console.error("Erro:", error);
      alert("Erro ao processar pagamento. Tente novamente.");
    });
}

function filtrarCategoria(cat, el) {
  catAtual = cat;
  document
    .querySelectorAll(".cat-card")
    .forEach((c) => c.classList.remove("active"));
  el.classList.add("active");
  renderizar();
  return false;
}

function ordenar(ordem, el) {
  ordemAtual = ordem;
  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  el.classList.add("active");
  renderizar();
}

function filtrarProdutos(texto) {
  busca = texto;
  renderizar();
}

renderizar();
