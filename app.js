import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();
const port = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let nextId = 3;
const posts = [
  {
    id: 1,
    title: "A small place for ideas",
    body: "This is a simple blog for writing down thoughts worth keeping. Create a post, return to it later, and shape it as your thinking changes.",
    createdAt: new Date("2026-07-30T09:00:00")
  },
  {
    id: 2,
    title: "Why simple tools last",
    body: "The best tools often do one thing clearly. They stay out of the way and let the work remain the focus.",
    createdAt: new Date("2026-07-31T08:30:00")
  }
];

function findPost(id) {
  return posts.find((post) => post.id === Number(id));
}

app.get("/", (req, res) => {
  res.render("index", { posts: [...posts].reverse() });
});

app.get("/posts/new", (req, res) => {
  res.render("form", {
    pageTitle: "New post",
    heading: "Write something",
    action: "/posts",
    post: { title: "", body: "" }
  });
});

app.post("/posts", (req, res) => {
  const title = req.body.title?.trim();
  const body = req.body.body?.trim();

  if (!title || !body) {
    return res.status(400).render("form", {
      pageTitle: "New post",
      heading: "Write something",
      action: "/posts",
      post: { title, body },
      error: "Please add both a title and some text."
    });
  }

  posts.push({ id: nextId++, title, body, createdAt: new Date() });
  res.redirect("/");
});

app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");
  res.render("post", { post });
});

app.get("/posts/:id/edit", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");

  res.render("form", {
    pageTitle: "Edit post",
    heading: "Edit post",
    action: `/posts/${post.id}/edit`,
    post
  });
});

app.post("/posts/:id/edit", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");

  const title = req.body.title?.trim();
  const body = req.body.body?.trim();

  if (!title || !body) {
    return res.status(400).render("form", {
      pageTitle: "Edit post",
      heading: "Edit post",
      action: `/posts/${post.id}/edit`,
      post: { ...post, title, body },
      error: "Please add both a title and some text."
    });
  }

  post.title = title;
  post.body = body;
  res.redirect(`/posts/${post.id}`);
});

app.post("/posts/:id/delete", (req, res) => {
  const index = posts.findIndex((post) => post.id === Number(req.params.id));
  if (index === -1) return res.status(404).render("404");
  posts.splice(index, 1);
  res.redirect("/");
});

app.use((req, res) => {
  res.status(404).render("404");
});

const server = app.listen(port, () => {
  console.log(`Simple Notes is running at http://localhost:${port}`);
});

export { app, server };
