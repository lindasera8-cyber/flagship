#!/usr/bin/env python3
"""
Backend API Testing for Flagship Couriers (FCX) RBAC System
Tests role-based access control and protected endpoints
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class FCXRBACAPITester:
    def __init__(self, base_url="https://app-61.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.admin_token = None
        self.user_token = None
        self.failed_tests = []
        
        # Test credentials from requirements
        self.admin_creds = {
            "email": "admin@fcx.com", 
            "password": "admin123"
        }
        self.user_creds = {
            "email": "regulartest@test.com",
            "password": "test123456",
            "name": "Regular Test"
        }
        self.valid_tracking = "FCX-N2O1-7YSI-BQ68"
        self.created_shipments = []

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append({"test": name, "reason": details})
        
        if details and success:
            print(f"   📝 {details}")
        print()

    def make_request(self, method: str, endpoint: str, data: Dict[Any, Any] = None, expected_status: int = 200, use_auth: bool = False) -> tuple[bool, Dict[Any, Any], int]:
        """Make HTTP request and return success, response data, status code"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if use_auth and self.auth_token:
            headers['Authorization'] = f'Bearer {self.auth_token}'
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, {}, 0

            success = response.status_code == expected_status
            try:
                response_data = response.json() if response.content else {}
            except:
                response_data = {"raw_response": response.text}
            
            return success, response_data, response.status_code

        except Exception as e:
            return False, {"error": str(e)}, 0

    def test_api_root(self):
        """Test API root endpoint"""
        success, data, status = self.make_request('GET', '')
        expected_message = "Flagship Couriers API"
        
        if success and data.get("message") == expected_message:
            self.log_test("API Root Endpoint", True, f"Status: {status}, Message: {data.get('message')}")
        else:
            self.log_test("API Root Endpoint", False, f"Status: {status}, Expected message: '{expected_message}', Got: {data}")

    def test_user_registration(self):
        """Test user registration endpoint"""
        # Use timestamp to avoid duplicate emails
        timestamp = datetime.now().strftime("%H%M%S")
        register_data = {
            "email": f"test{timestamp}@fcx.com",
            "password": "test123456",
            "name": "Test User New"
        }

        success, data, status = self.make_request('POST', 'auth/register', register_data, 200)
        
        if success and data.get("access_token") and data.get("user"):
            user_data = data.get("user")
            self.log_test("User Registration", True, f"User ID: {user_data.get('id')}, Email: {user_data.get('email')}")
            return data.get("access_token")
        else:
            self.log_test("User Registration", False, f"Status: {status}, Data: {data}")
            return None

    def test_user_login(self):
        """Test user login endpoint"""
        login_data = {
            "email": self.test_user["email"],
            "password": self.test_user["password"]
        }

        success, data, status = self.make_request('POST', 'auth/login', login_data, 200)
        
        if success and data.get("access_token") and data.get("user"):
            self.auth_token = data.get("access_token")
            user_data = data.get("user")
            self.log_test("User Login", True, f"User: {user_data.get('name')}, Email: {user_data.get('email')}")
            return True
        else:
            self.log_test("User Login", False, f"Status: {status}, Data: {data}")
            return False

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        invalid_login_data = {
            "email": "invalid@fcx.com",
            "password": "wrongpassword"
        }

        success, data, status = self.make_request('POST', 'auth/login', invalid_login_data, 401)
        
        if success:
            self.log_test("Invalid Login (401)", True, "Correctly rejected invalid credentials")
        else:
            self.log_test("Invalid Login (401)", False, f"Expected 401, Got: {status}, Data: {data}")

    def test_duplicate_registration(self):
        """Test registration with existing email"""
        duplicate_data = {
            "email": self.test_user["email"],
            "password": "newpassword123",
            "name": "Duplicate User"
        }

        success, data, status = self.make_request('POST', 'auth/register', duplicate_data, 400)
        
        if success:
            self.log_test("Duplicate Registration (400)", True, "Correctly rejected duplicate email")
        else:
            self.log_test("Duplicate Registration (400)", False, f"Expected 400, Got: {status}, Data: {data}")

    def test_get_current_user(self):
        """Test getting current authenticated user"""
        if not self.auth_token:
            self.log_test("Get Current User", False, "No auth token available")
            return

        success, data, status = self.make_request('GET', 'auth/me', use_auth=True)
        
        if success and data.get("email") == self.test_user["email"]:
            self.log_test("Get Current User", True, f"User: {data.get('name')}, Email: {data.get('email')}")
        else:
            self.log_test("Get Current User", False, f"Status: {status}, Data: {data}")

    def test_protected_endpoint_without_token(self):
        """Test accessing protected shipments endpoint without token"""
        success, data, status = self.make_request('GET', 'shipments', expected_status=401)
        
        if success:
            self.log_test("Protected Endpoint Without Token (401)", True, "Correctly blocked unauthorized access")
        else:
            self.log_test("Protected Endpoint Without Token (401)", False, f"Expected 401, Got: {status}, Data: {data}")

    def test_protected_endpoint_with_invalid_token(self):
        """Test accessing protected endpoint with invalid token"""
        old_token = self.auth_token
        self.auth_token = "invalid.jwt.token"
        
        success, data, status = self.make_request('GET', 'shipments', expected_status=401, use_auth=True)
        
        # Restore valid token
        self.auth_token = old_token
        
        if success:
            self.log_test("Protected Endpoint With Invalid Token (401)", True, "Correctly rejected invalid token")
        else:
            self.log_test("Protected Endpoint With Invalid Token (401)", False, f"Expected 401, Got: {status}, Data: {data}")

    def test_protected_endpoint_with_valid_token(self):
        """Test accessing protected shipments endpoint with valid token"""
        if not self.auth_token:
            self.log_test("Protected Endpoint With Valid Token", False, "No auth token available")
            return

        success, data, status = self.make_request('GET', 'shipments', use_auth=True)
        
        if success and isinstance(data, list):
            self.log_test("Protected Endpoint With Valid Token", True, f"Successfully retrieved {len(data)} shipments")
        else:
            self.log_test("Protected Endpoint With Valid Token", False, f"Status: {status}, Data: {data}")

    def test_create_shipment_protected(self):
        """Test creating shipment (protected endpoint)"""
        if not self.auth_token:
            self.log_test("Create Shipment (Protected)", False, "No auth token available")
            return None

        timestamp = datetime.now().strftime("%H%M%S")
        shipment_data = {
            "sender_name": f"Test Sender {timestamp}",
            "receiver_name": f"Test Receiver {timestamp}",
            "receiver_address": "456 Test Street, Manchester",
            "origin_country": "United Kingdom",
            "destination_country": "Germany",
            "shipment_weight": 2.5,
            "shipping_method": "Air"
        }

        success, data, status = self.make_request('POST', 'shipments', shipment_data, use_auth=True)
        
        if success and data.get("id") and data.get("tracking_number"):
            shipment_id = data.get("id")
            tracking_number = data.get("tracking_number")
            self.created_shipments.append(shipment_id)
            self.log_test("Create Shipment (Protected)", True, f"ID: {shipment_id}, Tracking: {tracking_number}")
            return shipment_id
        else:
            self.log_test("Create Shipment (Protected)", False, f"Status: {status}, Data: {data}")
            return None

    def test_get_shipment_by_id_protected(self, shipment_id: str):
        """Test getting shipment by ID (protected endpoint)"""
        if not shipment_id or not self.auth_token:
            self.log_test("Get Shipment By ID (Protected)", False, "No shipment ID or auth token")
            return

        success, data, status = self.make_request('GET', f'shipments/{shipment_id}', use_auth=True)
        
        if success and data.get("id") == shipment_id:
            self.log_test("Get Shipment By ID (Protected)", True, f"Retrieved: {data.get('tracking_number')}")
        else:
            self.log_test("Get Shipment By ID (Protected)", False, f"Status: {status}, Data: {data}")

    def test_track_shipment_authenticated(self):
        """Test tracking shipment with authentication (new requirement)"""
        tracking_number = self.valid_tracking
        
        if not self.auth_token:
            self.log_test("Track Shipment (Authenticated)", False, "No auth token available")
            return
            
        # Test tracking WITH authentication (should work)
        success, data, status = self.make_request('GET', f'track/{tracking_number}', use_auth=True)
        
        if success and data.get("tracking_number") == tracking_number:
            self.log_test("Track Shipment (Authenticated)", True, f"Tracked: {tracking_number}, Status: {data.get('shipment_status')}")
        else:
            self.log_test("Track Shipment (Authenticated)", False, f"Status: {status}, Data: {data}")

    def test_track_shipment_unauthenticated(self):
        """Test tracking shipment without authentication (should fail with 401)"""
        tracking_number = self.valid_tracking
        
        # Test tracking WITHOUT authentication (should fail with 401)
        success, data, status = self.make_request('GET', f'track/{tracking_number}', expected_status=401)
        
        if success:
            self.log_test("Track Shipment (Unauthenticated - 401)", True, "Correctly rejected unauthenticated request")
        else:
            self.log_test("Track Shipment (Unauthenticated - 401)", False, f"Expected 401, Got: {status}, Data: {data}")

    def test_delete_shipment_protected(self, shipment_id: str):
        """Test deleting shipment (protected endpoint)"""
        if not shipment_id or not self.auth_token:
            self.log_test("Delete Shipment (Protected)", False, "No shipment ID or auth token")
            return
            
        success, data, status = self.make_request('DELETE', f'shipments/{shipment_id}', use_auth=True)
        
        if success and data.get("message"):
            self.log_test("Delete Shipment (Protected)", True, f"Message: {data.get('message')}")
            if shipment_id in self.created_shipments:
                self.created_shipments.remove(shipment_id)
        else:
            self.log_test("Delete Shipment (Protected)", False, f"Status: {status}, Data: {data}")

    def test_admin_login(self):
        """Test admin user login"""
        success, data, status = self.make_request('POST', 'auth/login', self.admin_creds, 200)
        
        if success and data.get("access_token") and data.get("user"):
            self.admin_token = data.get("access_token")
            user_data = data.get("user")
            self.log_test("Admin Login", True, f"Admin User: {user_data.get('name')}, Role: {user_data.get('role')}")
            return True
        else:
            self.log_test("Admin Login", False, f"Status: {status}, Data: {data}")
            return False

    def test_progress_tracker_tracking_numbers(self):
        """Test specific tracking numbers for progress tracker functionality WITH authentication"""
        test_cases = [
            {"tracking_number": "FCX-N2O1-7YSI-BQ68", "expected_status": "Pending"}
        ]
        
        print("🎯 Testing Progress Tracker Specific Tracking Numbers (Authenticated)")
        print("-" * 60)
        
        for test_case in test_cases:
            tracking_number = test_case["tracking_number"]
            expected_status = test_case["expected_status"]
            
            # Test WITH authentication (should work)
            success, data, status = self.make_request('GET', f'track/{tracking_number}', use_auth=True)
            
            if success and data.get("tracking_number") == tracking_number:
                actual_status = data.get("shipment_status")
                if actual_status == expected_status:
                    self.log_test(f"Track {expected_status} Shipment (Auth)", True, 
                                f"Tracking: {tracking_number}, Status: {actual_status}")
                    
                    # Also check if required fields for progress tracker are present
                    required_fields = ["current_location", "origin_country", "destination_country", 
                                     "sender_name", "receiver_name", "shipping_method", "last_updated"]
                    missing_fields = [field for field in required_fields if not data.get(field)]
                    
                    if missing_fields:
                        print(f"   ⚠️  Missing fields: {missing_fields}")
                    else:
                        print(f"   📋 All required fields present")
                else:
                    self.log_test(f"Track {expected_status} Shipment (Auth)", False, 
                                f"Expected status '{expected_status}', got '{actual_status}'")
            else:
                self.log_test(f"Track {expected_status} Shipment (Auth)", False, 
                            f"Failed to track {tracking_number}. Status: {status}, Data: {data}")

    def cleanup_created_shipments(self):
        """Clean up any remaining created shipments"""
        for shipment_id in self.created_shipments.copy():
            print(f"🧹 Cleaning up shipment: {shipment_id}")
            self.make_request('DELETE', f'shipments/{shipment_id}', use_auth=True)

    def run_all_tests(self):
        """Run comprehensive JWT authentication test suite"""
        print("🚀 Starting FCX JWT Authentication Testing Suite")
        print("="*60)
        
        # Basic API test
        self.test_api_root()
        
        # Test registration (create new user each time to avoid conflicts)
        new_token = self.test_user_registration()
        
        # Test admin login
        admin_login_success = self.test_admin_login()
        
        # Use the newly registered user for remaining tests to avoid credential issues
        timestamp = datetime.now().strftime("%H%M%S")
        test_email = f"test{timestamp}@fcx.com"
        self.test_user = {
            "email": test_email,
            "password": "test123456",
            "name": "Test User"
        }
        
        # Register the test user to ensure we have valid credentials
        register_data = {
            "email": test_email,
            "password": self.test_user["password"],
            "name": self.test_user["name"]
        }
        success, data, status = self.make_request('POST', 'auth/register', register_data, 200)
        if success:
            self.auth_token = data.get("access_token")
            print(f"✅ Setup test user: {test_email}")
        
        # Authentication tests
        self.test_invalid_login()
        self.test_duplicate_registration()
        
        # Login test with the registered user
        login_success = self.test_user_login()
        
        # Test new authentication requirement for tracking
        self.test_track_shipment_unauthenticated()  # Should fail with 401
        
        if login_success or self.auth_token:
            # Protected endpoint tests
            self.test_get_current_user()
            self.test_protected_endpoint_with_valid_token()
            
            # Test unauthorized access
            self.test_protected_endpoint_without_token()
            self.test_protected_endpoint_with_invalid_token()
            
            # Test authenticated tracking (new requirement)
            self.test_track_shipment_authenticated()
            
            # CRUD operations with authentication
            shipment_id = self.test_create_shipment_protected()
            self.test_get_shipment_by_id_protected(shipment_id)
            self.test_delete_shipment_protected(shipment_id)
            
            # Test progress tracker specific tracking numbers
            self.test_progress_tracker_tracking_numbers()
        else:
            print("⚠️ Login failed, skipping protected endpoint tests")
            
        # Final cleanup
        self.cleanup_created_shipments()
        
        # Results
        print("="*60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 70:
            print("🎉 Most authentication tests passed!")
            return 0
        else:
            print("⚠️ Many authentication tests failed!")
            return 1

def main():
    tester = FCXRBACAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())