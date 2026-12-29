# Naneghat Village Trails

# PROJECT: NANEGHAT GRAMPARYATAN
## Premium Tourism Website & Multi-Role Booking Management Platform

### 1. Project Overview

Develop a premium, dynamic, modern and fully responsive tourism website and booking management demo platform for:

- **Project Name:** Naneghat Gramparyatan
- **Organization:** Naneghat Gramparyatan Samiti
- **Management Committee:** 10 Members
- **Location:** Naneghat, Maharashtra, India
- **Project Type:** Tourism Portal + Booking Platform + Management Dashboard

The main objective is to promote Naneghat tourism, local village businesses, hotels, traditional Maharashtrian food, trekking activities, tour packages and tourist attractions through one integrated digital platform.

IMPORTANT: This must look and function like a professional tourism booking platform, NOT just a basic company portfolio website.

---

### 2. Mandatory Technology Requirements

Use ONLY:

- React
- Vite
- Tailwind CSS
- JavaScript
- React built-in functionality

Do not use Next.js, backend frameworks, databases, Firebase, Supabase, external UI libraries, component libraries or unnecessary third-party libraries.

Use MOCK DATA ONLY.

No database or backend integration.

Use React state and localStorage for demo data persistence.

All important demo operations must be interactive and functional.

---

### 3. Design & Branding

Create a premium visual identity inspired by Maharashtra's natural beauty, Sahyadri mountain ranges, village tourism and traditional Maharashtrian culture.

**Color Palette:**

- Forest Green: #174D35
- Deep Green: #103B2A
- Earth Brown: #805637
- Warm Cream: #F8F5EB
- Golden Accent: #D6A64F
- White: #FFFFFF

Design requirements:

- Premium eco-tourism aesthetic.
- Beautiful mountain and forest photography.
- Elegant typography and smooth fonts.
- Modern cards with subtle shadows.
- Smooth transitions and hover animations.
- Premium buttons and navigation.
- Beautiful section spacing.
- Professional icons using CSS or Unicode.
- Responsive mobile, tablet and desktop layouts.
- Consistent design system across every page.

Avoid generic templates and basic UI.

---

# 4. STRICT SEPARATE PAGE REQUIREMENT

**THIS IS ONE OF THE MOST IMPORTANT REQUIREMENTS.**

Build a complete multi-page website with independent routes and dedicated React page components.

Do NOT create a single-page website where every navigation link redirects to Home.

Do NOT use homepage sections as substitutes for separate pages.

Do NOT make all navigation items open the same page.

Every route must have its own unique content, appropriate functionality and independent page layout.

Use React routing with a lightweight routing implementation compatible with the mandatory technology restrictions. Do not install an external routing library.

### A. Public Website – Separate Pages

Create these individual pages:

| Route | Page |
|---|---|
| `/` | Home |
| `/explore-naneghat` | Explore Naneghat |
| `/destinations` | Tourist Destinations |
| `/stay-hotels` | Hotels & Homestays |
| `/hotel-details/:id` | Individual Hotel Details |
| `/hotel-booking` | Hotel Booking |
| `/local-food` | Local Food & Restaurants |
| `/food-details/:id` | Individual Food Details |
| `/food-cart` | Food Shopping Cart |
| `/food-checkout` | Food Checkout |
| `/trekking-tours` | Trekking & Tour Packages |
| `/package-details/:id` | Individual Package Details |
| `/tour-booking` | Tour Booking |
| `/gallery` | Tourism Gallery |
| `/about-us` | About Us |
| `/committee` | Committee Members |
| `/reviews` | Customer Reviews |
| `/contact` | Contact Us |
| `/hotel-registration` | Hotel Owner Registration |
| `/vendor-registration` | Food Vendor Registration |

### B. Separate Authentication Pages

| Route | Page |
|---|---|
| `/admin/login` | Admin Login |
| `/hotel-owner/login` | Hotel Owner Login |
| `/food-vendor/login` | Food Vendor Login |

### C. Admin Dashboard – Individual Pages

Create a separate Admin Dashboard layout with sidebar and top navigation.

