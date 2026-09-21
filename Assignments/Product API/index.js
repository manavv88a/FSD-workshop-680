const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let products = [
	{
		id: 1,
		name: "Aero Laptop Pro",
		category: "Electronics",
		price: 89999,
		stock: 12,
		description: "A lightweight laptop for focused work and creative projects."
	},
	{
		id: 2,
		name: "Orbit Mechanical Keyboard",
		category: "Accessories",
		price: 7499,
		stock: 28,
		description: "A compact mechanical keyboard with tactile switches."
	},
	{
		id: 3,
		name: "Pixel USB-C Hub",
		category: "Accessories",
		price: 2499,
		stock: 6,
		description: "Seven ports in a pocket-sized aluminium hub."
	}
];

const productPayload = (body) => ({
	name: typeof body.name === "string" ? body.name.trim() : "",
	category: typeof body.category === "string" ? body.category.trim() : "",
	price: Number(body.price),
	stock: Number(body.stock),
	description: typeof body.description === "string" ? body.description.trim() : ""
});

const validateProduct = (product) => {
	if (!product.name) return "Product name is required.";
	if (!product.category) return "Category is required.";
	if (!Number.isFinite(product.price) || product.price < 0) return "Price must be a non-negative number.";
	if (!Number.isInteger(product.stock) || product.stock < 0) return "Stock must be a non-negative whole number.";
	return null;
};

app.get("/api/products", (req, res) => {
	const search = String(req.query.search || "").toLowerCase().trim();
	const category = String(req.query.category || "").toLowerCase().trim();
	const filteredProducts = products.filter((product) => {
		const matchesSearch = !search || `${product.name} ${product.description}`.toLowerCase().includes(search);
		const matchesCategory = !category || product.category.toLowerCase() === category;
		return matchesSearch && matchesCategory;
	});

	res.json(filteredProducts);
});

app.get("/api/products/:id", (req, res) => {
	const product = products.find((item) => item.id === Number(req.params.id));
	if (!product) return res.status(404).json({ message: "Product not found." });
	res.json(product);
});

app.post("/api/products", (req, res) => {
	const product = productPayload(req.body);
	const error = validateProduct(product);
	if (error) return res.status(400).json({ message: error });

	const newProduct = {
		id: products.length ? Math.max(...products.map((item) => item.id)) + 1 : 1,
		...product
	};
	products.push(newProduct);
	res.status(201).json(newProduct);
});

app.put("/api/products/:id", (req, res) => {
	const index = products.findIndex((item) => item.id === Number(req.params.id));
	if (index === -1) return res.status(404).json({ message: "Product not found." });

	const product = productPayload({ ...products[index], ...req.body });
	const error = validateProduct(product);
	if (error) return res.status(400).json({ message: error });

	products[index] = { id: products[index].id, ...product };
	res.json(products[index]);
});

app.delete("/api/products/:id", (req, res) => {
	const index = products.findIndex((item) => item.id === Number(req.params.id));
	if (index === -1) return res.status(404).json({ message: "Product not found." });
	const [deletedProduct] = products.splice(index, 1);
	res.json({ message: "Product deleted.", product: deletedProduct });
});

app.use((req, res) => {
	res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
	console.log(`Product manager running at http://localhost:${port}`);
});
