# Gharcha Swad (घरचा स्वाद) — Marathi Kitchen

**Full-stack production-ready food service application for a single-vendor Marathi kitchen.**

## 🌟 Features

### Core Functionality
- 🍛 **Menu Management**: Admin can add/edit/remove dishes with Marathi-first UI
- 🖼️ **Auto-Expiring Images**: Dish images automatically expire and clean up after 12 hours
- 📱 **WhatsApp Status Generation**: Auto-generates menu status with Marathi text + banner image
- 🔐 **OTP Authentication**: Secure Speakeasy OTP via WhatsApp/SMS
- 🛒 **Shopping Cart**: Zustand-powered cart with localStorage persistence
- 📊 **Admin Dashboard**: Preview, copy, download, and send WhatsApp menu status

### Technical Highlights
- **12-Hour Image TTL**: Automatic Cloudinary cleanup with MongoDB TTL indices
- **WhatsApp Integration**: Twilio-powered messaging with banner generation
- **Zod Validation**: Full request schema validation on all API routes
- **React Query**: Optimized data fetching with automatic cache management
- **Marathi-Forward**: Custom color palette and Devanagari font support

---

## 🎨 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| **Brick** | `#BB2222` | Primary brand color, CTAs |
| **Sunflower** | `#FFC14D` | Accents, highlights |
| **Bronze** | `#D4A144` | Secondary actions |
| **Khaki** | `#514128` | Text, typography |
| **Almond** | `#F8E0CB` | Background, cards |
| **White** | `#FFFFFF` | Contrast |

---

## 📦 Tech Stack

### Frontend
- **Next.js 14** (TypeScript)
- **TailwindCSS** (Custom palette)
- **React Query** (TanStack)
- **Zustand** (State management)
- **Framer Motion** (Animations)

### Backend
- **Next.js API Routes**
- **MongoDB + Mongoose** (No Postgres/Prisma)
- **Cloudinary** (Image storage with auto-cleanup)
- **Twilio** (WhatsApp + SMS)
- **Speakeasy** (OTP generation)
- **Zod** (Validation)

### Services
- **MongoDB**: Database
- **Cloudinary**: Image CDN with transformations
- **Twilio**: WhatsApp/SMS notifications
- **Nodemailer**: Email (dev/testing)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- MongoDB instance (local or Atlas)
- Cloudinary account
- Twilio account (for WhatsApp/SMS)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Gharcha_Swad

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your credentials
# - MongoDB URI
# - Cloudinary credentials
# - Twilio credentials
# - JWT secret

# Run development server
npm run dev
```

Visit `http://localhost:3000` to view the app.

---

## 🔧 Environment Variables

Create a `.env` file with the following:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/gharcha_swad

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
TWILIO_SMS_NUMBER=+1234567890

# JWT
JWT_SECRET=your_jwt_secret_key

# Admin WhatsApp (for receiving WA status)
ADMIN_WHATSAPP_NUMBER=whatsapp:+919876543210

# App Settings
IMAGE_TTL_HOURS=12
WA_STATUS_VALIDITY_HOURS=12

# API Base URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 📂 Project Structure

```
Gharcha_Swad/
├── src/
│   ├── models/              # Mongoose models
│   │   ├── User.ts
│   │   ├── Admin.ts
│   │   ├── MenuItem.ts
│   │   ├── Order.ts
│   │   ├── ImageRecord.ts
│   │   └── WaStatus.ts
│   ├── lib/                 # Utilities
│   │   ├── mongo.ts         # MongoDB connection
│   │   ├── cloudinary.ts    # Image upload/delete/banner generation
│   │   ├── twilioHelpers.ts # WhatsApp/SMS helpers
│   │   ├── generateWaStatus.ts # WA status generator
│   │   └── cleanup.ts       # 12hr image cleanup
│   ├── pages/
│   │   ├── api/             # API routes
│   │   │   ├── auth/        # OTP request/verify
│   │   │   ├── menu/        # CRUD operations
│   │   │   └── wa/          # WhatsApp status APIs
│   │   └── admin/           # Admin dashboard
│   ├── components/          # React components
│   ├── stores/              # Zustand stores
│   │   └── cart.ts
│   ├── hooks/               # React Query hooks
│   │   └── useMenu.ts
│   └── styles/
│       └── globals.css
├── scripts/
│   └── cron-wa-status.js    # Cron job for cleanup
├── tailwind.config.ts       # Tailwind configuration
├── package.json
└── README.md
```

---

## 🔄 WhatsApp Status Feature

### How It Works

1. **Trigger Events**:
   - Menu update (POST/PUT/DELETE `/api/menu`)
   - 12-hour cleanup job
   - Manual "Generate Now" button in admin dashboard

2. **Generation Process**:
   - Fetch all available menu items (exclude expired images)
   - Create Marathi-first text summary (<= 500 chars)
   - Generate 1200x630 banner using Cloudinary transformations
   - Store in `WaStatus` collection with 12-hour validity

3. **Admin Actions**:
   - **Preview**: View latest status (text + image)
   - **Copy**: Copy Marathi text to clipboard
   - **Download**: Open banner in new tab
   - **Send**: Send to admin WhatsApp via Twilio

