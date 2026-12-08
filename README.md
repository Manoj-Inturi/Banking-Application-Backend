# Banking Application Backend

A RESTful banking backend built with Node.js, Express.js, and MongoDB. It provides user authentication, account management, and banking transaction functionality.


Live Demonstration: [Banking Application Backend](https://banking-application-backend-8wbb.onrender.com)

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (JSON Web Tokens)
- bcryptjs
- Nodemailer

## Features

- User registration and login
- Password hashing
- JWT-based authentication
- Authentication middleware
- Token blacklist for logout handling
- Bank account management
- Banking transactions
- Transaction and ledger records
- Email notification service

## Project Structure

```text
Banking-Application/
├── server.js
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── account.controller.js
│   │   ├── auth.controller.js
│   │   └── transaction.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── account.model.js
│   │   ├── ledger.model.js
│   │   ├── tokenBlacklist.model.js
│   │   ├── transaction.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── account.routes.js
│   │   ├── auth.routes.js
│   │   └── transaction.routes.js
│   └── services/
│       └── email.service.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/Manoj-Inturi/Banking-Application-Backend.git
cd Banking-Application-Backend
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root and configure the required variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email_user
REFRESH_TOKEN=------------
CLIENT_SECRET=-----------
CLIENT_ID=------------
```

Add any additional variables required by your email service configuration.

## Running the Application

Start the development server:

```bash
npm run dev
```

Start the application normally:

```bash
npm start
```

## API Modules

- **Authentication:** User registration, login, and logout.
- **Accounts:** Banking account operations.
- **Transactions:** Banking transaction operations.

Check the route files under `src/routes/` for the implemented endpoints.

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Authentication middleware protects restricted routes.
- A token blacklist supports logout handling.
- Environment variables are used for sensitive configuration.