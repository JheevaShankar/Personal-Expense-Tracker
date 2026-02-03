# Personal Expense Tracker

A full-stack MERN application for tracking personal expenses, managing income, setting budgets, and viewing financial analytics.

## Features

✅ **1. Add & Record Expenses** - Track all your expenses with details like title, amount, category, date, and description

✅ **2. Manage Income** - Record income from various sources (Salary, Freelance, Business, etc.)

✅ **3. Categorize Spending** - Organize expenses into categories like Food & Dining, Transportation, Shopping, etc.

✅ **4. View Analytics & Charts** - Visualize spending patterns with interactive charts (Pie charts, Bar charts, Line charts)

✅ **5. Monthly / Weekly Reports** - Generate detailed financial reports for different time periods

✅ **6. Budget Setting** - Set monthly or weekly budgets per category and track spending against budget

✅ **7. Search & Filters** - Filter expenses by category, date range, and search by keywords

✅ **8. Authentication & Security** - Secure user authentication with JWT tokens and password hashing

✅ **9. Data Persistence** - All data stored in MongoDB with proper user isolation

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **date-fns** - Date formatting

## Project Structure

```
expense-tracker/
├── server/                 # Backend (Express API)
│   ├── config/
│   │   └── db.js          # Database connection
│   ├── controllers/       # Route controllers
│   │   ├── authController.js
│   │   ├── expenseController.js
│   │   ├── incomeController.js
│   │   ├── budgetController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   └── auth.js        # JWT authentication middleware
│   ├── models/            # Mongoose models
│   │   ├── User.js
│   │   ├── Expense.js
│   │   ├── Income.js
│   │   └── Budget.js
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   ├── incomes.js
│   │   ├── budgets.js
│   │   └── reports.js
│   ├── .env.example       # Environment variables template
│   ├── package.json
│   └── server.js          # Entry point
│
└── client/                # Frontend (React)
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/    # React components
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Navbar.js
    │   │   ├── Dashboard.js
    │   │   ├── Expenses.js
    │   │   ├── Incomes.js
    │   │   ├── Budgets.js
    │   │   ├── Reports.js
    │   │   └── PrivateRoute.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── services/
    │   │   └── api.js     # API service
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- VS Code (recommended)

### Step 1: Clone or Navigate to Project
```bash
cd expense-tracker
```

### Step 2: Setup Backend

1. Navigate to server folder:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file (copy from .env.example):
```bash
cp .env.example .env
```

4. Update .env file with your configuration:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

5. Make sure MongoDB is running on your system

6. Start the backend server:
```bash
npm start
```

Server will run on http://localhost:5000

### Step 3: Setup Frontend

1. Open a new terminal and navigate to client folder:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

Frontend will run on http://localhost:3000

## Usage

### 1. Register/Login
- Open http://localhost:3000
- Create a new account or login with existing credentials

### 2. Dashboard
- View overall financial summary
- See total income, expenses, and balance
- View expense analytics with charts

### 3. Add Expenses
- Navigate to "Expenses" page
- Click "+ Add Expense"
- Fill in details (title, amount, category, date, description)
- View, edit, or delete existing expenses
- Use filters to search expenses

### 4. Manage Income
- Navigate to "Income" page
- Add income from various sources
- Track total income

### 5. Set Budgets
- Navigate to "Budgets" page
- Set monthly/weekly budgets for different categories
- View budget vs actual spending
- Track budget progress with visual indicators

### 6. Generate Reports
- Navigate to "Reports" page
- Select report type (Weekly/Monthly/Yearly)
- View detailed financial reports
- Analyze spending trends over time

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Expenses
- `GET /api/expenses` - Get all expenses (with filters)
- `GET /api/expenses/:id` - Get single expense
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/analytics/summary` - Get analytics

### Income
- `GET /api/incomes` - Get all incomes
- `POST /api/incomes` - Create income
- `PUT /api/incomes/:id` - Update income
- `DELETE /api/incomes/:id` - Delete income
- `GET /api/incomes/analytics/summary` - Get income summary

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Set/update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/comparison` - Get budget vs actual comparison

### Reports
- `GET /api/reports` - Get financial report
- `GET /api/reports/trends` - Get trend analysis

## Features in Detail

### Search & Filters
- Filter expenses by category
- Search by title or description
- Filter by date range
- Real-time filtering

### Budget Management
- Set budgets per category
- Choose weekly or monthly periods
- Visual progress bars
- Budget exceeded warnings
- Compare budgeted vs actual spending

### Analytics & Charts
- Pie charts for category-wise expenses
- Bar charts for daily spending
- Line charts for trends over time
- Interactive and responsive charts

### Reports
- Weekly, monthly, and yearly reports
- Detailed breakdowns by category
- Savings rate calculation
- 6-month trend analysis
- Export-ready data

## Security Features
- Password hashing with bcryptjs
- JWT-based authentication
- Protected API routes
- User-specific data isolation
- Secure HTTP headers with CORS

## Development

### Running in Development Mode

Backend (with auto-restart):
```bash
cd server
npm install -g nodemon
npm run dev
```

Frontend (with hot reload):
```bash
cd client
npm start
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in .env
- For MongoDB Atlas, whitelist your IP

### Port Already in Use
- Backend: Change PORT in .env
- Frontend: It will prompt to use different port

### CORS Issues
- Ensure CLIENT_URL in server .env matches frontend URL
- Default is http://localhost:3000

## Future Enhancements
- Export reports to PDF/Excel
- Recurring expenses/income
- Multiple currency support
- Mobile responsive design improvements
- Dark mode
- Receipt upload and OCR
- Bank account integration
- Email notifications for budget alerts

## License
MIT

## Contact
For issues and questions, please create an issue in the repository.

---

**Note**: This is a development build. For production deployment:
1. Build React app: `cd client && npm run build`
2. Serve built files from Express
3. Use production MongoDB
4. Set NODE_ENV=production
5. Use strong JWT secret
6. Enable HTTPS
