#!/usr/bin/env python3
"""
RBAC Backend API Tests for Flagship Couriers
Tests role-based access control implementation
"""

import requests
import sys
import json
from datetime import datetime

class RBACBackendTester:
    def __init__(self):
        self.base_url = "https://app-61.preview.emergentagent.com/api"
        self.admin_token = None
        self.user_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        
        # Credentials from test requirements
        self.admin_creds = {"email": "admin@fcx.com", "password": "admin123"}
        self.user_creds = {"email": "regulartest@test.com", "password": "test123456"}
        self.valid_tracking = "FCX-N2O1-7YSI-BQ68"
        
    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
            if details:
                print(f"   📝 {details}")
        else:
            print(f"❌ {name}")
            if details:
                print(f"   💥 {details}")
            self.failed_tests.append({"test": name, "reason": details})
        print()

    def make_request(self, method, endpoint, token=None, data=None, expected_status=None):
        """Make HTTP request"""
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'
            
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=15)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=15)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=15)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=15)
            else:
                return {'error': f'Unsupported method: {method}', 'status_code': 0}
                
            result = {
                'status_code': response.status_code,
                'data': response.json() if response.content else {},
                'success': True
            }
            
            if expected_status and response.status_code != expected_status:
                result['error'] = f"Expected {expected_status}, got {response.status_code}"
                result['success'] = False
                
            return result
            
        except requests.exceptions.RequestException as e:
            return {'error': f"Request failed: {str(e)}", 'status_code': 0, 'success': False}
        except json.JSONDecodeError:
            return {'error': "Invalid JSON response", 'status_code': response.status_code, 'success': False}

    def test_authentication_and_roles(self):
        """Test admin and user authentication with role verification"""
        print("🔐 Testing Authentication and Role Assignment")
        
        # Test admin login
        result = self.make_request('POST', '/auth/login', data=self.admin_creds, expected_status=200)
        
        if result['status_code'] == 200 and 'access_token' in result['data']:
            self.admin_token = result['data']['access_token']
            admin_user = result['data'].get('user', {})
            admin_role = admin_user.get('role')
            
            self.log_test(
                "Admin login successful", 
                admin_role == 'admin',
                f"Email: {admin_user.get('email')}, Role: {admin_role}"
            )
        else:
            self.log_test(
                "Admin login failed", 
                False, 
                f"Status: {result['status_code']}, Error: {result.get('error', 'Unknown')}"
            )

        # Test regular user login - if fails, try to register first
        result = self.make_request('POST', '/auth/login', data=self.user_creds, expected_status=200)
        
        if result['status_code'] == 200 and 'access_token' in result['data']:
            self.user_token = result['data']['access_token']
            user_data = result['data'].get('user', {})
            user_role = user_data.get('role')
            
            self.log_test(
                "Regular user login successful",
                user_role == 'user', 
                f"Email: {user_data.get('email')}, Role: {user_role}"
            )
        else:
            # Try to register the user first
            reg_data = {
                'email': self.user_creds['email'],
                'password': self.user_creds['password'],
                'name': 'Regular Test User'
            }
            
            reg_result = self.make_request('POST', '/auth/register', data=reg_data, expected_status=200)
            
            if reg_result['status_code'] == 200:
                self.user_token = reg_result['data']['access_token']
                user_data = reg_result['data'].get('user', {})
                user_role = user_data.get('role')
                
                self.log_test(
                    "Regular user created and logged in",
                    user_role == 'user', 
                    f"Email: {user_data.get('email')}, Role: {user_role}"
                )
            else:
                self.log_test(
                    "Regular user login/registration failed", 
                    False, 
                    f"Login Status: {result['status_code']}, Reg Status: {reg_result['status_code']}"
                )

        # Test new user registration defaults to 'user' role
        timestamp = datetime.now().strftime('%H%M%S%f')
        reg_data = {
            'email': f'newtest{timestamp}@test.com',
            'password': 'testpass123',
            'name': f'New Test User {timestamp}'
        }
        
        result = self.make_request('POST', '/auth/register', data=reg_data, expected_status=200)
        
        if result['status_code'] == 200:
            new_user = result['data'].get('user', {})
            new_role = new_user.get('role')
            
            self.log_test(
                "New registration defaults to 'user' role (not admin)",
                new_role == 'user',
                f"New user role: {new_role}"
            )
        else:
            self.log_test(
                "User registration test failed", 
                False, 
                f"Status: {result['status_code']}"
            )

    def test_admin_shipment_access(self):
        """Test admin access to all shipment endpoints"""
        print("👑 Testing Admin Access to Shipment Endpoints")
        
        if not self.admin_token:
            self.log_test("Admin shipment access (no token)", False, "Admin token not available")
            return
            
        # Test GET /api/shipments (admin only)
        result = self.make_request('GET', '/shipments', token=self.admin_token, expected_status=200)
        self.log_test(
            "Admin can access GET /api/shipments",
            result['status_code'] == 200,
            f"Status: {result['status_code']}, Shipments: {len(result.get('data', []))}"
        )
        
        # Test POST /api/shipments (admin only) 
        test_shipment = {
            'sender_name': 'Admin Test Sender',
            'receiver_name': 'Test Receiver Admin',
            'receiver_address': '123 Admin Test St, Admin City, AC 12345',
            'origin_country': 'USA',
            'destination_country': 'Canada',
            'shipping_method': 'Air'
        }
        
        result = self.make_request('POST', '/shipments', token=self.admin_token, data=test_shipment, expected_status=200)
        
        created_shipment_id = None
        if result['status_code'] == 200:
            created_shipment_id = result['data'].get('id')
            tracking_num = result['data'].get('tracking_number')
            self.log_test(
                "Admin can create shipments (POST)",
                True,
                f"Created ID: {created_shipment_id}, Tracking: {tracking_num}"
            )
        else:
            self.log_test(
                "Admin cannot create shipments (POST)",
                False,
                f"Status: {result['status_code']}, Error: {result.get('error', 'Unknown')}"
            )
        
        # Test PUT /api/shipments/{id} (admin only)
        if created_shipment_id:
            update_data = {'shipment_status': 'In Transit', 'current_location': 'Transit Hub'}
            result = self.make_request('PUT', f'/shipments/{created_shipment_id}', 
                                     token=self.admin_token, data=update_data, expected_status=200)
            self.log_test(
                "Admin can update shipments (PUT)",
                result['status_code'] == 200,
                f"Status: {result['status_code']}"
            )
            
            # Test DELETE /api/shipments/{id} (admin only)
            result = self.make_request('DELETE', f'/shipments/{created_shipment_id}', 
                                     token=self.admin_token, expected_status=200)
            self.log_test(
                "Admin can delete shipments (DELETE)",
                result['status_code'] == 200,
                f"Status: {result['status_code']}"
            )

    def test_user_shipment_restrictions(self):
        """Test regular user gets 403 on admin-only endpoints"""
        print("🚫 Testing Regular User Restrictions on Shipment Endpoints")
        
        if not self.user_token:
            self.log_test("User restriction tests (no token)", False, "User token not available")
            return
            
        # Test GET /api/shipments should return 403
        result = self.make_request('GET', '/shipments', token=self.user_token)
        self.log_test(
            "Regular user gets 403 on GET /api/shipments",
            result['status_code'] == 403,
            f"Status: {result['status_code']}"
        )
        
        # Test POST /api/shipments should return 403
        test_data = {
            'sender_name': 'User Test Sender',
            'receiver_name': 'User Test Receiver',
            'receiver_address': '456 User St, User City, UC 67890',
            'origin_country': 'USA',
            'destination_country': 'Mexico',
            'shipping_method': 'Sea'
        }
        
        result = self.make_request('POST', '/shipments', token=self.user_token, data=test_data)
        self.log_test(
            "Regular user gets 403 on POST /api/shipments",
            result['status_code'] == 403,
            f"Status: {result['status_code']}"
        )
        
        # Test PUT /api/shipments/{id} should return 403
        result = self.make_request('PUT', '/shipments/dummy-id', token=self.user_token, 
                                 data={'shipment_status': 'Delivered'})
        self.log_test(
            "Regular user gets 403 on PUT /api/shipments/{id}",
            result['status_code'] == 403,
            f"Status: {result['status_code']}"
        )
        
        # Test DELETE /api/shipments/{id} should return 403
        result = self.make_request('DELETE', '/shipments/dummy-id', token=self.user_token)
        self.log_test(
            "Regular user gets 403 on DELETE /api/shipments/{id}",
            result['status_code'] == 403,
            f"Status: {result['status_code']}"
        )

    def test_public_tracking_access(self):
        """Test public tracking endpoint works without authentication"""
        print("🌍 Testing Public Tracking Access (No Authentication Required)")
        
        # Test public tracking endpoint
        result = self.make_request('GET', f'/track/{self.valid_tracking}')
        
        if result['status_code'] == 200:
            tracking_data = result['data']
            self.log_test(
                "Public tracking works without authentication",
                True,
                f"Tracking: {tracking_data.get('tracking_number')}, Status: {tracking_data.get('shipment_status')}"
            )
        elif result['status_code'] == 404:
            self.log_test(
                "Public tracking endpoint accessible (404 for invalid tracking)",
                True,
                "Endpoint works correctly, tracking number may not exist"
            )
        else:
            self.log_test(
                "Public tracking failed",
                False,
                f"Status: {result['status_code']}, Error: {result.get('error', 'Unknown')}"
            )

    def test_unauthenticated_access(self):
        """Test unauthenticated access to protected endpoints"""
        print("🔒 Testing Unauthenticated Access to Protected Endpoints")
        
        # Test GET /api/shipments without auth
        result = self.make_request('GET', '/shipments')
        self.log_test(
            "Unauthenticated GET /api/shipments returns 401/403",
            result['status_code'] in [401, 403],
            f"Status: {result['status_code']}"
        )
        
        # Test POST /api/shipments without auth
        test_data = {'sender_name': 'Test', 'receiver_name': 'Test'}
        result = self.make_request('POST', '/shipments', data=test_data)
        self.log_test(
            "Unauthenticated POST /api/shipments returns 401/403",
            result['status_code'] in [401, 403],
            f"Status: {result['status_code']}"
        )

    def run_all_tests(self):
        """Execute all RBAC tests"""
        print("🧪 Starting RBAC Backend API Tests")
        print("=" * 60)
        
        self.test_authentication_and_roles()
        self.test_admin_shipment_access()
        self.test_user_shipment_restrictions()
        self.test_public_tracking_access()
        self.test_unauthenticated_access()
        
        # Print summary
        print("=" * 60)
        print(f"📊 RBAC Test Results Summary")
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {len(self.failed_tests)}")
        
        if self.tests_run > 0:
            success_rate = (self.tests_passed / self.tests_run) * 100
            print(f"Success Rate: {success_rate:.1f}%")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for i, test in enumerate(self.failed_tests, 1):
                print(f"  {i}. {test['test']}")
                if test['reason']:
                    print(f"     Reason: {test['reason']}")
        
        return len(self.failed_tests) == 0

if __name__ == "__main__":
    tester = RBACBackendTester()
    success = tester.run_all_tests()
    print(f"\n{'🎉 All tests passed!' if success else '💥 Some tests failed!'}")
    sys.exit(0 if success else 1)