from __future__ import annotations

import argparse
import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent


VOYAGE_DATA = {
    "user": {
        "name": "Arjun Sharma",
        "role": "Explorer",
        "level": 4,
        "city": "Bangalore, India",
        "joined": "May 2023",
    },
    "stats": [
        {"label": "Total Trips", "value": "8", "meta": "Trips Created", "icon": "briefcase"},
        {"label": "Upcoming Trips", "value": "2", "meta": "Next: DEL -> CDG", "icon": "plane"},
        {"label": "Next Departure", "value": "May 25, 2025", "meta": "Europe Adventure", "icon": "calendar-days"},
        {"label": "Saved Places", "value": "24", "meta": "Destinations & Activities", "icon": "bookmark"},
    ],
    "destinations": [
        {
            "name": "Tokyo",
            "country": "Japan",
            "description": "A vibrant metropolis blending tradition and futurism.",
            "image": "/static/assets/tokyo.jpg",
            "price": "Rs 5,200",
            "score": "95%",
            "tags": ["Trending", "Culture", "Food"],
            "accent": "red",
        },
        {
            "name": "Rome",
            "country": "Italy",
            "description": "Step into history and explore timeless wonders.",
            "image": "/static/assets/rome.jpg",
            "price": "Rs 6,100",
            "score": "92%",
            "tags": ["Historic", "Architecture", "Food"],
            "accent": "green",
        },
        {
            "name": "Bali",
            "country": "Indonesia",
            "description": "Tropical paradise with rich culture and beaches.",
            "image": "/static/assets/bali.jpg",
            "price": "Rs 4,000",
            "score": "90%",
            "tags": ["Beach", "Nature", "Wellness"],
            "accent": "red",
        },
        {
            "name": "Paris",
            "country": "France",
            "description": "The city of lights, art, and unforgettable romance.",
            "image": "/static/assets/paris.jpg",
            "price": "Rs 7,800",
            "score": "88%",
            "tags": ["Romance", "Culture", "Shopping"],
            "accent": "blue",
        },
        {
            "name": "Santorini",
            "country": "Greece",
            "description": "Stunning sunsets and bright blue coastal views.",
            "image": "/static/assets/santorini-card.jpg",
            "price": "Rs 8,200",
            "score": "94%",
            "tags": ["Coast", "Romance"],
            "accent": "blue",
        },
        {
            "name": "Interlaken",
            "country": "Switzerland",
            "description": "Adventure paradise in the Swiss Alps.",
            "image": "/static/assets/interlaken.jpg",
            "price": "Rs 9,600",
            "score": "91%",
            "tags": ["Alps", "Hiking"],
            "accent": "green",
        },
    ],
    "activities": [
        {"name": "Tokyo Food Tour", "image": "/static/assets/sushi.jpg", "time": "3.5 hrs", "rating": "4.8", "reviews": "1.2K", "price": "Rs 2,250"},
        {"name": "Senso-ji Temple Visit", "image": "/static/assets/temple.jpg", "time": "1.5 hrs", "rating": "4.7", "reviews": "892", "price": "Rs 650"},
        {"name": "Mount Takao Hike", "image": "/static/assets/hike.jpg", "time": "4 hrs", "rating": "4.6", "reviews": "743", "price": "Rs 1,100"},
        {"name": "Tokyo Bay Cruise", "image": "/static/assets/cruise.jpg", "time": "2 hrs", "rating": "4.5", "reviews": "620", "price": "Rs 1,800"},
    ],
    "trips": {
        "ongoing": [
            {
                "title": "Goa Getaway",
                "place": "Goa, India",
                "dates": "Apr 12 - Apr 16, 2025",
                "cities": "2 cities",
                "progress": 75,
                "image": "/static/assets/goa.jpg",
                "status": "Ongoing",
            }
        ],
        "upcoming": [
            {
                "title": "Europe Adventure",
                "place": "Paris, Rome & 4 more",
                "dates": "May 25 - Jun 05, 2025",
                "progress": 75,
                "image": "/static/assets/paris.jpg",
                "status": "Upcoming",
            },
            {
                "title": "Himalayan Escape",
                "place": "Manali, Leh & 3 more",
                "dates": "Jul 10 - Jul 18, 2025",
                "progress": 40,
                "image": "/static/assets/himalaya.jpg",
                "status": "Planning",
            },
        ],
        "completed": [
            {"title": "Bali Retreat", "place": "Bali, Indonesia", "dates": "Mar 01 - Mar 08, 2025", "image": "/static/assets/bali.jpg"},
            {"title": "Tokyo Explorer", "place": "Tokyo, Japan", "dates": "Jan 15 - Jan 22, 2025", "image": "/static/assets/tokyo.jpg"},
            {"title": "NYC Weekend", "place": "New York, USA", "dates": "Dec 05 - Dec 08, 2024", "image": "/static/assets/nyc.jpg"},
        ],
    },
    "itinerary": [
        {
            "day": 1,
            "date": "May 25",
            "title": "Arrival in Paris",
            "city": "Paris, France",
            "image": "/static/assets/paris.jpg",
            "total": "Rs 19,900",
            "items": [
                {"time": "10:30 AM", "name": "Arrive at Paris Charles de Gaulle Airport", "cost": "Rs 0", "type": "Transport", "icon": "plane"},
                {"time": "11:30 AM", "name": "Airport Transfer to Hotel", "cost": "Rs 3,200", "type": "Transport", "icon": "car"},
                {"time": "02:00 PM", "name": "Check-in at Hotel des Arts Montmartre", "cost": "Rs 12,500", "type": "Accommodation", "icon": "building-2"},
                {"time": "04:30 PM", "name": "Explore Montmartre & Sacre-Coeur", "cost": "Rs 1,800", "type": "Activities", "icon": "camera"},
                {"time": "07:30 PM", "name": "Dinner at Le Consulat", "cost": "Rs 2,400", "type": "Food", "icon": "utensils"},
            ],
        },
        {
            "day": 2,
            "date": "May 26",
            "title": "Explore Paris",
            "city": "Paris, France",
            "image": "/static/assets/louvre.jpg",
            "total": "Rs 10,200",
            "items": [
                {"time": "08:30 AM", "name": "Breakfast at Cafe de Flore", "cost": "Rs 1,200", "type": "Food", "icon": "utensils"},
                {"time": "10:00 AM", "name": "Louvre Museum Guided Tour", "cost": "Rs 3,800", "type": "Activities", "icon": "camera"},
                {"time": "02:30 PM", "name": "Seine River Cruise", "cost": "Rs 2,000", "type": "Activities", "icon": "ship"},
                {"time": "07:00 PM", "name": "Dinner at Les Ombres", "cost": "Rs 3,200", "type": "Food", "icon": "utensils"},
            ],
        },
        {
            "day": 3,
            "date": "May 27",
            "title": "Train to Rome",
            "city": "Rome, Italy",
            "image": "/static/assets/rome.jpg",
            "total": "Rs 13,100",
            "items": [
                {"time": "08:00 AM", "name": "Check-out & Transfer to Gare de Lyon", "cost": "Rs 1,600", "type": "Transport", "icon": "car"},
                {"time": "10:22 AM", "name": "TGV Train to Rome", "cost": "Rs 9,500", "type": "Transport", "icon": "train"},
                {"time": "02:42 PM", "name": "Arrive in Rome & Transfer to Hotel", "cost": "Rs 2,000", "type": "Transport", "icon": "car"},
            ],
        },
    ],
    "packing": [
        {"group": "Documents", "icon": "clipboard-check", "packed": 4, "total": 5, "items": ["Passport", "Visa", "Travel Insurance", "Boarding Passes", "International Driving Permit"]},
        {"group": "Clothing", "icon": "shirt", "packed": 8, "total": 12, "items": ["T-Shirts", "Jeans / Pants", "Light Jacket", "Underwear", "Socks"]},
        {"group": "Electronics", "icon": "plug", "packed": 5, "total": 7, "items": ["Phone", "Phone Charger", "Universal Adapter", "Power Bank"]},
    ],
    "notes": [
        {"day": "Day 1", "title": "Arrival in Paris", "body": "Land at CDG in the morning. Take RER B to city center.", "date": "May 25, 2025 - 10:30 AM", "image": "/static/assets/paris.jpg"},
        {"day": "Day 2", "title": "Explore Paris", "body": "Visit Louvre Museum in the morning. Seine River cruise in the evening.", "date": "May 26, 2025 - 09:15 AM", "image": "/static/assets/louvre.jpg"},
        {"day": "Day 3", "title": "Train to Rome", "body": "High-speed train from Paris to Rome. Check-in and relax.", "date": "May 27, 2025 - 08:45 AM", "image": "/static/assets/rome.jpg"},
        {"day": "Stop", "title": "Packing Tip", "body": "Keep a small daypack for essentials like sunscreen and a power bank.", "date": "May 24, 2025 - 07:50 PM", "image": "/static/assets/santorini-card.jpg"},
    ],
    "community": [
        {
            "name": "Neha Verma",
            "meta": "Queenstown, New Zealand",
            "title": "7-Day South Island Road Trip",
            "body": "An unforgettable adventure through New Zealand's most stunning landscapes.",
            "image": "/static/assets/community-roadtrip.jpg",
            "likes": 128,
            "comments": 23,
            "tags": ["Adventure", "Road Trip"],
        },
        {
            "name": "Rohan Mehta",
            "meta": "Tokyo, Japan",
            "title": "3 Days in Tokyo: Culture & Food",
            "body": "Exploring temples, hidden alleys, and the best ramen spots in Tokyo.",
            "image": "/static/assets/community-tokyo.jpg",
            "likes": 96,
            "comments": 15,
            "tags": ["Food", "Culture", "City Break"],
        },
    ],
}


class VoyageHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/data":
            return self._send_json(VOYAGE_DATA)
        if parsed.path == "/api/health":
            return self._send_json({"ok": True, "service": "voyage"})
        if parsed.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/trips":
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        length = int(self.headers.get("Content-Length", 0))
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            self.send_error(HTTPStatus.BAD_REQUEST, "Invalid JSON")
            return

        trip_name = payload.get("tripName") or "Personalized Voyage"
        response = {
            "message": f"{trip_name} saved",
            "nextStep": "Add destinations",
            "suggestedStops": ["Paris", "Rome", "Santorini"],
            "estimatedBudget": "Rs 1,42,000",
        }
        self._send_json(response, HTTPStatus.CREATED)

    def _send_json(self, payload, status=HTTPStatus.OK):
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description="Run the Voyage local web app.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), VoyageHandler)
    print(f"Voyage is running at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Voyage")


if __name__ == "__main__":
    main()
