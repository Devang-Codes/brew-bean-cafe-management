# Project feature audit

Brief: Sqrock IT Solutions, Web Development, Project Phase 1, Task 2 Cafe Website.
Where to look: client pages are in `client/src/pages`, API code is in `server/`.

## Compulsory features

| Requirement | Status | Where |
| --- | --- | --- |
| Homepage hero or banner | Done | `pages/customer/Home.jsx` |
| Cafe introduction | Done | Home (three highlight cards), About |
| Attractive typography and images | Done | Manrope type scale, illustrated hero and menu art in `components/Art.jsx` |
| Call to action buttons | Done | Home hero, final call to action, menu, reserve |
| Menu: coffee, fast food, desserts, beverages, special dishes | Done | Five categories seeded in `server/database/seed.js`, shown in `Menu.jsx` |
| Each item has image, name, description, price | Done | `components/MenuCard.jsx`; admins can also paste a photo link |
| About us: story, services, environment, specialties | Done | `AboutGallery.jsx` (About) |
| Contact and reservation form: name, contact details, date and time, message, validation | Done | `Contact.jsx`, `Reserve.jsx`; validated in the browser and again on the server |
| Gallery section | Done | `AboutGallery.jsx` (Gallery) |
| Responsive on mobile, tablet, desktop | Done | Checked at 390px with no horizontal scrolling |
| Navigation bar | Done | `layouts/CustomerLayout.jsx`, with current page marked |
| Footer with social and contact links | Done | `layouts/CustomerLayout.jsx` |
| Smooth navigation between pages | Done | React Router, scroll to top on page change |

## Bonus features

| Bonus | Status | Where |
| --- | --- | --- |
| Dark mode | Done | Theme toggle, remembered between visits |
| Online ordering | Done | Cart, checkout, order tracking, stored in SQLite |
| Customer reviews and testimonials | Done | Reviews page, homepage reviews, moderation in admin |
| Animation effects | Done | Scroll reveals, tagline word reveal, menu toggle, hover states (reduced motion respected) |
| Login and signup | Done | `AuthPages.jsx`, bcrypt hashing, JWT, session kept after refresh |
| Table booking system | Done | `Reserve.jsx`, `server/services/reservationService.js` |
| Image sliders and carousels | Done | `components/Carousel.jsx` on Home and Gallery |

## Additional full stack scope

| Item | Status | Where |
| --- | --- | --- |
| Separate admin login at `/admin/login` | Done | `AdminLogin.jsx`, separate endpoint and separate token |
| Admin credentials from `.env`, hashed | Done | `server/database/seed.js` |
| Server side role verification | Done | `server/middleware/auth.js` checks the role in the database on every request |
| Admin dashboard statistics | Done | Revenue, orders, pending, completed, customers, today's reservations, popular items, status split, recent orders and reservations |
| Admin: menu, orders, reservations, tables, customers, reviews, messages, settings | Done | `pages/admin/` |
| Customer dashboard: profile, orders, tracking, reservations, cancellation, reviews | Done | `Account.jsx` |
| Booking conflict prevention | Done | Overlap check inside a database transaction |
| SQLite persistence | Done | `server/database/schema.sql` |
| Tip, promo code and pickup time on the cart | Done | `Cart.jsx`, `server/services/orderService.js`, Admin, Promo codes |
| Payment | Not integrated | Records the method and status only. Stated plainly on the checkout page |

## Submission items from the brief

| Item | Status |
| --- | --- |
| Complete source code | In this project |
| Documentation | `README.md` |
| Screenshots | Take these after running the project |
| GitHub repository link | Push the project (`.gitignore` included) |
| Hosted live link | See the deployment notes in the README |
| LinkedIn post tagging Sqrock IT Solutions | To do after deploying |

## Design

The homepage, cart and admin dashboard follow the three reference screenshots supplied later. Where a reference differed from the SKILL.md (display heading font, a solid brown hero heading, gradient stat cards, a full width navigation bar), the reference was followed.

## Design rules applied (from the supplied SKILL.md)

Manrope only, no italics, no weight above semibold, named text styles on the Tailwind size scale, the fixed spacing table, Tailwind radius values, flat backgrounds (the only gradient is on the hero heading text), the listed dark mode background colors, Phosphor icons, one easing curve for motion, IntersectionObserver for reveals, floating translucent navigation with a full height mobile panel and staggered links, the tagline reveal section, skip link, branded 404, privacy and terms pages, and no hyphens in visible copy.
