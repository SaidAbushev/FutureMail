# FutureMail - Time Capsule Messaging Platform

FutureMail is a web application that allows users to create time capsules and send messages to the future. Users can write messages, set delivery dates, and have them automatically delivered via email at the scheduled time.

## Features

- **User Authentication**: Secure registration and login system
- **Time Capsules**: Create and schedule messages for future delivery
- **Email Delivery**: Automatic email delivery at scheduled times
- **Public Capsules**: Share public messages with the community
- **Dashboard**: Manage all your time capsules in one place
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **FastAPI**: Modern, fast Python web framework
- **PostgreSQL**: Relational database
- **SQLAlchemy**: ORM for database operations
- **Redis**: Caching and background task queue
- **Celery**: Distributed task queue for scheduled deliveries
- **Alembic**: Database migrations

### Frontend
- **React 18**: UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool
- **Material-UI**: React component library
- **React Router**: Client-side routing
- **React Query**: Server state management
- **Axios**: HTTP client

## Prerequisites

- Python 3.13+
- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Docker and Docker Compose (optional)

## Quick Start

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone https://github.com/yourusername/futuremail.git
cd futuremail
```

2. Create environment files:
```bash
make env-backend
make env-frontend
# Edit the .env files with your configuration
```

3. Start all services:
```bash
make docker-up
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Manual Installation

#### Backend Setup

1. Create Python virtual environment:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up PostgreSQL database and update `.env` file

4. Run database migrations:
```bash
alembic upgrade head
```

5. Start the backend server:
```bash
uvicorn app.main:app --reload
```

#### Frontend Setup

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Create `.env.local` file from `.env.example`

3. Start the development server:
```bash
npm run dev
```

## Available Make Commands

```bash
make help           # Show all available commands
make install        # Install all dependencies
make dev            # Start development servers
make test           # Run all tests
make build          # Build for production
make docker-up      # Start Docker services
make docker-down    # Stop Docker services
make clean          # Clean temporary files
```

## Project Structure

```
FutureMail/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Core configuration
│   │   ├── db/           # Database configuration
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utility functions
│   ├── tests/            # Backend tests
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── types/        # TypeScript types
│   │   └── styles/       # Styling
│   ├── public/           # Static assets
│   └── package.json      # Node dependencies
├── docker-compose.yml    # Docker configuration
├── Makefile              # Project commands
└── README.md             # Documentation
```

## API Documentation

Once the backend is running, you can access the interactive API documentation at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

Run tests for both frontend and backend:
```bash
make test
```

Run with coverage:
```bash
make test-coverage
```

## Development

1. Create a new branch for your feature:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes and commit:
```bash
git add .
git commit -m "Add your feature"
```

3. Push to your branch:
```bash
git push origin feature/your-feature-name
```

4. Create a Pull Request

## Environment Variables

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: JWT secret key
- `REDIS_URL`: Redis connection string
- `SMTP_*`: Email configuration

### Frontend (.env.local)
- `VITE_API_URL`: Backend API URL

## Deployment

For production deployment:

1. Update environment variables for production
2. Build Docker images:
```bash
make docker-build
```

3. Deploy using docker-compose:
```bash
make deploy
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub.

## Acknowledgments

- FastAPI for the excellent web framework
- React team for the UI library
- Material-UI for the component library