const { useEffect, useState } = React;

const emptyForm = { name: "", category: "Electronics", price: "", stock: "", description: "" };
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category !== "All") params.set("category", category);
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error("Could not load products.");
      setProducts(await response.json());
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, [search, category]);

  const submitProduct = async (event) => {
    event.preventDefault();
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await response.json();
    if (!response.ok) return setError(data.message);
    setForm(emptyForm);
    setEditingId(null);
    await loadProducts();
  };

  const removeProduct = async (id) => {
    if (!window.confirm("Remove this product from the catalogue?")) return;
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (response.ok) await loadProducts();
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({ ...product, price: String(product.price), stock: String(product.stock) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);
  const lowStock = products.filter((product) => product.stock < 10).length;

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">S</span><span>STOCKROOM</span></div><span className="api-status"><i></i> REST API LIVE</span></header>
    <section className="hero"><div><p className="eyebrow">INVENTORY CONTROL / 01</p><h1>Product<br /><em>manager.</em></h1><p className="intro">A calm command centre for your catalogue, powered by a simple Express REST API.</p></div><div className="hero-stamp">{new Date().getFullYear()}<span>CATALOGUE<br />WORKSPACE</span></div></section>
    <section className="metrics"><div><span>PRODUCTS</span><strong>{products.length}</strong></div><div><span>IN STOCK VALUE</span><strong>{money.format(totalValue)}</strong></div><div><span>LOW STOCK</span><strong className={lowStock ? "warning" : ""}>{lowStock.toString().padStart(2, "0")}</strong></div></section>
    <section className="workspace">
      <div className="panel form-panel"><div className="panel-heading"><div><p className="eyebrow">{editingId ? "EDIT ITEM" : "NEW ITEM"}</p><h2>{editingId ? "Update product" : "Add a product"}</h2></div>{editingId && <button className="text-button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}</div>
        <form onSubmit={submitProduct}><label>Product name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Studio Headphones" /></label><div className="form-row"><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Electronics</option><option>Accessories</option><option>Office</option><option>Home</option></select></label><label>Price (INR)<input required min="0" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0" /></label><label>Stock<input required min="0" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" /></label></div><label>Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A short description of the product" /></label>{error && <p className="error">{error}</p>}<button className="primary-button" type="submit">{editingId ? "Save changes" : "Add to catalogue"}<span>↗</span></button></form>
      </div>
      <div className="catalogue"><div className="catalogue-heading"><div><p className="eyebrow">LIVE CATALOGUE</p><h2>All products <sup>{products.length}</sup></h2></div><div className="filters"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." /><select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option><option>Electronics</option><option>Accessories</option><option>Office</option><option>Home</option></select></div></div>{loading ? <p className="empty">Loading catalogue...</p> : products.length === 0 ? <p className="empty">No products match this view.</p> : <div className="product-list">{products.map((product) => <article className="product" key={product.id}><div className="product-id">#{String(product.id).padStart(3, "0")}</div><div className="product-info"><h3>{product.name}</h3><p>{product.description || "No description provided."}</p></div><span className="category">{product.category}</span><strong className="product-price">{money.format(product.price)}</strong><span className={`stock ${product.stock < 10 ? "low" : ""}`}>{product.stock} in stock</span><div className="actions"><button title="Edit product" onClick={() => editProduct(product)}>✎</button><button title="Delete product" onClick={() => removeProduct(product.id)}>×</button></div></article>)}</div>}</div>
    </section>
    <footer><span>BUILT WITH REACT + EXPRESS</span><span>PRODUCT API / v1</span></footer>
  </main>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);