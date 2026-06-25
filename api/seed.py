"""
Seed the properties table with 100 fake property entries using Faker.
Usage: python api/seed.py
"""

import os
from supabase import create_client, Client
from faker import Faker

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://yaqmyvliopwbxxiqattb.supabase.co")
SUPABASE_KEY = os.environ.get(
    "SUPABASE_KEY",
    "sb_publishable_xsHxEM5qk9pVAyjnsDsyVw_Yn7SzsmD",
)

CITIES_STATES = [
    ("New York", "NY"),
    ("Los Angeles", "CA"),
    ("Chicago", "IL"),
    ("Houston", "TX"),
    ("Phoenix", "AZ"),
    ("Philadelphia", "PA"),
    ("San Antonio", "TX"),
    ("San Diego", "CA"),
    ("Dallas", "TX"),
    ("Austin", "TX"),
]

AMENITIES_POOL = [
    "Swimming Pool",
    "Gym",
    "Parking",
    "Laundry",
    "Doorman",
    "Elevator",
    "Rooftop",
    "Garden",
    "Storage Unit",
    "Bike Storage",
    "Concierge",
    "Business Center",
    "Pet Spa",
    "Sauna",
    "Hot Tub",
    "Tennis Court",
    "Basketball Court",
    "Movie Theater",
    "Game Room",
    "Rooftop Lounge",
]

STREET_NAMES = [
    "Park Avenue", "Broadway", "Main Street", "Oak Street", "Elm Street",
    "Maple Avenue", "Lake Drive", "River Road", "Highland Boulevard",
    "Sunset Boulevard", "Ocean Avenue", "Cedar Lane", "Pine Street",
    "Washington Street", "Lincoln Boulevard", "Jefferson Avenue",
    "Madison Avenue", "Lexington Avenue", "Fifth Avenue", "Wall Street",
]

PROPERTY_STYLES = [
    "Luxury", "Modern", "Classic", "Contemporary", "Charming",
    "Spacious", "Cozy", "Elegant", "Stylish", "Urban",
]


def generate_property(fake: Faker, id: int) -> dict:
    city, state = fake.random.choice(CITIES_STATES)
    street = fake.random.choice(STREET_NAMES)
    number = fake.building_number()
    style = fake.random.choice(PROPERTY_STYLES)
    property_type = fake.random.choice(["Studio", "Apartment", "Loft", "Penthouse", "Townhouse"])
    min_rent = fake.random.randint(1200, 8500)
    # Round to nearest 50
    min_rent = round(min_rent / 50) * 50

    num_amenities = fake.random.randint(2, 8)
    amenities = fake.random.sample(AMENITIES_POOL, num_amenities)
    amenities_text = ", ".join(amenities)

    pet_friendly = fake.boolean(chance_of_getting_true=40)
    near_metro = fake.boolean(chance_of_getting_true=65)
    new_dev = fake.boolean(chance_of_getting_true=25)

    bedrooms = fake.random.choice(["studio", "1-bedroom", "2-bedroom", "3-bedroom"])
    sqft = fake.random.randint(400, 2500)
    year_built = fake.random.randint(1950, 2025)
    pet_text = "Pets are welcome" if pet_friendly else "No pets allowed"
    metro_text = "Steps from public transit" if near_metro else "A short drive from downtown"
    dev_text = "brand new development" if new_dev else "well-established building"

    search_text = (
        f"{bedrooms.capitalize()} {style.lower()} {property_type.lower()} for rent in {city}, {state}. "
        f"This {sqft} sqft unit in a {dev_text} offers amenities including {amenities_text}. "
        f"{pet_text}. "
        f"Rent starts at ${min_rent}/month. "
        f"{metro_text}. Built in {year_built}."
    )

    return {
        "name": f"{style} {property_type} #{id}",
        "address": f"{number} {street}",
        "city": city,
        "state": state,
        "min_rent": min_rent,
        "luxury": min_rent >= 5000,
        "pet_friendly": pet_friendly,
        "near_metro": near_metro,
        "new_development": new_dev,
        "amenities": amenities,
        "search_text": search_text,
    }


def main():
    fake = Faker()
    client: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

    print("Generating 100 property records...")
    records = [generate_property(fake, i) for i in range(1, 101)]

    print("Inserting into Supabase...")
    result = client.table("properties").insert(records).execute()

    print(f"Done! Inserted {len(result.data)} properties.")


if __name__ == "__main__":
    main()
