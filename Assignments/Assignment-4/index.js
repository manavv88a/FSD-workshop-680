const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
const PORT = process.env.PORT || 3000;
const dataPath = path.join(__dirname, "requests.json");

app.use(express.json());
app.use(express.static(__dirname));

function readRequests() {
	return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

function writeRequests(requests) {
	fs.writeFileSync(dataPath, `${JSON.stringify(requests, null, 2)}\n`);
}

function validateRequest(request) {
	const required = ["studentName", "email", "category", "description", "priority"];
	return required.every((field) => typeof request[field] === "string" && request[field].trim());
}

app.get("/api/requests", (req, res) => {
	res.json(readRequests());
});

app.get("/api/requests/:id", (req, res) => {
	const request = readRequests().find((item) => item.id === Number(req.params.id));
	if (!request) return res.status(404).json({ error: "Request not found" });
	res.json(request);
});

app.post("/api/requests", (req, res) => {
	if (!validateRequest(req.body)) {
		return res.status(400).json({ error: "Complete all request fields" });
	}

	const requests = readRequests();
	const newRequest = {
		id: requests.length ? Math.max(...requests.map((item) => item.id)) + 1 : 1,
		studentName: req.body.studentName.trim(),
		email: req.body.email.trim(),
		category: req.body.category.trim(),
		description: req.body.description.trim(),
		priority: req.body.priority.trim(),
		createdAt: new Date().toISOString()
	};

	requests.unshift(newRequest);
	writeRequests(requests);
	res.status(201).json(newRequest);
});

app.put("/api/requests/:id", (req, res) => {
	const requests = readRequests();
	const index = requests.findIndex((item) => item.id === Number(req.params.id));
	if (index === -1) return res.status(404).json({ error: "Request not found" });

	const updated = { ...requests[index], ...req.body };
	if (!validateRequest(updated)) {
		return res.status(400).json({ error: "Complete all request fields" });
	}

	for (const field of ["studentName", "email", "category", "description", "priority"]) {
		updated[field] = updated[field].trim();
	}
	updated.id = requests[index].id;
	updated.createdAt = requests[index].createdAt;
	requests[index] = updated;
	writeRequests(requests);
	res.json(updated);
});

app.delete("/api/requests/:id", (req, res) => {
	const requests = readRequests();
	const remaining = requests.filter((item) => item.id !== Number(req.params.id));
	if (remaining.length === requests.length) {
		return res.status(404).json({ error: "Request not found" });
	}

	writeRequests(remaining);
	res.status(204).end();
});

app.listen(PORT, () => {
	console.log(`Campus Help Desk running at http://localhost:${PORT}`);
});
