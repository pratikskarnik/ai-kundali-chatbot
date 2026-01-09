#!/usr/bin/env python3
"""
Quick Backend API Test for Kundalytics - Focus on Core Features
"""

import requests
import sys
from datetime import datetime

def test_core_apis():
    base_url = "https://kundalytics.preview.emergentagent.com/api"
    
    # Test user registration
    timestamp = datetime.now().strftime('%H%M%S')
    user_data = {
        "email": f"test{timestamp}@kundalytics.com",
        "password": "Test123!",
        "name": "Test User"
    }
    
    print("🔍 Testing User Registration...")
    response = requests.post(f"{base_url}/auth/register", json=user_data, timeout=10)
    if response.status_code == 200:
        token = response.json()['token']
        print("✅ Registration successful")
    else:
        print(f"❌ Registration failed: {response.status_code}")
        return False
    
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    
    # Test kundali creation
    print("🔍 Testing Kundali Creation...")
    kundali_data = {
        "name": "Rahul Sharma",
        "date": "1990-05-15",
        "time": "14:30",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "timezone_offset": 5.5
    }
    
    response = requests.post(f"{base_url}/kundali/create", json=kundali_data, headers=headers, timeout=15)
    if response.status_code == 200:
        kundali_id = response.json()['id']
        chart_data = response.json()['chart_data']
        print(f"✅ Kundali created: {kundali_id}")
        print(f"   Ascendant: {chart_data['ascendant']['sign']} ({chart_data['ascendant']['degree']:.2f}°)")
        print(f"   Planets: {len(chart_data['planets'])}")
        print(f"   Navamsha: {len(chart_data['navamsha'])}")
    else:
        print(f"❌ Kundali creation failed: {response.status_code}")
        return False
    
    # Test AI chat
    print("🔍 Testing AI Chat...")
    chat_data = {"message": "What is the significance of Moon in Vedic astrology?"}
    
    response = requests.post(f"{base_url}/chat", json=chat_data, headers=headers, timeout=45)
    if response.status_code == 200:
        ai_response = response.json()['response']
        questions_left = response.json()['questions_remaining']
        print(f"✅ AI Chat working - {len(ai_response)} chars response")
        print(f"   Questions remaining: {questions_left}")
    else:
        print(f"❌ AI Chat failed: {response.status_code}")
        return False
    
    # Test kundali-specific chat
    print("🔍 Testing Kundali-Specific Chat...")
    chat_data = {
        "message": "What does my ascendant sign indicate?",
        "kundali_id": kundali_id
    }
    
    response = requests.post(f"{base_url}/chat", json=chat_data, headers=headers, timeout=45)
    if response.status_code == 200:
        ai_response = response.json()['response']
        questions_left = response.json()['questions_remaining']
        print(f"✅ Kundali Chat working - {len(ai_response)} chars response")
        print(f"   Questions remaining: {questions_left}")
    else:
        print(f"❌ Kundali Chat failed: {response.status_code}")
        return False
    
    print("\n🎉 Core backend functionality is working!")
    return True

if __name__ == "__main__":
    success = test_core_apis()
    sys.exit(0 if success else 1)