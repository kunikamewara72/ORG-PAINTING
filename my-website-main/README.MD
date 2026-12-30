
## Vendor directory and admin review

The React app includes `/vendors`, a public artist directory with an application form, and `/admin`, a private vendor application review screen. Vendor applications are stored in MongoDB by the FastAPI backend. Admin endpoints require a short-lived signed bearer token and read the administrator email, bcrypt password hash, and signing secret from backend environment variables only.

For local setup, copy `backend/.env.example` to `backend/.env`. Generate a bcrypt password hash with `python -c "import bcrypt, getpass; print(bcrypt.hashpw(getpass.getpass().encode(), bcrypt.gensalt()).decode())"`. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and a random `ADMIN_JWT_SECRET` with at least 32 characters in the backend environment. Keep `.env` files out of Git. Set `REACT_APP_BACKEND_URL` in the frontend environment to the backend origin and include the frontend origin in `CORS_ORIGINS`.