### Example Marathi Text

```
🍛 घरचा स्वाद — आजचे खाद्यपदार्थ:

1. पोळी भाजी — ₹80
2. मिसळ — ₹90
3. वरण भात — ₹100

 हा मेनू पुढील १२ तासांसाठी वैध आहे.
(Gharcha Swad — Valid for next 12 hrs)
```

---

## ⏰ 12-Hour Image Cleanup

### Automatic Cleanup

Images are automatically deleted after 12 hours:

1. **Cron Job**: Runs every 12 hours via `scripts/cron-wa-status.js`
2. **Cleanup Process**:
   - Find expired images in `ImageRecord`
   - Delete from Cloudinary
   - Remove from MongoDB
   - Clear `MenuItem.imageUrl`
   - Regenerate WhatsApp status

### Manual Cleanup

```bash
# Run cleanup script manually
npm run cron:cleanup
```

---

## 🔐 Authentication Flow

### User Authentication (OTP)

1. **Request OTP**: `POST /api/auth/request-otp`
   - Generates 6-digit OTP via Speakeasy
   - Sends to user via WhatsApp or SMS
   - OTP expires in 5 minutes

2. **Verify OTP**: `POST /api/auth/verify-otp`
   - Validates OTP and expiry
   - Issues JWT token (valid 7 days)
   - Marks user as verified

### Admin Authentication

Admin login uses username/password with bcrypt hashing (implement separately).

---

## 📡 API Routes

### Menu Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | Get all menu items (exclude expired images) |
| POST | `/api/menu` | Create menu item (admin) |
| GET | `/api/menu/[id]` | Get single item |
| PUT | `/api/menu/[id]` | Update item (admin) |
| DELETE | `/api/menu/[id]` | Delete item (admin) |

### WhatsApp Status

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/wa/generate` | Generate WA status |
| GET | `/api/wa/latest` | Get latest status |
| POST | `/api/wa/send` | Send to admin WhatsApp |

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/request-otp` | Request OTP |
| POST | `/api/auth/verify-otp` | Verify OTP & get token |

---

## 🛠️ Development Scripts

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run image cleanup cron
npm run cron:cleanup
```

---

## 🌐 Marathi UI Strings

| English | Marathi |
|---------|---------|
| Header | घरचा स्वाद |
| Menu | आजचे खाद्यपदार्थ |
| Add to Cart | कार्टमध्ये टाका |
| Checkout | चेकआउट |
| Add Dish (Admin) | वाणगी जोडा |
| Edit Dish | वाणगी संपादित करा |
| Image Expired | छायाचित्र कालबाह्य झाले आहे — १२ तासानंतर पुन्हा अपलोड करा |
| Request OTP | ओटीपी मागवा |
| Verify OTP | ओटीपी पडताळा |

---

## 📚 Database Models

### User
- **Fields**: phone, name, email, otp, otpExpiry, verified
- **Auth**: OTP-based with 5-minute expiry

### Admin
- **Fields**: username, password (bcrypt), phone, role
- **Auth**: Username/password

### MenuItem
- **Fields**: nameMarathi, nameEnglish, description, price, category, imageUrl, imageUploadedAt, available
- **TTL**: Images expire after 12 hours

### ImageRecord
- **Fields**: publicId, url, uploadedAt, expiresAt, resourceType, associatedId
- **TTL**: Auto-deleted by MongoDB after expiresAt

### WaStatus
- **Fields**: text, imageUrl, generatedAt, validUntil, sourceTrigger, menuSnapshot
- **Validity**: 12 hours

### Order
- **Fields**: user, items[], totalAmount, status, deliveryAddress, phoneNumber
- **Status**: pending, confirmed, preparing, ready, delivered, cancelled

---

## 🎯 Production Deployment

### Recommended Stack
- **Hosting**: Vercel (Next.js)
- **Database**: MongoDB Atlas
- **CDN**: Cloudinary
- **Messaging**: Twilio

### Deployment Steps

1. **Push to GitHub**
2. **Connect Vercel** to repository
3. **Add Environment Variables** in Vercel dashboard
4. **Deploy**: Vercel auto-deploys on push
5. **Setup Cron**: Use Vercel Cron or external service

---

## 🐛 Troubleshooting

### Images Not Deleting

- Check `IMAGE_TTL_HOURS` in `.env`
- Verify Cloudinary credentials
- Check MongoDB TTL indices: `db.imagerecords.getIndexes()`

### WhatsApp Not Sending

- Verify Twilio credentials
- Check `ADMIN_WHATSAPP_NUMBER` format: `whatsapp:+91XXXXXXXXXX`
- Enable Twilio sandbox for testing

### OTP Not Received

- Check Twilio account balance
- Verify phone number format
- Check Twilio logs in dashboard

---

## 📝 License

MIT License — Free to use for personal and commercial projects.

---

## 🙏 Acknowledgments

- **Marathi Kitchen Culture** for inspiration
- **Cloudinary** for image management
- **Twilio** for communication APIs
- **MongoDB** for flexible data storage

---

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**घरचा स्वाद — Experience authentic home-cooked Marathi flavors! 🍛**
