#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Kundalytics - AI Vedic Astrology Platform
Tests all API endpoints with proper authentication and data validation
"""

import requests
import sys
import json
from datetime import datetime
import time

class KundalyticsAPITester:
    def __init__(self, base_url="https://kundalytics.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_kundali_id = None
        
        # Test user data
        timestamp = datetime.now().strftime('%H%M%S')
        self.test_user = {
            "email": f"test{timestamp}@kundalytics.com",
            "password": "Test123!",
            "name": "Test User"
        }
        
        # Test kundali data
        self.test_kundali = {
            "name": "Rahul Sharma",
            "date": "1990-05-15",
            "time": "14:30",
            "latitude": 28.6139,
            "longitude": 77.2090,
            "timezone_offset": 5.5
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
    def make_request(self, method, endpoint, data=None, auth_required=True):
        """Make HTTP request with proper headers"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request error: {str(e)}")
            return None

    def test_user_registration(self):
        """Test user registration endpoint"""
        print(f"\n🔍 Testing User Registration...")
        
        response = self.make_request('POST', 'auth/register', self.test_user, auth_required=False)
        
        if not response:
            self.log_test("User Registration", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.token = data['token']
                self.user_id = data['user']['id']
                # Verify 5 free questions are given
                free_questions = data['user'].get('free_questions_remaining', 0)
                if free_questions == 5:
                    self.log_test("User Registration", True)
                    print(f"   Token received: {self.token[:20]}...")
                    print(f"   User ID: {self.user_id}")
                    print(f"   Free questions: {free_questions}")
                    return True
                else:
                    self.log_test("User Registration", False, f"Expected 5 free questions, got {free_questions}")
            else:
                self.log_test("User Registration", False, "Missing token or user in response")
        else:
            self.log_test("User Registration", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_user_login(self):
        """Test user login endpoint"""
        print(f"\n🔍 Testing User Login...")
        
        login_data = {
            "email": self.test_user["email"],
            "password": self.test_user["password"]
        }
        
        response = self.make_request('POST', 'auth/login', login_data, auth_required=False)
        
        if not response:
            self.log_test("User Login", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if 'token' in data and 'user' in data:
                # Update token (should be same user)
                new_token = data['token']
                self.log_test("User Login", True)
                print(f"   New token received: {new_token[:20]}...")
                return True
            else:
                self.log_test("User Login", False, "Missing token or user in response")
        else:
            self.log_test("User Login", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_user_profile(self):
        """Test get user profile endpoint"""
        print(f"\n🔍 Testing User Profile...")
        
        response = self.make_request('GET', 'user/profile')
        
        if not response:
            self.log_test("User Profile", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            required_fields = ['id', 'email', 'name', 'free_questions_remaining']
            if all(field in data for field in required_fields):
                self.log_test("User Profile", True)
                print(f"   Profile: {data['name']} ({data['email']})")
                print(f"   Questions remaining: {data['free_questions_remaining']}")
                return True
            else:
                missing = [f for f in required_fields if f not in data]
                self.log_test("User Profile", False, f"Missing fields: {missing}")
        else:
            self.log_test("User Profile", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_create_kundali(self):
        """Test kundali creation endpoint"""
        print(f"\n🔍 Testing Kundali Creation...")
        
        response = self.make_request('POST', 'kundali/create', self.test_kundali)
        
        if not response:
            self.log_test("Kundali Creation", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            required_fields = ['id', 'user_id', 'birth_details', 'chart_data']
            if all(field in data for field in required_fields):
                self.created_kundali_id = data['id']
                
                # Verify chart data structure
                chart_data = data['chart_data']
                chart_required = ['ascendant', 'planets', 'houses', 'navamsha']
                if all(field in chart_data for field in chart_required):
                    # Check ascendant
                    asc = chart_data['ascendant']
                    if 'sign' in asc and 'degree' in asc:
                        # Check planets
                        planets = chart_data['planets']
                        expected_planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
                        if all(planet in planets for planet in expected_planets):
                            # Check navamsha
                            navamsha = chart_data['navamsha']
                            if all(planet in navamsha for planet in expected_planets):
                                self.log_test("Kundali Creation", True)
                                print(f"   Kundali ID: {self.created_kundali_id}")
                                print(f"   Ascendant: {asc['sign']} ({asc['degree']:.2f}°)")
                                print(f"   Planets calculated: {len(planets)}")
                                print(f"   Navamsha calculated: {len(navamsha)}")
                                return True
                            else:
                                self.log_test("Kundali Creation", False, "Incomplete navamsha data")
                        else:
                            missing_planets = [p for p in expected_planets if p not in planets]
                            self.log_test("Kundali Creation", False, f"Missing planets: {missing_planets}")
                    else:
                        self.log_test("Kundali Creation", False, "Invalid ascendant data")
                else:
                    missing_chart = [f for f in chart_required if f not in chart_data]
                    self.log_test("Kundali Creation", False, f"Missing chart data: {missing_chart}")
            else:
                missing = [f for f in required_fields if f not in data]
                self.log_test("Kundali Creation", False, f"Missing fields: {missing}")
        else:
            self.log_test("Kundali Creation", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_list_kundalis(self):
        """Test list kundalis endpoint"""
        print(f"\n🔍 Testing List Kundalis...")
        
        response = self.make_request('GET', 'kundali/list')
        
        if not response:
            self.log_test("List Kundalis", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if isinstance(data, list):
                if len(data) > 0 and self.created_kundali_id:
                    # Check if our created kundali is in the list
                    found = any(k.get('id') == self.created_kundali_id for k in data)
                    if found:
                        self.log_test("List Kundalis", True)
                        print(f"   Found {len(data)} kundali(s)")
                        return True
                    else:
                        self.log_test("List Kundalis", False, "Created kundali not found in list")
                else:
                    self.log_test("List Kundalis", True)
                    print(f"   Found {len(data)} kundali(s)")
                    return True
            else:
                self.log_test("List Kundalis", False, "Response is not a list")
        else:
            self.log_test("List Kundalis", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_get_kundali(self):
        """Test get specific kundali endpoint"""
        print(f"\n🔍 Testing Get Kundali...")
        
        if not self.created_kundali_id:
            self.log_test("Get Kundali", False, "No kundali ID available")
            return False
        
        response = self.make_request('GET', f'kundali/{self.created_kundali_id}')
        
        if not response:
            self.log_test("Get Kundali", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if data.get('id') == self.created_kundali_id:
                self.log_test("Get Kundali", True)
                print(f"   Retrieved kundali: {data['birth_details']['name']}")
                return True
            else:
                self.log_test("Get Kundali", False, "Wrong kundali returned")
        else:
            self.log_test("Get Kundali", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_ai_chat_general(self):
        """Test AI chat without kundali context"""
        print(f"\n🔍 Testing AI Chat (General)...")
        
        chat_data = {
            "message": "What is the significance of Moon in Vedic astrology?"
        }
        
        response = self.make_request('POST', 'chat', chat_data)
        
        if not response:
            self.log_test("AI Chat General", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if 'response' in data and 'questions_remaining' in data:
                ai_response = data['response']
                questions_left = data['questions_remaining']
                if len(ai_response) > 50:  # Reasonable response length
                    self.log_test("AI Chat General", True)
                    print(f"   AI Response length: {len(ai_response)} chars")
                    print(f"   Questions remaining: {questions_left}")
                    print(f"   Response preview: {ai_response[:100]}...")
                    return True
                else:
                    self.log_test("AI Chat General", False, "Response too short")
            else:
                self.log_test("AI Chat General", False, "Missing response or questions_remaining")
        else:
            self.log_test("AI Chat General", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_ai_chat_with_kundali(self):
        """Test AI chat with kundali context"""
        print(f"\n🔍 Testing AI Chat (With Kundali)...")
        
        if not self.created_kundali_id:
            self.log_test("AI Chat With Kundali", False, "No kundali ID available")
            return False
        
        chat_data = {
            "message": "What does my ascendant sign indicate about my personality?",
            "kundali_id": self.created_kundali_id
        }
        
        response = self.make_request('POST', 'chat', chat_data)
        
        if not response:
            self.log_test("AI Chat With Kundali", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if 'response' in data and 'questions_remaining' in data:
                ai_response = data['response']
                questions_left = data['questions_remaining']
                if len(ai_response) > 50:  # Reasonable response length
                    self.log_test("AI Chat With Kundali", True)
                    print(f"   AI Response length: {len(ai_response)} chars")
                    print(f"   Questions remaining: {questions_left}")
                    print(f"   Response preview: {ai_response[:100]}...")
                    return True
                else:
                    self.log_test("AI Chat With Kundali", False, "Response too short")
            else:
                self.log_test("AI Chat With Kundali", False, "Missing response or questions_remaining")
        else:
            self.log_test("AI Chat With Kundali", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def test_exhaust_credits(self):
        """Test exhausting all credits"""
        print(f"\n🔍 Testing Credit Exhaustion...")
        
        # Ask 3 more questions to exhaust credits (already asked 2)
        for i in range(3):
            chat_data = {
                "message": f"Test question {i+3}: Tell me about planetary aspects."
            }
            
            response = self.make_request('POST', 'chat', chat_data)
            if response and response.status_code == 200:
                data = response.json()
                questions_left = data.get('questions_remaining', 0)
                print(f"   Question {i+3}: {questions_left} questions remaining")
                
                if questions_left == 0:
                    break
            else:
                self.log_test("Credit Exhaustion", False, f"Failed on question {i+3}")
                return False
        
        # Now try to ask another question (should fail)
        chat_data = {
            "message": "This should fail - no credits left"
        }
        
        response = self.make_request('POST', 'chat', chat_data)
        
        if not response:
            self.log_test("Credit Exhaustion", False, "Request failed")
            return False
            
        # Should get 403 Forbidden
        if response.status_code == 403:
            self.log_test("Credit Exhaustion", True)
            print(f"   Correctly blocked with status 403")
            return True
        else:
            self.log_test("Credit Exhaustion", False, f"Expected 403, got {response.status_code}")
        
        return False

    def test_chat_history(self):
        """Test chat history endpoint"""
        print(f"\n🔍 Testing Chat History...")
        
        response = self.make_request('GET', 'chat/history')
        
        if not response:
            self.log_test("Chat History", False, "Request failed")
            return False
            
        success = response.status_code == 200
        if success:
            data = response.json()
            if isinstance(data, list):
                if len(data) >= 5:  # Should have at least 5 messages from our tests
                    self.log_test("Chat History", True)
                    print(f"   Found {len(data)} chat messages")
                    return True
                else:
                    self.log_test("Chat History", False, f"Expected at least 5 messages, got {len(data)}")
            else:
                self.log_test("Chat History", False, "Response is not a list")
        else:
            self.log_test("Chat History", False, f"Status {response.status_code}: {response.text}")
        
        return False

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Kundalytics API Testing...")
        print(f"Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            self.test_user_registration,
            self.test_user_login,
            self.test_user_profile,
            self.test_create_kundali,
            self.test_list_kundalis,
            self.test_get_kundali,
            self.test_ai_chat_general,
            self.test_ai_chat_with_kundali,
            self.test_exhaust_credits,
            self.test_chat_history
        ]
        
        for test in tests:
            try:
                test()
                # Small delay between tests
                time.sleep(1)
            except Exception as e:
                print(f"❌ {test.__name__} - EXCEPTION: {str(e)}")
                self.tests_run += 1
        
        # Print final results
        print("\n" + "=" * 60)
        print(f"📊 FINAL RESULTS: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 ALL TESTS PASSED!")
            return 0
        else:
            failed = self.tests_run - self.tests_passed
            print(f"⚠️  {failed} test(s) failed")
            return 1

def main():
    tester = KundalyticsAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())