| Route | Module |
|---|---|
| `/admin/dashboard` | Dashboard Overview |
| `/admin/hotels` | Hotel Management |
| `/admin/rooms` | Room Management |
| `/admin/hotel-bookings` | Hotel Booking Management |
| `/admin/vendors` | Food Vendor Management |
| `/admin/food-items` | Food Management |
| `/admin/food-orders` | Food Order Management |
| `/admin/tour-packages` | Tour Package Management |
| `/admin/tour-bookings` | Tour Booking Management |
| `/admin/customers` | Customer Management |
| `/admin/payments` | Payment Management |
| `/admin/reviews` | Review Management |
| `/admin/committee` | Committee Management |
| `/admin/gallery` | Gallery Management |
| `/admin/destinations` | Destination Management |
| `/admin/reports` | Reports & Analytics |
| `/admin/website-settings` | Website Content Management |

### D. Hotel Owner Dashboard – Individual Pages

| Route | Page |
|---|---|
| `/hotel-owner/dashboard` | Overview |
| `/hotel-owner/profile` | Hotel Profile |
| `/hotel-owner/rooms` | Room Management |
| `/hotel-owner/bookings` | Booking Management |
| `/hotel-owner/earnings` | Earnings & Reports |

### E. Food Vendor Dashboard – Individual Pages

| Route | Page |
|---|---|
| `/food-vendor/dashboard` | Overview |
| `/food-vendor/profile` | Vendor Profile |
| `/food-vendor/menu` | Food Menu Management |
| `/food-vendor/orders` | Order Management |
| `/food-vendor/earnings` | Earnings & Reports |

**Routing Rules:**

1. Every navigation item must open its correct dedicated route.
2. Every route must render its own page component.
3. Browser back and forward navigation must work.
4. Direct URL access must work.
5. Refreshing an individual route must not redirect to Home.
6. Admin pages must not display public website navigation.
7. Hotel Owner and Food Vendor dashboards must have their own layouts.
8. Highlight the active sidebar and navigation item.
9. All internal links must navigate to their correct destinations.
10. Add a proper 404 page for unknown routes.

---

# 5. Home Page

Create a stunning tourism-focused homepage.

### Hero Banner

Use a large, premium, full-width Naneghat mountain landscape banner image.

**Headline:**

"Discover Naneghat – Experience Nature, Culture & Village Life"

**Subtitle:**

"Explore the beauty of Sahyadri, experience authentic Maharashtrian hospitality, enjoy local food and discover unforgettable adventures."

Buttons:

- Explore Destinations
- Book Your Experience

Use a visually attractive hero image with responsive sizing.

### Homepage Sections

1. Hero Banner
2. About Naneghat Gramparyatan
3. Popular Tourist Attractions
4. Featured Hotels & Homestays
5. Authentic Local Food
6. Trekking & Adventure Experiences
7. Popular Tour Packages
8. Why Visit Naneghat?
9. Local Village Experiences
10. Customer Reviews & Testimonials
11. Gallery – Nature, Culture & Tourism
12. Become a Tourism Partner
13. Call to Action – Plan Your Visit
14. Professional Footer

Every section should display a limited preview with a working View All or Explore More link to its dedicated page.

---

# 6. Explore Naneghat & Tourist Destinations

Create dedicated destination information pages.

Include:

- Naneghat Mountain Pass
- Naneghat Ancient Trade Route
- Naneghat Reverse Waterfall
- Jivdhan Fort
- Naneghat Caves
- Scenic Sahyadri Viewpoints
- Nearby Nature and Village Attractions

Every destination should have:

- Destination name
- High-quality image
- Description
- Location
- Best time to visit
- Estimated visiting duration
- Travel information
- Things to experience

Add attractive destination galleries and individual destination detail views.

Clearly indicate that seasonal conditions and access should be verified before travel.

---

# 7. Hotel & Homestay Management

Create a dedicated Stay & Hotels page.

Tourists should be able to:

- Browse registered hotels and homestays.
- View hotel photos and room images.
- Check room categories.
- View room prices.
- Check room capacity.
- Select check-in and check-out dates.
- Enter number of guests.
- View availability using mock data.
- Submit booking requests.
- View booking confirmation details.

Each hotel listing should include:

