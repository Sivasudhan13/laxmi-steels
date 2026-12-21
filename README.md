# LEXMI STEELS – Premium Interior & Exterior Architectural Steel Platform

Full-stack MERN (MongoDB, Express.js, React, Node.js) web application for **LEXMI STEELS**, featuring a luxury architectural customer-facing website, a square-feet-based quotation estimator, an enquiry cart, and a comprehensive JWT-protected admin dashboard.

---

## Project Structure

```text
laxmi-steels/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB & Cloudinary config
│   │   ├── controllers/    # REST API controllers
│   │   ├── middleware/     # JWT auth, error handling, Multer upload
│   │   ├── models/         # 11 Mongoose models
│   │   ├── routes/         # Express route definitions + SEO routes
│   │   ├── services/       # PDFKit Quotation & Enquiry PDF generator
│   │   ├── utils/          # Seed script, ID generator, sanitizer, logger
│   │   ├── validators/     # Zod request schemas
│   │   └── server.js       # Express app entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Footer, ProductCard, QuotationCalculator, etc.
│   │   ├── context/        # AuthContext, CartContext, SiteContext
│   │   ├── layouts/        # CustomerLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── customer/   # Home, Products, ProductDetail, Categories, Projects, About, Reviews, Contact, Cart
│   │   │   └── admin/      # Login, Overview, Products, Categories, Enquiries, Quotations, Customers, Reviews, Projects, Company, Content, Statistics, Settings
│   │   ├── routes/         # AppRoutes with protected admin routes
│   │   ├── services/       # Axios API client
│   │   ├── styles/         # Tailwind CSS & theme styles
│   │   └── utils/          # Sq.ft quotation math, WhatsApp URL builder, formatting
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Setup & Installation

### 1. Backend Configuration

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas connection string, a strong `JWT_SECRET`, initial admin seed credentials, and optional Cloudinary credentials (if omitted, uploaded images are stored locally in `backend/src/uploads/`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lexmi_steels?retryWrites=true&w=majority
JWT_SECRET=your_64_char_secret
FRONTEND_URL=http://localhost:5173
ADMIN_SEED_EMAIL=admin@lexmisteels.com
ADMIN_SEED_PASSWORD=ChangeMeStrong!2026
```

Install dependencies and seed the database (creates initial admin, 24 architectural categories, sample products, projects, and default site settings):

```bash
npm install
npm run seed
npm run dev
```

### 2. Frontend Configuration

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Customer Website: `http://localhost:5173`
- Admin Portal: `http://localhost:5173/admin/login`

---

## Key Features

- **Customer Website**: Compact luxury hero with immediate product showcase, dynamic Interior/Exterior/Custom categories, product filtering/search/sorting/pagination, image zoom gallery, Square-Feet Quotation Calculator (feet + inches or direct sq.ft.), localStorage Enquiry Cart, individual product enquiry with reference image upload, portfolio with before/after view, and verified customer reviews.
- **Admin Dashboard**: Real MongoDB analytics & Recharts visualizations, full CRUD for Products, Categories, Projects, and Reviews, Enquiry status workflow with WhatsApp integration & PDF export, Quotation builder with PDFKit export, Customer directory, Company Info, Website Content/SEO, and Statistics visibility controls.

---

## Deployment Notes

- **Backend**: Deploy to Render, Railway, or AWS EC2/ECS. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (your deployed frontend domain), and Cloudinary environment variables for persistent cloud image storage.
- **Frontend**: Run `npm run build` inside `frontend/` and deploy `frontend/dist/` to Vercel, Netlify, or Cloudflare Pages with `VITE_API_URL` pointing to your deployed backend `/api` URL.
