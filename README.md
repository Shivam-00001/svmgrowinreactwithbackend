# SVM GroWin – Event Management and Booking Website

An event services website where businesses list their items or services and customers book them by date.

## Features

**Website pages:** Home, Banquet Hall, Wedding Shoot, Wedding Video Editing, Photography, Photo Framing & Printing, Cultural Dance, Event Entertainment, Tent House & Event Services, Vehicle Services, Graphic Design and Blogs.

**Accounts**
- Book Now opens Login / Register
- Register as Customer or Businessman (name, email, mobile, password)
- Forgot password with OTP (demo)
- Users can change their own name

**Business**
- Add business details and photo
- Add, edit and delete cards (photo, title, details, price, quantity per date)
- Accept or reject booking requests

**Customer**
- Browse businesses and their cards
- Add to cart for a date and send booking requests
- Pay 10% after the business accepts (demo payment)
- Cancel bookings; bookings are grouped by company

**Admin**
- Tables for users, businesses, cards and bookings with view, edit and delete
- Block or unblock users
- Edit website text and images with "Edit website"
<<<<<<< HEAD
- Add, edit and delete offers and blog posts, and change website numbers (Website tab)
=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
- Activity logs are stored in the database

## Booking flow

Requested → Accepted (or Rejected) by business → Customer pays 10% → Booking confirmed

## Tech stack

- Frontend: React, React Router, Vite
- Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt

## Setup

Requirements: Node.js 20 or newer, and MongoDB.

1. Backend: create `server/.env` (see below), then:

       cd server
       npm install
       npm start

2. Website, in a second terminal from the main folder:

       npm install
       npm run dev

3. Open http://localhost:5173

`server/.env`:

    MONGO_URL=mongodb://127.0.0.1:27017/svm
    JWT_SECRET=write-a-long-random-text
    ADMIN_EMAIL=admin@example.com
    ADMIN_PASSWORD=write-a-strong-password
    DEMO_OTP=true

Admin logs in from the same login form. Never commit `.env` to Git.

## Folder structure

    server/server.js   backend API
    src/pages/         website pages and dashboard
    src/auth/          login, registration and website editor
    public/            images and styles

## Before going live

- Set `DEMO_OTP=false` and connect an SMS/email service
- Connect a real payment gateway (for example Razorpay)
- Use HTTPS and a strong `JWT_SECRET`

## Not done yet

- Direct photo/video upload to Facebook, Instagram and YouTube
<<<<<<< HEAD
=======
- The `laravel-backend/` folder is old and does not support the current website
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