- Hotel name
- Owner name
- Hotel photographs
- Room types
- Room prices
- Amenities
- Location
- Contact details
- Customer ratings
- Availability status

### Hotel Owner Registration

Provide a separate registration page.

Collect:

- Hotel name
- Owner name
- Mobile number
- Email
- Address
- Room details
- Room prices
- Room capacity
- Amenities
- Hotel photographs
- Description

All registrations should appear in Admin Panel for approval.

---

# 8. Local Food & Online Ordering

Create a dedicated Local Food page to promote traditional Maharashtrian village food.

Food categories:

- Traditional Maharashtrian Thali
- Pithla Bhakri
- Zunka Bhakri
- Thecha
- Local Snacks
- Homemade Pickles
- Traditional Sweets
- Local Beverages

Each food listing must contain:

- Food item name
- Food image
- Description
- Price
- Vendor name
- Availability
- Ratings

Tourists should be able to:

- Browse food items.
- Add items to cart.
- Change quantities.
- View cart total.
- Enter customer information.
- Select pickup or available delivery options.
- Place demo orders.
- View order confirmation.

### Food Vendor Registration

Create a separate registration form.

Collect vendor information, contact details, food categories and business information.

Admin must approve vendors before their listings become publicly visible.

---

# 9. Trekking & Tour Package Booking

Create a dedicated Trekking & Tours page.

Sample packages:

- Naneghat Trek Experience
- Jivdhan Fort Trek
- Sahyadri Nature Walk
- Village Cultural Experience
- Family Weekend Package
- Naneghat Photography Tour

Each package must contain:

- Package name
- Images
- Description
- Duration
- Difficulty level
- Price per person
- Maximum group size
- Included activities
- Meeting point
- Available dates
- Booking button

Tourists should be able to book packages by entering:

- Customer name
- Mobile number
- Email
- Travel date
- Number of participants
- Selected package

Show booking confirmation using mock data.

---

# 10. Multi-Role Login System

Implement three separate login systems.

### A. Admin Login

Admin has complete control over the platform.

### B. Hotel Owner Login

Hotel owners can:

- Manage hotel profiles.
- Add and edit rooms.
- Update room prices.
- Upload and preview hotel photos.
- Manage room availability.
- View hotel bookings.
- Update booking status.
- View booking history.
- View earnings summary.

### C. Food Vendor Login

Food vendors can:

- Manage vendor profiles.
- Add food items.
- Edit food details and prices.
- Manage food photos.
- Update food availability.
- View incoming food orders.
- Update order status.
- View order history.
- View sales summary.

Use mock authentication and localStorage.

Use role-based dashboard access. Clearly indicate that demo authentication is not real production security.

---

# 11. Complete Admin Dashboard

Create a premium ERP-style Admin Panel with:

- Professional sidebar
- Top navigation
- Dashboard statistics
- Search
- Notifications
- Data tables
- Filters
- Charts
- Management screens

### Dashboard Overview

Display:

- Total Hotels
- Total Hotel Owners
- Total Food Vendors
- Total Registered Customers
- Total Hotel Bookings
- Total Food Orders
- Total Tour Bookings
- Total Revenue
- Pending Approvals
- Recent Activities

### Admin Modules

**1. Hotel Management**

- Add hotel
- View hotels
- Edit hotel
- Delete hotel
- Approve/reject registrations
- Manage hotel owners
- Manage rooms
- Manage room prices
- Manage availability

**2. Hotel Booking Management**

- View all bookings
- Search and filter bookings
- Booking details
- Approve/reject bookings
- Update booking status
- Manage cancellations
- View payment status

**3. Food Vendor Management**

- Register vendors
- Approve/reject vendors
- Edit vendor profiles
- Delete vendors
- Manage vendor status

**4. Food Management**

- Add food items
- Edit food items
- Delete food items
- Manage prices
- Manage categories
- Manage food availability

**5. Food Order Management**

- View all orders
- View customer details
- View ordered items
- Update order status
- Manage cancellations
- Track payments

**6. Trekking & Tour Management**

- Create packages
- Edit packages
- Delete packages
- Manage package prices
- Manage available dates
- Manage participants
- View tour bookings
- Approve/reject bookings

