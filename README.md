# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Tagline:** Teach • Earn • Learn  
**Student Name:** Vinayak Tokade  
**College Roll Number:** 2601040070  

SkillSwap is a peer-to-peer skill exchange platform built with **Python 3, Flask, SQLite, HTML5, CSS3, and Vanilla JavaScript**. Members trade 30- or 60-minute learning sessions using time-credits instead of money, backed by a double-entry-style SQLite transaction ledger and atomic booking/cancellation rules.

---

## Implemented Modules

1. **Skill Marketplace (`/marketplace`)**
   - 13 seeded offers (12 open + 1 `Fully Booked` demo offer) across Coding & Python, Design & UI, Web Development, Data & AI, Databases, and DevOps & Tools.
   - Combined live search (skill title, mentor name, description), category filter, level filter, and sorting (rating, credit cost, open slots).
   - Blocks booking own offers and disables `Fully Booked` offers.
2. **Credit Wallet (`/wallet`)**
   - Every demo member (`Vinayak`, `Rahul`, `Priya`, `Amit`) starts with `10` credits.
   - Displays Current Balance, Earned (Teaching), Spent (Bookings), Refunded Credits, and full immutable Transaction History (`Initial credit`, `Booking deduction`, `Refund`, `Mentor earning`, `Platform forfeiture`).
   - Balance is computed directly from `SUM(amount)` on the `transactions` table so wallet and ledger always reconcile.
3. **Session Booking (`POST /api/bookings`)**
   - Atomic `BEGIN IMMEDIATE` SQLite transaction prevents race conditions and double booking.
   - Enforces all 6 mandatory blocks on the Python backend: insufficient credits, already booked slot, past slot, max 3 active bookings, overlapping time, and self-booking.
4. **My Sessions (`/sessions`)**
   - Displays learner bookings (`Booked`, `Completed`, `Cancelled`) with live refund preview.
   - **Two-Hour Cancellation Rule:** `>= 2 hours` before start gives a `100%` refund; `< 2 hours` gives `50%` rounded down (`credits // 2`), with the forfeited remainder transferred to the `Platform Escrow` ledger account (`is_platform = 1`) so credits are never lost or given to the mentor.
   - **Ratings:** One 1–5 star rating per `Completed` session, automatically updating the offer's average rating.
5. **Mentor Desk (`/mentor`)**
   - Create offers with validated title, category, level, duration (`30` or `60`), credit cost (`1–5`), and at least one future time slot.
   - View created offers and learner bookings sorted by start time; mark sessions `Completed` only at or after scheduled start time to release mentor earnings.

---

## Project Structure

```text
skillswap/
├── app.py                  # Flask app factory, page routes & REST API endpoints
├── database.py             # SQLite schema, indexes/constraints & one-time seed data
├── models.py               # Domain constants, ServiceError & UTC datetime helpers
├── services/
│   ├── marketplace.py      # Offer search, filter, sort & slot queries
│   ├── wallet.py           # Ledger queries & atomic transaction recording
│   ├── booking.py          # Atomic booking creation & learner session queries
│   ├── cancellation.py     # Two-hour refund calculation & slot release
│   ├── rating.py           # Single-rating enforcement & average calculation
│   └── mentor.py           # Offer creation, mentor dashboard & completion flow
├── templates/              # Jinja2 HTML5 templates (base, index, marketplace, wallet, sessions, mentor)
├── static/
│   ├── css/style.css       # Deep-navy + violet responsive design system
│   └── js/                 # Vanilla JS modules (app, marketplace, wallet, sessions, mentor)
├── tests/                  # Automated pytest suite covering all 15 official scenarios
├── render.yaml             # Render deployment blueprint with persistent SQLite disk
├── Procfile                # Gunicorn startup command
├── requirements.txt        # Flask, gunicorn, pytest
└── .env.example            # Sample environment variables
```

---

## Local Setup & Database Initialization

```bash
# 1. Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the application (automatically initializes instance/skillswap.db on first run)
python app.py
```

Open `http://127.0.0.1:5050` in your browser.  
To explicitly reset and re-seed the local database:

```bash
rm -f instance/skillswap.db
python -c "from database import init_db; init_db()"
```

---

## Running Automated Tests

All 15 official scenarios (including time-dependent cancellation/completion rules via a controllable clock and concurrent double-booking prevention) are tested with `pytest`:

```bash
pytest -v
```

---

## Deployment on Render (with Persistent SQLite Storage)

This repository includes `render.yaml` and `Procfile`:
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app --bind 0.0.0.0:$PORT --workers 1 --threads 4`
- **Environment Variables:**
  - `SKILLSWAP_DB_PATH=/var/data/skillswap.db`
  - `SKILLSWAP_SECRET_KEY` (auto-generated in `render.yaml`)
- **Persistent Storage:** `render.yaml` attaches a 1 GB persistent disk at `/var/data` so SQLite data survives restarts and redeploys. *(Note: Render persistent disks require a paid instance type; if deploying on a free tier without disks, connect an external persistent database.)*

---

## Evaluation & Demo Walkthrough Guide

1. **Landing Page (`/`):** Point out student identity (`Vinayak Tokade • 2601040070`), live SQLite community stats, `Watch Demo` interactive modal, and top-right demo member switcher.
2. **Marketplace (`/marketplace`):** Filter by `Coding & Python` + search `Python` + sort by credits; show `Fully Booked` (`OFR-113`) and `Your Offer` disabled states.
3. **Booking & Wallet (`/marketplace` → `/wallet`):** Book a 3-credit offer as `Vinayak` (`10 → 7` credits) and inspect the reconciled `Booking deduction` entry in `/wallet`.
4. **Validation Rules:** Trigger insufficient-credit, own-offer, overlap, and 3-active-booking backend rejections cleanly in the modal.
5. **Cancellation & Mentor Flow (`/sessions` & `/mentor`):** Cancel a booking to show slot release + refund ledger entry; switch to the mentor in the dropdown, open `/mentor`, mark an eligible session `Completed`, and rate it back on `/sessions`.
