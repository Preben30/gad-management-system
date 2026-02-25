```markdown
# 🚀 gad-server

A backend server built with **Bun**, **Express**, **TypeScript**, and **Prisma**.

---

## 📦 Installation

Install all dependencies using **Bun**:

```bash
bun install
```

---

## 🧑‍💻 Development

Run the development server with **nodemon**:

```bash
bun run dev
```

This will watch for file changes and automatically restart the server.

---

## ⚙️ Build

Compile TypeScript into JavaScript:

```bash
bun run build
```

---

## ▶️ Production

Start the compiled server:

```bash
bun run start
```

---

## 🧹 Code Quality

Check code formatting and linting with **Biome**:

```bash
bun run lint
```

Automatically format your code:

```bash
bun run format
```

---

## 🗄️ Prisma Commands

Generate Prisma client:

```bash
bun run prisma:generate
```

Run database migrations:

```bash
bun run prisma:migrate
```

Open Prisma Studio (GUI for DB management):

```bash
bun run prisma:studio
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory and define the following variables:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
PORT=3000
```

Example for local development:

```bash
DATABASE_URL="postgresql://postgres:admin@localhost:5432/gad_db"
PORT=3000
```

---

## 🧰 Tech Stack

- **Runtime:** [Bun v1.2.21+](https://bun.com)
- **Language:** TypeScript
- **Framework:** Express
- **ORM:** Prisma
- **Validation:** Zod
- **Linter/Formatter:** Biome

---

## 📁 Project Structure

```
gad-server/
├── src/
│   ├── server.ts        # Entry point of the application
│   ├── routes/          # Express route definitions
│   ├── controllers/     # Business logic handlers
│   ├── services/        # Service layer for reusable logic
│   └── prisma/          # Prisma client setup
├── prisma/
│   └── schema.prisma    # Prisma schema definition
├── .env                 # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🧾 Scripts Reference

Below are all available npm/bun scripts from your `package.json`:

| Script | Description |
|--------|--------------|
| `dev` | Run development mode using nodemon |
| `build` | Compile TypeScript to JavaScript |
| `start` | Run compiled server using Bun |
| `lint` | Check code formatting and linting |
| `format` | Automatically fix linting issues |
| `prisma:generate` | Generate Prisma client |
| `prisma:migrate` | Run Prisma database migrations |
| `prisma:studio` | Open Prisma Studio |

---

## 🧱 Requirements

- [Bun v1.2.21+](https://bun.com)
- [PostgreSQL](https://www.postgresql.org/)
- [Node.js (optional, for type checking and tools)](https://nodejs.org/)

---

## 🧠 Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/gad-server.git
   cd gad-server
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Setup your `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Run Prisma migrations:
   ```bash
   bun run prisma:migrate
   ```

5. Start the development server:
   ```bash
   bun run dev
   ```

6. Visit your API at:
   ```
   http://localhost:3000
   ```

---

## 🧾 Notes

This project was initialized with:

```bash
bun init
```

and runs on **Bun v1.2.21** or later.

---

## 📜 License

This project is licensed under the **MIT License**.
```