**7. Customer Management**

- View registered customers
- Customer details
- Booking history
- Food order history
- Customer contact details
- Search and filter customers

**8. Payment Management**

- View transactions
- Booking payment status
- Food order payment status
- Pending payments
- Completed payments
- Refund status (demo)
- Revenue summaries

**9. Reviews & Ratings**

- View customer reviews
- Approve/reject reviews
- Delete inappropriate reviews
- Manage featured testimonials

**10. Gallery Management**

- Add photos
- Edit gallery entries
- Delete photos
- Manage tourism images
- Manage homepage featured images

**11. Reports & Analytics**

- Daily booking reports
- Monthly booking reports
- Yearly booking reports
- Hotel booking reports
- Food order reports
- Tour booking reports
- Revenue reports
- Vendor performance
- Booking status analytics

**12. Committee Management**

Naneghat Gramparyatan Samiti has 10 members.

Create a dedicated committee management module.

- Add committee members
- Edit member information
- Designation
- Contact information
- Member status
- Display committee members on About Us page

Use demo member details and clearly mark them as sample information.

**13. Website Content Management**

- Edit homepage hero title and subtitle
- Manage homepage sections
- Update About Us content
- Update contact information
- Manage tourist destinations
- Manage website banners
- Manage website gallery
- Manage footer content

Most website content and business modules must be manageable through the Admin Panel.

---

# 12. Payment System – Demo Only

Create a realistic payment interface for demo purposes.

Include:

- Cash payment
- UPI payment option
- Online payment option
- Payment status
- Transaction ID (mock)
- Payment history
- Refund status

Do not integrate any real payment gateway.

Clearly indicate that all payments are simulated.

---

# 13. Booking & Revenue Reports

Create attractive reporting screens.

Display:

- Total bookings
- Confirmed bookings
- Pending bookings
- Cancelled bookings
- Hotel revenue
- Food revenue
- Tour package revenue
- Overall revenue

Provide:

- Daily filters
- Monthly filters
- Yearly filters
- Date range filters
- Booking type filters

Use simple CSS-based charts or custom SVG visualizations.

---

# 14. Marathi & English Language Support

The complete public website must support:

- English
- मराठी

Add a visible language switcher in the header.

When the user changes language, relevant:

- Navigation items
- Buttons
- Labels
- Descriptions
- Page content
- Form labels
- Notifications

must change accordingly.

Keep selected language persistent using localStorage.

Admin dashboard must also support Marathi and English for its major interface elements.

Use natural and accurate Marathi translations.

---

# 15. About Us & Committee Pages

Create separate About Us and Committee pages.

### About Us

Explain:

- Naneghat Gramparyatan Samiti
- Purpose of village tourism
- Local community development
- Promoting local hotels and food vendors
- Preserving local culture and heritage
- Supporting local employment
- Sustainable tourism

### Committee Page

Display 10 committee members in a premium layout.

Each profile should have:

- Member photograph placeholder
- Name
- Designation
- Short introduction

Use clearly identified demo information until actual member details are provided.

---

# 16. Contact Page

Include:

- Organization name
- Naneghat location
- Contact number (placeholder)
- Email (placeholder)
- Contact form
- Location section with a static map visual or external map link

Do not invent actual contact details.

---

# 17. Footer Requirements

Create a premium footer with:

- Logo and organization introduction
- Quick Links
- Tourist Destinations
- Hotel Booking
- Food Ordering
- Trekking Packages
- Contact Information
- Social Media Links
- Marathi / English options

IMPORTANT: Add a clearly visible Admin Login redirect link in the footer.

Exact footer credit:

**Designed and development by SOSynch Ai Tech**

---

# 18. Floating Contact Buttons

Add fixed floating contact buttons at the bottom-right corner:

- Instagram
- WhatsApp
- Call

Use attractive circular buttons with suitable icons.

Ensure buttons remain visible and usable on mobile devices.

Use placeholder contact URLs and numbers until actual information is provided.

---

# 19. Demo Login Credentials

Display demo credentials on the respective login pages.

### Admin

Email: admin@naneghat.demo

Password: Admin@123

