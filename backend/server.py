from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import swisseph as swe
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = os.environ['JWT_ALGORITHM']
JWT_EXPIRATION = int(os.environ.get('JWT_EXPIRATION_HOURS', 720))

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Pydantic Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    free_questions_remaining: int = 5
    total_questions_asked: int = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BirthDetails(BaseModel):
    name: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    latitude: float
    longitude: float
    timezone_offset: float

class KundaliChart(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    birth_details: BirthDetails
    chart_data: dict
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChatRequest(BaseModel):
    message: str
    kundali_id: Optional[str] = None

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    message: str
    response: str
    kundali_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION)
    payload = {
        "user_id": user_id,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    payload = decode_jwt_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Vedic Astrology Calculations
def calculate_julian_day(year: int, month: int, day: int, hour: int, minute: int, tz_offset: float) -> float:
    """Calculate Julian Day Number"""
    ut_hour = hour + minute / 60.0 - tz_offset
    jd = swe.julday(year, month, day, ut_hour)
    return jd

def get_ayanamsa(jd: float) -> float:
    """Get Lahiri Ayanamsa for sidereal calculations"""
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ayanamsa = swe.get_ayanamsa_ut(jd)
    return ayanamsa

def get_ascendant(jd: float, lat: float, lon: float) -> float:
    """Calculate Ascendant (Lagna) using Sidereal zodiac with accurate degree"""
    # Calculate tropical ascendant first
    result = swe.houses(jd, lat, lon, b'P')  # Placidus
    tropical_asc = result[0][0]
    
    # Get Lahiri Ayanamsa and convert to sidereal
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ayanamsa = swe.get_ayanamsa_ut(jd)
    sidereal_asc = (tropical_asc - ayanamsa) % 360
    
    return sidereal_asc

def get_planet_position(jd: float, planet_id: int) -> dict:
    """Get planet position in Sidereal zodiac"""
    # Calculate tropical position first
    result = swe.calc_ut(jd, planet_id)
    tropical_longitude = result[0][0]
    
    # Get Lahiri Ayanamsa and convert to sidereal
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ayanamsa = swe.get_ayanamsa_ut(jd)
    sidereal_longitude = (tropical_longitude - ayanamsa) % 360
    
    # Convert to sign and degree
    sign_num = int(sidereal_longitude / 30)
    degree_in_sign = sidereal_longitude % 30
    
    signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
             'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
    
    return {
        "longitude": sidereal_longitude,
        "sign": signs[sign_num],
        "sign_num": sign_num + 1,
        "degree": degree_in_sign
    }

def calculate_vimshottari_dasha(moon_longitude: float, birth_date: str) -> dict:
    """Calculate Vimshottari Dasha periods based on Moon's nakshatra"""
    
    # 27 Nakshatras and their ruling planets
    nakshatras = [
        ('Ashwini', 'Ketu'), ('Bharani', 'Venus'), ('Krittika', 'Sun'),
        ('Rohini', 'Moon'), ('Mrigashira', 'Mars'), ('Ardra', 'Rahu'),
        ('Punarvasu', 'Jupiter'), ('Pushya', 'Saturn'), ('Ashlesha', 'Mercury'),
        ('Magha', 'Ketu'), ('Purva Phalguni', 'Venus'), ('Uttara Phalguni', 'Sun'),
        ('Hasta', 'Moon'), ('Chitra', 'Mars'), ('Swati', 'Rahu'),
        ('Vishakha', 'Jupiter'), ('Anuradha', 'Saturn'), ('Jyeshtha', 'Mercury'),
        ('Mula', 'Ketu'), ('Purva Ashadha', 'Venus'), ('Uttara Ashadha', 'Sun'),
        ('Shravana', 'Moon'), ('Dhanishta', 'Mars'), ('Shatabhisha', 'Rahu'),
        ('Purva Bhadrapada', 'Jupiter'), ('Uttara Bhadrapada', 'Saturn'), ('Revati', 'Mercury')
    ]
    
    # Dasha periods in years
    dasha_years = {
        'Ketu': 7, 'Venus': 20, 'Sun': 6, 'Moon': 10,
        'Mars': 7, 'Rahu': 18, 'Jupiter': 16, 'Saturn': 19, 'Mercury': 17
    }
    
    # Dasha sequence (after current dasha)
    dasha_sequence = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
    
    # Calculate nakshatra (each nakshatra is 13°20')
    nakshatra_index = int(moon_longitude / (360 / 27))
    nakshatra_name, ruling_planet = nakshatras[nakshatra_index]
    
    # Calculate position within nakshatra
    nakshatra_degree = moon_longitude % (360 / 27)
    nakshatra_percent = nakshatra_degree / (360 / 27)
    
    # Calculate elapsed period of current dasha
    total_dasha_years = dasha_years[ruling_planet]
    elapsed_years = total_dasha_years * nakshatra_percent
    remaining_years = total_dasha_years - elapsed_years
    
    # Parse birth date
    from datetime import datetime, timedelta
    birth_dt = datetime.strptime(birth_date, '%Y-%m-%d')
    
    # Calculate dasha periods
    current_date = birth_dt
    dasha_periods = []
    
    # Current dasha (partial)
    start_date = birth_dt - timedelta(days=elapsed_years * 365.25)
    end_date = birth_dt + timedelta(days=remaining_years * 365.25)
    dasha_periods.append({
        'planet': ruling_planet,
        'start_date': start_date.strftime('%Y-%m-%d'),
        'end_date': end_date.strftime('%Y-%m-%d'),
        'years': total_dasha_years,
        'status': 'current'
    })
    
    # Future dashas
    current_date = end_date
    current_planet_index = dasha_sequence.index(ruling_planet)
    
    for i in range(1, 9):  # Next 8 dashas (complete cycle)
        planet_index = (current_planet_index + i) % 9
        planet = dasha_sequence[planet_index]
        years = dasha_years[planet]
        
        start_date = current_date
        end_date = current_date + timedelta(days=years * 365.25)
        
        dasha_periods.append({
            'planet': planet,
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': end_date.strftime('%Y-%m-%d'),
            'years': years,
            'status': 'future'
        })
        
        current_date = end_date
    
    return {
        'birth_nakshatra': nakshatra_name,
        'nakshatra_lord': ruling_planet,
        'current_dasha': ruling_planet,
        'dasha_balance_at_birth': remaining_years,
        'periods': dasha_periods
    }

def calculate_kundali(birth_details: BirthDetails) -> dict:
    """Calculate complete Kundali"""
    # Parse date and time
    date_parts = birth_details.date.split('-')
    time_parts = birth_details.time.split(':')
    
    year = int(date_parts[0])
    month = int(date_parts[1])
    day = int(date_parts[2])
    hour = int(time_parts[0])
    minute = int(time_parts[1])
    
    # Calculate Julian Day
    jd = calculate_julian_day(year, month, day, hour, minute, birth_details.timezone_offset)
    
    # Calculate Ascendant
    ascendant = get_ascendant(jd, birth_details.latitude, birth_details.longitude)
    asc_sign_num = int(ascendant / 30)
    asc_degree = ascendant % 30
    
    signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
             'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
    
    # Planet IDs in Swiss Ephemeris
    planets = {
        'Sun': swe.SUN,
        'Moon': swe.MOON,
        'Mars': swe.MARS,
        'Mercury': swe.MERCURY,
        'Jupiter': swe.JUPITER,
        'Venus': swe.VENUS,
        'Saturn': swe.SATURN,
        'Rahu': swe.MEAN_NODE,
        'Ketu': swe.MEAN_NODE  # Ketu is 180 degrees opposite to Rahu
    }
    
    # Calculate planet positions
    planet_positions = {}
    for planet_name, planet_id in planets.items():
        pos = get_planet_position(jd, planet_id)
        
        # Special handling for Ketu (opposite to Rahu)
        if planet_name == 'Ketu':
            ketu_lon = (pos['longitude'] + 180) % 360
            ketu_sign_num = int(ketu_lon / 30)
            ketu_degree = ketu_lon % 30
            pos = {
                "longitude": ketu_lon,
                "sign": signs[ketu_sign_num],
                "sign_num": ketu_sign_num + 1,
                "degree": ketu_degree
            }
        
        planet_positions[planet_name] = pos
    
    # Calculate house cusps for North Indian chart using Sidereal
    # Get tropical cusps first, then convert
    houses_result = swe.houses(jd, birth_details.latitude, birth_details.longitude, b'P')
    ayanamsa = get_ayanamsa(jd)
    house_cusps = [(houses_result[0][i] - ayanamsa) % 360 for i in range(12)]
    
    # Navamsha calculation (D9)
    navamsha_positions = {}
    for planet_name, pos in planet_positions.items():
        lon = pos['longitude']
        # Each sign is divided into 9 parts (Navamsha)
        sign_pos = lon % 30
        navamsha_num = int(sign_pos / (30/9))
        base_sign = int(lon / 30)
        
        # Calculate Navamsha sign
        if base_sign % 2 == 0:  # Even signs: Movable
            nav_sign = (base_sign * 9 + navamsha_num) % 12
        else:  # Odd signs: Fixed
            nav_sign = ((base_sign + 1) * 9 + navamsha_num) % 12
        
        navamsha_positions[planet_name] = {
            "sign": signs[nav_sign],
            "sign_num": nav_sign + 1
        }
    
    # Calculate Vimshottari Dasha
    moon_position = planet_positions['Moon']['longitude']
    vimshottari_dasha = calculate_vimshottari_dasha(moon_position, birth_details.date)
    
    return {
        "ascendant": {
            "degree": asc_degree,
            "sign": signs[asc_sign_num],
            "sign_num": asc_sign_num + 1
        },
        "planets": planet_positions,
        "houses": [int(cusp / 30) + 1 for cusp in house_cusps],
        "navamsha": navamsha_positions,
        "vimshottari_dasha": vimshottari_dasha,
        "julian_day": jd,
        "ayanamsa": get_ayanamsa(jd),
        "zodiac_type": "Sidereal (Lahiri Ayanamsa)"
    }

# API Routes
@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": hash_password(user_data.password),
        "free_questions_remaining": 5,
        "total_questions_asked": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Generate token
    token = create_jwt_token(user_id)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "free_questions_remaining": 5
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    # Find user
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate token
    token = create_jwt_token(user["id"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "free_questions_remaining": user.get("free_questions_remaining", 0)
        }
    }

@api_router.get("/user/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "name": current_user["name"],
        "free_questions_remaining": current_user.get("free_questions_remaining", 0),
        "total_questions_asked": current_user.get("total_questions_asked", 0)
    }

@api_router.post("/kundali/create")
async def create_kundali(birth_details: BirthDetails, current_user: dict = Depends(get_current_user)):
    try:
        # Calculate kundali
        chart_data = calculate_kundali(birth_details)
        
        # Create response object
        kundali_id = str(uuid.uuid4())
        created_at = datetime.now(timezone.utc).isoformat()
        
        # Save to database
        kundali_doc = {
            "id": kundali_id,
            "user_id": current_user["id"],
            "birth_details": birth_details.model_dump(),
            "chart_data": chart_data,
            "created_at": created_at
        }
        
        await db.kundalis.insert_one(kundali_doc)
        
        # Return response without MongoDB _id
        return {
            "id": kundali_id,
            "user_id": current_user["id"],
            "birth_details": birth_details.model_dump(),
            "chart_data": chart_data,
            "created_at": created_at
        }
    except Exception as e:
        logging.error(f"Error calculating kundali: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error calculating kundali: {str(e)}")

@api_router.get("/kundali/list")
async def list_kundalis(current_user: dict = Depends(get_current_user)):
    kundalis = await db.kundalis.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return kundalis

@api_router.get("/kundali/{kundali_id}")
async def get_kundali(kundali_id: str, current_user: dict = Depends(get_current_user)):
    kundali = await db.kundalis.find_one({"id": kundali_id, "user_id": current_user["id"]}, {"_id": 0})
    if not kundali:
        raise HTTPException(status_code=404, detail="Kundali not found")
    return kundali

@api_router.post("/chat")
async def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    # Check if user has questions remaining
    if current_user.get("free_questions_remaining", 0) <= 0:
        raise HTTPException(status_code=403, detail="No questions remaining. Please purchase more credits.")
    
    # Get kundali data if provided
    kundali_context = ""
    if request.kundali_id:
        kundali = await db.kundalis.find_one({"id": request.kundali_id, "user_id": current_user["id"]}, {"_id": 0})
        if kundali:
            chart_data = kundali["chart_data"]
            birth = kundali["birth_details"]
            
            # Build context with chart and dasha information
            kundali_context = f"""

User's Birth Chart:
- Name: {birth['name']}
- Birth Date: {birth['date']} at {birth['time']}
- Ascendant: {chart_data['ascendant']['sign']} ({chart_data['ascendant']['degree']:.2f}°)

Planetary Positions:"""
            for planet, pos in chart_data['planets'].items():
                kundali_context += f"\n  - {planet}: {pos['sign']} ({pos['degree']:.2f}°)"
            
            # Add Vimshottari Dasha information
            if 'vimshottari_dasha' in chart_data:
                dasha = chart_data['vimshottari_dasha']
                kundali_context += f"\n\nVimshottari Dasha Information:"
                kundali_context += f"\n  - Birth Nakshatra: {dasha['birth_nakshatra']}"
                kundali_context += f"\n  - Nakshatra Lord: {dasha['nakshatra_lord']}"
                kundali_context += f"\n  - Current Mahadasha at Birth: {dasha['current_dasha']} ({dasha['dasha_balance_at_birth']:.2f} years remaining)"
                
                # Add first 3 dasha periods for context
                kundali_context += f"\n  - Dasha Sequence (first 3 periods):"
                for i, period in enumerate(dasha['periods'][:3]):
                    status = "Current" if period['status'] == 'current' else "Next"
                    kundali_context += f"\n    {i+1}. {period['planet']} Mahadasha: {period['start_date']} to {period['end_date']} ({period['years']} years)"
            
            kundali_context += "\n\nIMPORTANT: When answering, consider the dasha periods and their timing for predictions and guidance."
    
    
    # Call OpenAI via Emergent LLM
    try:
        chat_instance = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=f"user_{current_user['id']}",
            system_message=f"""You are an expert Vedic astrologer with deep knowledge of Jyotish (Vedic astrology). 
            Provide insightful, compassionate guidance based on planetary positions, houses, and Vedic principles.
            Consider the Ascendant (Lagna), planetary positions, house placements, and aspects.
            Explain concepts clearly and provide practical life guidance.{kundali_context}"""
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=request.message)
        response = await chat_instance.send_message(user_message)
        
        # Save chat message
        chat_doc = {
            "id": str(uuid.uuid4()),
            "user_id": current_user["id"],
            "message": request.message,
            "response": response,
            "kundali_id": request.kundali_id,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_messages.insert_one(chat_doc)
        
        # Update user's question count
        await db.users.update_one(
            {"id": current_user["id"]},
            {
                "$inc": {
                    "free_questions_remaining": -1,
                    "total_questions_asked": 1
                }
            }
        )
        
        return {
            "response": response,
            "questions_remaining": current_user.get("free_questions_remaining", 0) - 1
        }
    except Exception as e:
        logging.error(f"Error in chat: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")

@api_router.get("/chat/history")
async def get_chat_history(current_user: dict = Depends(get_current_user)):
    messages = await db.chat_messages.find({"user_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return messages

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()