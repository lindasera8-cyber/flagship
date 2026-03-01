#!/usr/bin/env python3
"""
Backend API Testing for Flagship Couriers (FCX) Shipment Tracking System
Tests all CRUD operations, validation, and error handling
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any

class FCXAPITester:
    def __init__(self, base_url="https://shipment-hub-218.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_shipments = []  # Track created shipments for cleanup

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        if details and success:
            print(f"   📝 {details}")
        print()

    def make_request(self, method: str, endpoint: str, data: Dict[Any, Any] = None, expected_status: int = 200) -> tuple[bool, Dict[Any, Any], int]:
        """Make HTTP request and return success, response data, status code"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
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

    def test_get_statuses(self):
        """Test get valid statuses endpoint"""
        success, data, status = self.make_request('GET', 'statuses')
        expected_statuses = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Exception"]
        
        if success and data.get("statuses") == expected_statuses:
            self.log_test("Get Valid Statuses", True, f"Statuses: {data.get('statuses')}")
        else:
            self.log_test("Get Valid Statuses", False, f"Status: {status}, Expected: {expected_statuses}, Got: {data}")

    def test_get_shipping_methods(self):
        """Test get valid shipping methods endpoint"""
        success, data, status = self.make_request('GET', 'shipping-methods')
        expected_methods = ["Air", "Sea", "Road"]
        
        if success and data.get("methods") == expected_methods:
            self.log_test("Get Valid Shipping Methods", True, f"Methods: {data.get('methods')}")
        else:
            self.log_test("Get Valid Shipping Methods", False, f"Status: {status}, Expected: {expected_methods}, Got: {data}")

    def test_invalid_shipping_method_creation(self):
        """Test creating shipment with invalid shipping method"""
        invalid_data = {
            "sender_name": "Test Sender",
            "receiver_name": "Test Receiver", 
            "receiver_address": "456 Delivery Avenue",
            "origin_country": "United Kingdom",
            "destination_country": "Germany",
            "shipment_weight": 1.0,
            "shipment_status": "Pending",
            "shipping_method": "InvalidMethod"  # Invalid shipping method
        }

        success, data, status = self.make_request('POST', 'shipments', invalid_data, 400)
        
        if success:
            self.log_test("Invalid Shipping Method Creation (400)", True, "Correctly rejected invalid shipping method")
        else:
            self.log_test("Invalid Shipping Method Creation (400)", False, f"Expected 400, Got: {status}")

    def test_tracking_number_uniqueness(self):
        """Test that tracking numbers are unique"""
        timestamp = datetime.now().strftime("%H%M%S")
        custom_tracking = f"TEST-{timestamp}-UNIQUE"
        
        shipment_data = {
            "tracking_number": custom_tracking,
            "sender_name": "Test Sender 1",
            "receiver_name": "Test Receiver 1",
            "receiver_address": "123 Test Street",
            "origin_country": "United Kingdom",
            "destination_country": "France",
            "shipment_weight": 1.0,
            "shipping_method": "Air"
        }

        # Create first shipment with custom tracking number
        success1, data1, status1 = self.make_request('POST', 'shipments', shipment_data, 200)
        
        if success1:
            shipment_id1 = data1.get("id")
            if shipment_id1:
                self.created_shipments.append(shipment_id1)
            
            # Try to create second shipment with same tracking number
            shipment_data["sender_name"] = "Test Sender 2"
            success2, data2, status2 = self.make_request('POST', 'shipments', shipment_data, 400)
            
            if success2:
                self.log_test("Tracking Number Uniqueness", True, "Correctly rejected duplicate tracking number")
            else:
                self.log_test("Tracking Number Uniqueness", False, f"Expected 400 for duplicate tracking, Got: {status2}")
        else:
            self.log_test("Tracking Number Uniqueness", False, f"Failed to create initial shipment: {status1}")

    def test_shipment_history_as_text(self):
        """Test that shipment history is stored as long text"""
        shipment_id = self.test_create_shipment()
        if not shipment_id:
            self.log_test("Shipment History Text Format", False, "Failed to create test shipment")
            return
            
        # Get the shipment and check history format
        success, data, status = self.make_request('GET', f'shipments/{shipment_id}')
        
        if success:
            history = data.get("shipment_history", "")
            if isinstance(history, str) and len(history) > 0:
                # Check if it contains timestamp and location format
                if "[" in history and "]" in history and "Shipment created" in history:
                    self.log_test("Shipment History Text Format", True, f"History stored as text: {len(history)} chars")
                else:
                    self.log_test("Shipment History Text Format", False, f"History format invalid: {history[:100]}...")
            else:
                self.log_test("Shipment History Text Format", False, f"History not string or empty: {type(history)}")
        else:
            self.log_test("Shipment History Text Format", False, f"Failed to retrieve shipment: {status}")

    def test_create_shipment(self) -> str:
        """Test creating a new shipment and return shipment ID"""
        timestamp = datetime.now().strftime("%H%M%S")
        shipment_data = {
            "sender_name": f"Test Sender {timestamp}",
            "receiver_name": f"Test Receiver {timestamp}",
            "receiver_address": "456 Delivery Avenue, Manchester",
            "origin_country": "United Kingdom",
            "destination_country": "Germany", 
            "current_location": "London Distribution Center",
            "shipment_status": "Pending",
            "shipment_weight": 2.5,
            "shipping_method": "Air",
            "estimated_delivery_date": "2025-12-25",
            "shipment_history": ""
        }

        success, data, status = self.make_request('POST', 'shipments', shipment_data, 200)
        
        if success and data.get("id") and data.get("tracking_number"):
            shipment_id = data.get("id")
            tracking_number = data.get("tracking_number")
            self.created_shipments.append(shipment_id)
            
            # Verify tracking number format (FCX-XXXX-XXXX-XXXX) - 17 chars total
            if tracking_number.startswith("FCX-") and len(tracking_number.split('-')) == 4:
                self.log_test("Create Shipment", True, f"ID: {shipment_id}, Tracking: {tracking_number}")
                return shipment_id
            else:
                self.log_test("Create Shipment", False, f"Invalid tracking number format: {tracking_number} (length: {len(tracking_number)})")
                return None
        else:
            self.log_test("Create Shipment", False, f"Status: {status}, Data: {data}")
            return None

    def test_get_all_shipments(self):
        """Test getting all shipments"""
        success, data, status = self.make_request('GET', 'shipments')
        
        if success and isinstance(data, list):
            self.log_test("Get All Shipments", True, f"Found {len(data)} shipments")
        else:
            self.log_test("Get All Shipments", False, f"Status: {status}, Expected list, Got: {type(data)}")

    def test_get_shipment_by_id(self, shipment_id: str):
        """Test getting a specific shipment by ID"""
        if not shipment_id:
            self.log_test("Get Shipment by ID", False, "No shipment ID provided")
            return
            
        success, data, status = self.make_request('GET', f'shipments/{shipment_id}')
        
        if success and data.get("id") == shipment_id:
            self.log_test("Get Shipment by ID", True, f"Retrieved shipment: {data.get('tracking_number')}")
        else:
            self.log_test("Get Shipment by ID", False, f"Status: {status}, Expected ID: {shipment_id}, Got: {data}")

    def test_track_shipment(self, shipment_id: str):
        """Test tracking a shipment by tracking number"""
        if not shipment_id:
            self.log_test("Track Shipment", False, "No shipment ID provided")
            return
            
        # First get the shipment to get tracking number
        success, shipment_data, status = self.make_request('GET', f'shipments/{shipment_id}')
        if not success:
            self.log_test("Track Shipment", False, f"Failed to get shipment data: {status}")
            return
            
        tracking_number = shipment_data.get("tracking_number")
        if not tracking_number:
            self.log_test("Track Shipment", False, "No tracking number found")
            return
            
        # Now test tracking
        success, data, status = self.make_request('GET', f'track/{tracking_number}')
        
        if success and data.get("tracking_number") == tracking_number:
            self.log_test("Track Shipment", True, f"Tracked: {tracking_number}, Status: {data.get('shipment_status')}")
        else:
            self.log_test("Track Shipment", False, f"Status: {status}, Tracking: {tracking_number}, Got: {data}")

    def test_update_shipment(self, shipment_id: str):
        """Test updating a shipment"""
        if not shipment_id:
            self.log_test("Update Shipment", False, "No shipment ID provided")
            return
            
        update_data = {
            "shipment_status": "In Transit",
            "current_location": "Manchester Sorting Facility",
            "estimated_delivery_date": "2025-12-24"
        }

        success, data, status = self.make_request('PUT', f'shipments/{shipment_id}', update_data)
        
        if success and data.get("shipment_status") == "In Transit":
            self.log_test("Update Shipment", True, f"Updated to status: {data.get('shipment_status')}")
        else:
            self.log_test("Update Shipment", False, f"Status: {status}, Expected 'In Transit', Got: {data}")

    def test_add_history_item(self, shipment_id: str):
        """Test adding a history item to shipment"""
        if not shipment_id:
            self.log_test("Add History Item", False, "No shipment ID provided")
            return
            
        history_data = {
            "status": "Out for Delivery",
            "location": "Manchester Local Depot",
            "description": "Package out for delivery to recipient"
        }

        success, data, status = self.make_request('POST', f'shipments/{shipment_id}/history', history_data)
        
        if success and data.get("shipment_status") == "Out for Delivery":
            history = data.get("shipment_history", "")
            if "Out for Delivery" in history and "Manchester Local Depot" in history:
                self.log_test("Add History Item", True, f"History added successfully")
            else:
                self.log_test("Add History Item", False, "History entry not properly added")
        else:
            self.log_test("Add History Item", False, f"Status: {status}, Data: {data}")

    def test_invalid_tracking_number(self):
        """Test tracking with invalid tracking number"""
        invalid_tracking = "INVALID-TRACKING-123"
        success, data, status = self.make_request('GET', f'track/{invalid_tracking}', expected_status=404)
        
        if success:
            self.log_test("Invalid Tracking Number (404)", True, f"Correctly returned 404 for invalid tracking")
        else:
            self.log_test("Invalid Tracking Number (404)", False, f"Expected 404, Got: {status}")

    def test_invalid_status_creation(self):
        """Test creating shipment with invalid status"""
        invalid_data = {
            "sender_name": "Test Sender",
            "receiver_name": "Test Receiver",
            "receiver_address": "456 Delivery Avenue",
            "origin_country": "United Kingdom",
            "destination_country": "Germany",
            "shipment_weight": 1.0,
            "shipment_status": "InvalidStatus",  # Invalid status
            "shipping_method": "Air"
        }

        success, data, status = self.make_request('POST', 'shipments', invalid_data, 400)
        
        if success:
            self.log_test("Invalid Status Creation (400)", True, "Correctly rejected invalid status")
        else:
            self.log_test("Invalid Status Creation (400)", False, f"Expected 400, Got: {status}")

    def test_nonexistent_shipment(self):
        """Test getting nonexistent shipment"""
        fake_id = "nonexistent-shipment-id"
        success, data, status = self.make_request('GET', f'shipments/{fake_id}', expected_status=404)
        
        if success:
            self.log_test("Nonexistent Shipment (404)", True, "Correctly returned 404 for nonexistent shipment")
        else:
            self.log_test("Nonexistent Shipment (404)", False, f"Expected 404, Got: {status}")

    def test_delete_shipment(self, shipment_id: str):
        """Test deleting a shipment"""
        if not shipment_id:
            self.log_test("Delete Shipment", False, "No shipment ID provided")
            return
            
        success, data, status = self.make_request('DELETE', f'shipments/{shipment_id}')
        
        if success and data.get("message"):
            self.log_test("Delete Shipment", True, f"Message: {data.get('message')}")
            # Remove from cleanup list
            if shipment_id in self.created_shipments:
                self.created_shipments.remove(shipment_id)
        else:
            self.log_test("Delete Shipment", False, f"Status: {status}, Data: {data}")

    def cleanup_created_shipments(self):
        """Clean up any remaining created shipments"""
        for shipment_id in self.created_shipments.copy():
            print(f"🧹 Cleaning up shipment: {shipment_id}")
            self.make_request('DELETE', f'shipments/{shipment_id}')

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting FCX API Testing Suite")
        print("="*50)
        
        # Basic API tests
        self.test_api_root()
        self.test_get_statuses()
        self.test_get_shipping_methods()
        
        # CRUD operation tests
        shipment_id = self.test_create_shipment()
        self.test_get_all_shipments()
        self.test_get_shipment_by_id(shipment_id)
        self.test_track_shipment(shipment_id)
        self.test_update_shipment(shipment_id)
        self.test_add_history_item(shipment_id)
        
        # New schema tests
        self.test_tracking_number_uniqueness()
        self.test_shipment_history_as_text()
        
        # Error handling tests
        self.test_invalid_tracking_number()
        self.test_invalid_status_creation()
        self.test_invalid_shipping_method_creation()
        self.test_nonexistent_shipment()
        
        # Cleanup test
        self.test_delete_shipment(shipment_id)
        
        # Final cleanup
        self.cleanup_created_shipments()
        
        # Results
        print("="*50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed!")
            return 1

def main():
    tester = FCXAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())