# Software Requirements Specification (SRS)

## Project: Skill-Link — Student Gig Marketplace

### 1. Project overview

Skill-Link is a **student-focused freelance marketplace** that connects
verified university students with clients seeking affordable, skilled services.
The platform emphasises:

- Student verification
- Secure escrow payments
- Transparent communication
- Professional gig environment

### 2. Objectives

- Enable students to earn through verified freelance work
- Ensure secure and transparent transactions
- Build trust between clients and student freelancers
- Provide a scalable and user-friendly system

### 3. User roles

**3.1 Student (Freelancer)**
- Create profile and offer gigs
- Manage projects and earnings
- Communicate with clients

**3.2 Client (Buyer)**
- Search and hire freelancers
- Manage projects
- Release payments

**3.3 Admin**
- Verify users
- Manage disputes
- Monitor system activity

### 4. Authentication & Authorization

**Functional requirements**
- Email + password registration and login
- Email verification before account activation
- Password reset functionality
- Role-Based Access Control (RBAC)

**Advanced (recommended)**
- Google OAuth login
- JWT-based authentication
- Two-Factor Authentication (2FA)

### 5. Student verification system (MANDATORY)

**Core requirement** — only users with `.edu.pk` email addresses are allowed to
register as Students (Freelancers).

**Functional rules**
- During registration, the system must validate the email domain
- Only emails ending with `@*.edu.pk` are accepted for student accounts
- If not `.edu.pk`, registration as student must be blocked with the message:
  > "Only verified university students (.edu.pk emails) can register as freelancers."

**Verification process**
- Email verification is required
- Account activates only after confirmation
- Email cannot be changed after verification

**Admin controls**
- Admin can manually approve/reject students
- Option to request student ID card upload

**Advanced enhancements**
- University domain whitelist (e.g., `pu.edu.pk`, `uet.edu.pk`)
- Duplicate account prevention
- Detection of fake/temp emails

### 6. Student module

- Create and manage profile (name, skills, university, portfolio)
- Upload verification documents
- Create gigs (title, description, price, delivery time)
- Manage orders (active / completed / pending)
- Track earnings
- View ratings and feedback

### 7. Client module

- Register with any valid email
- Search freelancers using filters (skills, rating, price)
- View profiles
- Place orders
- Track project progress
- Release payments
- Chat with freelancers

### 8. Escrow payment system

**Workflow**
1. Client places order
2. Payment is held in escrow
3. Student completes work
4. Client approves
5. Payment is released

**Requirements**
- Payment status tracking: pending, in escrow, released, refunded
- Payment gateway integration: Stripe / PayPal / JazzCash / Easypaisa
- Admin dispute resolution

**Advanced**
- Milestone-based payments
- Automatic release after deadline

### 9. Communication system

- Real-time chat system (Firebase or Socket.io)
- Chat enabled only after order placement
- Chat history storage

**Optional**
- File sharing
- Typing indicators

### 10. Review & rating system

- Clients rate freelancers (1-5 stars)
- Written feedback
- Ratings visible on profiles

### 11. Digital receipt system

- Auto-generate receipts after payment
- Include: user details, gig details, amount, date

**Optional**
- PDF download
- Email receipts

### 12. Admin panel

- Verify student accounts
- Manage users (activate/deactivate/ban)
- Monitor transactions
- Handle disputes
- View analytics

### 13. Database requirements (MongoDB)

Collections:
- Users
- Gigs
- Orders
- Payments
- Reviews
- Messages
- Verification Requests

### 14. Search & filtering

- Search freelancers and gigs
- Filters: price, rating, skills
- Sorting options

### 15. Frontend requirements (React.js)

Pages:
- Landing page
- Login / Register
- Student dashboard
- Client dashboard
- Admin panel
- Gig listing page
- Profile page
- Order page
- Chat interface

UI requirements: responsive design, clean and user-friendly, mobile compatible.

### 16. Backend requirements (Node.js + Express)

- RESTful API structure

Modules: Authentication APIs, Gig APIs, Order APIs, Payment APIs, Chat APIs,
Error-handling middleware.

### 17. Deployment requirements

- Cloud hosting (AWS / Vercel / Firebase)
- MongoDB Atlas database
- Environment configuration (.env)

**Optional**
- CI/CD pipeline
- Docker support

### 18. Testing requirements

- Unit testing
- Integration testing
- System testing

Focus areas: authentication, payment system, chat functionality.

### 19. Performance & security

- Fast load times
- Data encryption
- Secure APIs
- Role-based protection
- Regular backups

### 20. Additional features (recommended)

- Notification system (email + in-app)
- Admin analytics dashboard
- Skill badges / verification levels
- Freelancer ranking system
- Dark mode UI

### 21. Technology stack

- Frontend: React.js
- Backend: Node.js + Express.js
- Database: MongoDB
- Authentication: JWT (Firebase-equivalent pattern)
- Hosting: Cloud (AWS / Vercel)

### 22. Final deliverables

- Fully functional web application
- Complete source code (frontend + backend)
- Database setup
- Deployment configuration
- Basic usage documentation

### Final note

This system must be secure, scalable, and user-friendly, with strong emphasis
on student verification and safe transactions, ensuring a trusted freelance
environment.