Add an **Auto Fill Credentials** button.

When clicked, automatically populate email and password fields.

Successful demo login must redirect to `/admin/dashboard`.

### Hotel Owner

Email: hotel@naneghat.demo

Password: Hotel@123

Auto Fill Credentials button required.

Successful login redirects to `/hotel-owner/dashboard`.

### Food Vendor

Email: vendor@naneghat.demo

Password: Vendor@123

Auto Fill Credentials button required.

Successful login redirects to `/food-vendor/dashboard`.

Provide logout functionality and role-based access restrictions in the frontend demo.

---

# 20. Functional Requirements

Implement working frontend interactions for:

- Login and logout
- Role-based demo navigation
- Hotel registration
- Hotel approval
- Room management
- Hotel booking
- Food vendor registration
- Food management
- Shopping cart
- Food ordering
- Tour package booking
- Booking status updates
- Customer management
- Review management
- Payment simulation
- Dashboard statistics
- Reports and filters
- Language switching
- Website content editing
- Image previews
- Search and sorting

Use React state and localStorage to simulate data persistence.

All forms should include:

- Proper validation
- Success messages
- Error messages
- Confirmation dialogs
- Empty states

Ensure CRUD operations actually work. Do not create decorative buttons that have no functionality.

---

# 21. Image & Vercel Deployment Requirements

This is extremely important.

The website must display all images correctly after deployment on Vercel.

Requirements:

- Use high-quality tourism and landscape images.
- Use relevant Naneghat and Sahyadri-inspired images.
- Use images of mountains, waterfalls, forts and trekking.
- Use village home and hotel images.
- Use traditional Maharashtrian food images.
- Use relevant images for every tour package.
- Provide attractive fallback images when an image fails to load.
- Use proper aspect ratios and object-fit.
- Avoid invalid image URLs.
- Ensure images load correctly in production.
- Check all image paths and imports.
- Avoid incorrect relative asset paths.
- Use stable HTTPS image sources or correctly stored local public assets.
- Verify all images after Vercel deployment.
- Ensure no blank image sections appear.
- Verify direct route navigation and page refresh on Vercel.
- Check responsive image display on mobile.

Do not use image URLs that only work in the local development environment.

---

# 22. Final Testing & Quality Assurance

Before completing the project, verify:

1. Every public navigation link opens its correct separate page.
2. All 50 routes work independently.
3. Every admin sidebar item opens its own screen.
4. Admin login works.
5. Hotel Owner login works.
6. Food Vendor login works.
7. All CRUD operations work.
8. Hotel booking workflow works.
9. Food ordering workflow works.
10. Tour booking workflow works.
11. Marathi and English switching works.
12. All forms and validations work.
13. Mobile responsiveness is correct.
14. Floating contact buttons work.
15. Footer Admin Login link works.
16. All images load properly.
17. Vercel deployment compatibility is verified.
18. Browser back and forward navigation works.
19. Refreshing any individual route works.
20. No navigation item redirects incorrectly to Home.
21. No broken buttons or non-functional links remain.

---

# FINAL INSTRUCTION

Build a complete premium-quality Naneghat Gramparyatan Tourism Platform.

The platform should work like a professional tourism booking website with a powerful management system.

Tourists must be able to:

- Discover Naneghat.
- Explore tourist destinations.
- Book hotels and homestays.
- Order authentic local food.
- Book trekking and tour packages.
- Submit reviews.

The 10-member Gramparyatan Samiti should be able to manage the platform through the Admin Dashboard.

Hotel owners and food vendors must have separate login experiences and dashboards.

**MOST IMPORTANT:**

- Do not create a basic static portfolio.
- Do not create a single-page website.
- Do not merge separate pages.
- Do not redirect every navigation item to Home.
- Do not omit any requested module.
- Every page must have its own route and dedicated content.
- Keep all dashboards separate.
- Use React + Vite + Tailwind CSS only.
- Use Mock Data only.
- Make all major interactions functional.
- Make the entire project responsive and Vercel deployment ready.

Deliver a polished, professional and presentation-ready tourism platform demo.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/986d1dad-25a0-4e31-9562-d6052b373608).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
