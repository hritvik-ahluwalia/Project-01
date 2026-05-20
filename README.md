# Mini Order Management System (MERN Stack)

A modern, full-stack Single Page Application built to manage products, track inventory, and process customer orders dynamically. This project utilizes the **MERN** stack (MongoDB, Express, React, Node.js) with a sleek, glassmorphism UI.

## 🌟 Features
- **Dashboard Analytics**: Real-time KPI tracking for revenue, orders, and low-stock alerts.
- **Product Management (CRUD)**: Create, read, update, and delete products in your catalog.
- **Order Processing**: Add items to a cart, apply discounts, and calculate taxes.
- **Transactional Inventory**: Placing an order automatically deducts stock. Cancelling an order restores the exact stock quantities to your catalog.
- **Responsive UI**: A beautiful dark-mode interface built with React and custom CSS.

## 🛠️ Tech Stack
- **Frontend**: React (Vite), React Router, Axios, Lucide React Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (Cloud Database), Mongoose ORM

## 🚀 Setup Instructions

Follow these steps to run the application on your local machine:

### 1. Database Setup
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Go to **Network Access** and add `0.0.0.0/0` to allow connections.
3. Get your connection string (URI).
4. Navigate to the `server/` directory and copy `exampleenv` to a new file named `.env`.
5. Open `.env` and replace `<YOUR_PASSWORD>` with your actual database password.

### 2. Run the Backend (Express Server)
```bash
cd server
npm install
node server.js
```
*The backend will start on port 5000 and connect to your MongoDB Atlas database.*

### 3. Run the Frontend (React Client)
Open a **new terminal window** and run:
```bash
cd client
npm install
npm run dev
```
*The frontend will launch (typically on port 5173). Open the provided local URL in your browser to view the application.*

## 🔒 Security Note
The `.env` file containing your database password is listed in `.gitignore` to prevent it from being uploaded to GitHub. Never commit your real database passwords to version control!
