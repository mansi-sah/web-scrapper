<<<<<<< HEAD

# WebScraper – MERN Stack

A full-stack web scraping application that enables users to extract, store, and manage website data through a secure and responsive dashboard. Built using the MERN stack and Cheerio.

## Features

- Secure user registration and login
- JWT-based authentication
- Website data extraction using Cheerio
- Extract titles, descriptions, headings, links, and text
- Automatic storage of scraped data in MongoDB
- Search, retrieve, and delete saved records
- User-specific dashboard
- Responsive UI and error handling

## Tech Stack

- **Frontend:** React.js, Vite, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Web Scraping:** Cheerio
- **Authentication:** JWT, bcryptjs
- **Deployment:** Render, MongoDB Atlas

## Installation and Setup

### Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm start
```

### Frontend

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server and database status |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| POST | /api/scrapes | Scrape and save website |
| GET | /api/scrapes | Retrieve saved records |
| DELETE | /api/scrapes/:id | Delete record |

## Database

Database: `webscraper`

Collections:
- `users`
- `scraped_data`

## Deployment

The application is configured for deployment using Render and MongoDB Atlas. Configure the required environment variables before deployment.

## Future Enhancements

- CSV and JSON data export
- Advanced scraping filters
- Scheduled web scraping
- Dynamic website scraping
- Data visualization and analytics

## Disclaimer

This project is developed for educational purposes. Users should respect website terms of service, privacy policies, and scraping permissions.

---

Built using the MERN stack.
=======
# Web-Scrapper
A full-stack Web Scraper application built using the MERN stack and Cheerio, featuring secure JWT authentication, website data extraction, and MongoDB-based storage, retrieval, and deletion through a responsive dashboard.
>>>>>>> 13b49db65b42024414f4a91e92139ff926f97189
