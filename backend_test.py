"""
Comprehensive backend API tests for Auto AI Automation Assistant
Tests all endpoints: auth, profile, events, bills, budget, reminders, email drafts, form autofill, agent chat, dashboard
"""
import requests
import sys
import time
from datetime import datetime, timedelta

BASE_URL = "https://ai-scheduler-pro-8.preview.emergentagent.com/api"

class AutoAPITester:
    def __init__(self):
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        self.failed_tests = []
        
    def log(self, msg, level="INFO"):
        print(f"[{level}] {msg}")
    
    def test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{BASE_URL}{endpoint}"
        h = {"Content-Type": "application/json"}
        if self.token:
            h["Authorization"] = f"Bearer {self.token}"
        if headers:
            h.update(headers)
        
        self.tests_run += 1
        self.log(f"Testing {name}...")
        
        try:
            if method == "GET":
                resp = requests.get(url, headers=h, timeout=30)
            elif method == "POST":
                resp = requests.post(url, json=data, headers=h, timeout=30)
            elif method == "PUT":
                resp = requests.put(url, json=data, headers=h, timeout=30)
            elif method == "DELETE":
                resp = requests.delete(url, headers=h, timeout=30)
            
            success = resp.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASSED - {name} (Status: {resp.status_code})", "PASS")
                try:
                    return True, resp.json()
                except Exception:
                    return True, {}
            else:
                self.tests_failed += 1
                self.failed_tests.append(f"{name} - Expected {expected_status}, got {resp.status_code}")
                self.log(f"❌ FAILED - {name} - Expected {expected_status}, got {resp.status_code}", "FAIL")
                try:
                    self.log(f"   Response: {resp.text[:200]}", "FAIL")
                except Exception:
                    pass
                return False, {}
        except Exception as e:
            self.tests_failed += 1
            self.failed_tests.append(f"{name} - Exception: {str(e)}")
            self.log(f"❌ FAILED - {name} - Exception: {str(e)}", "FAIL")
            return False, {}
    
    def test_auth(self):
        """Test authentication endpoints"""
        self.log("\n========== TESTING AUTH ==========", "INFO")
        
        # Test demo login
        success, data = self.test(
            "Demo Login",
            "POST",
            "/auth/login",
            200,
            {"email": "demo@auto.app", "password": "demo1234"}
        )
        if success and "token" in data:
            self.token = data["token"]
            self.user_id = data.get("user", {}).get("id")
            self.log(f"   Token acquired: {self.token[:20]}...", "INFO")
            self.log(f"   User ID: {self.user_id}", "INFO")
        else:
            self.log("   ⚠️  Demo login failed - cannot proceed with authenticated tests", "WARN")
            return False
        
        # Test /auth/me
        self.test("Get Current User", "GET", "/auth/me", 200)
        
        # Test signup with new user
        test_email = f"test_{int(time.time())}@auto.app"
        success, data = self.test(
            "Signup New User",
            "POST",
            "/auth/signup",
            200,
            {"email": test_email, "password": "test1234", "name": "Test User"}
        )
        
        # Test duplicate signup
        if success:
            self.test(
                "Signup Duplicate (should fail)",
                "POST",
                "/auth/signup",
                400,
                {"email": test_email, "password": "test1234"}
            )
        
        # Test automation mode toggle
        self.test(
            "Toggle Automation Mode",
            "POST",
            "/auth/automation-mode",
            200,
            {"enabled": True}
        )
        
        return True
    
    def test_profile(self):
        """Test profile endpoints"""
        self.log("\n========== TESTING PROFILE ==========", "INFO")
        
        # Get profile
        self.test("Get Profile", "GET", "/profile", 200)
        
        # Update profile
        self.test(
            "Update Profile",
            "PUT",
            "/profile",
            200,
            {
                "full_name": "Demo User Updated",
                "phone": "+1-555-9999",
                "city": "New York",
                "occupation": "Software Engineer"
            }
        )
    
    def test_events(self):
        """Test events and AI parse-event"""
        self.log("\n========== TESTING EVENTS ==========", "INFO")
        
        # List events
        self.test("List Events", "GET", "/events", 200)
        
        # Create event
        start = (datetime.now() + timedelta(days=1)).isoformat()
        end = (datetime.now() + timedelta(days=1, hours=1)).isoformat()
        success, event = self.test(
            "Create Event",
            "POST",
            "/events",
            201,
            {
                "title": "Test Meeting",
                "start": start,
                "end": end,
                "location": "Office",
                "attendees": ["test@example.com"],
                "note": "Test event"
            }
        )
        
        event_id = event.get("id") if success else None
        
        # Update event
        if event_id:
            self.test(
                "Update Event",
                "PUT",
                f"/events/{event_id}",
                200,
                {
                    "title": "Updated Test Meeting",
                    "start": start,
                    "end": end,
                    "location": "Remote"
                }
            )
        
        # AI parse event (can be slow)
        self.log("   Testing AI parse-event (may take 5-15s)...", "INFO")
        self.test(
            "AI Parse Event",
            "POST",
            "/ai/parse-event",
            200,
            {"text": "Meeting with John tomorrow at 2pm for 1 hour", "tz": "UTC"}
        )
        
        # Delete event
        if event_id:
            self.test("Delete Event", "DELETE", f"/events/{event_id}", 200)
    
    def test_bills(self):
        """Test bills CRUD"""
        self.log("\n========== TESTING BILLS ==========", "INFO")
        
        # List bills
        self.test("List Bills", "GET", "/bills", 200)
        
        # Create bill
        due_date = (datetime.now() + timedelta(days=7)).date().isoformat()
        success, bill = self.test(
            "Create Bill",
            "POST",
            "/bills",
            201,
            {
                "name": "Test Electric Bill",
                "amount": 150.50,
                "due_date": due_date,
                "category": "Utilities",
                "recurring": True,
                "frequency": "monthly",
                "paid": False
            }
        )
        
        bill_id = bill.get("id") if success else None
        
        # Update bill (mark as paid)
        if bill_id:
            self.test(
                "Update Bill (Mark Paid)",
                "PUT",
                f"/bills/{bill_id}",
                200,
                {"paid": True}
            )
        
        # Delete bill
        if bill_id:
            self.test("Delete Bill", "DELETE", f"/bills/{bill_id}", 200)
    
    def test_budget(self):
        """Test budget AI generation"""
        self.log("\n========== TESTING BUDGET ==========", "INFO")
        
        # Get budget
        self.test("Get Budget", "GET", "/budget", 200)
        
        # AI budget suggest (can be slow)
        self.log("   Testing AI budget-suggest (may take 5-15s)...", "INFO")
        self.test(
            "AI Budget Suggest",
            "POST",
            "/ai/budget-suggest",
            200,
            {
                "income": 5000,
                "currency": "USD",
                "fixed_bills": [
                    {"name": "Rent", "amount": 1500},
                    {"name": "Insurance", "amount": 200}
                ],
                "variable_expenses": [
                    {"name": "Groceries", "amount": 400},
                    {"name": "Entertainment", "amount": 200}
                ],
                "goal": "Save 20% for emergency fund"
            }
        )
    
    def test_reminders(self):
        """Test reminders CRUD and AI suggest"""
        self.log("\n========== TESTING REMINDERS ==========", "INFO")
        
        # List reminders
        self.test("List Reminders", "GET", "/reminders", 200)
        
        # Create reminder
        due_at = (datetime.now() + timedelta(days=2)).isoformat()
        success, reminder = self.test(
            "Create Reminder",
            "POST",
            "/reminders",
            200,
            {
                "title": "Test Reminder",
                "due_at": due_at,
                "priority": "high",
                "source": "manual",
                "done": False
            }
        )
        
        reminder_id = reminder.get("id") if success else None
        
        # Update reminder
        if reminder_id:
            self.test(
                "Update Reminder (Mark Done)",
                "PUT",
                f"/reminders/{reminder_id}",
                200,
                {"done": True}
            )
        
        # AI reminders suggest (can be slow)
        self.log("   Testing AI reminders-suggest (may take 5-15s)...", "INFO")
        self.test(
            "AI Reminders Suggest",
            "POST",
            "/ai/reminders-suggest",
            200,
            {"context": "I have a dentist appointment next week and need to renew my car registration"}
        )
        
        # Delete reminder
        if reminder_id:
            self.test("Delete Reminder", "DELETE", f"/reminders/{reminder_id}", 200)
    
    def test_email_drafts(self):
        """Test email drafts and streaming"""
        self.log("\n========== TESTING EMAIL DRAFTS ==========", "INFO")
        
        # List drafts
        self.test("List Email Drafts", "GET", "/email-drafts", 200)
        
        # Test streaming endpoint (SSE) - just check it responds
        self.log("   Testing AI email-draft/stream (SSE - may take 5-15s)...", "INFO")
        try:
            url = f"{BASE_URL}/ai/email-draft/stream"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.token}"
            }
            resp = requests.post(
                url,
                json={"prompt": "Write a brief thank you email to a colleague", "tone": "professional", "length": "short"},
                headers=headers,
                stream=True,
                timeout=20
            )
            if resp.status_code == 200:
                self.tests_run += 1
                self.tests_passed += 1
                self.log("✅ PASSED - AI Email Stream (SSE)", "PASS")
                # Read a bit of the stream
                content = ""
                for line in resp.iter_lines(decode_unicode=True):
                    if line:
                        content += line
                    if len(content) > 100:
                        break
                self.log(f"   Stream sample: {content[:100]}...", "INFO")
            else:
                self.tests_run += 1
                self.tests_failed += 1
                self.failed_tests.append(f"AI Email Stream - Expected 200, got {resp.status_code}")
                self.log(f"❌ FAILED - AI Email Stream - Status {resp.status_code}", "FAIL")
        except Exception as e:
            self.tests_run += 1
            self.tests_failed += 1
            self.failed_tests.append(f"AI Email Stream - Exception: {str(e)}")
            self.log(f"❌ FAILED - AI Email Stream - {str(e)}", "FAIL")
        
        # Save draft
        success, draft = self.test(
            "Save Email Draft",
            "POST",
            "/email-drafts",
            200,
            {
                "prompt": "Thank you email",
                "tone": "professional",
                "length": "short",
                "content": "Dear Colleague,\n\nThank you for your help.\n\nBest regards",
                "subject": "Thank You"
            }
        )
        
        draft_id = draft.get("id") if success else None
        
        # Delete draft
        if draft_id:
            self.test("Delete Email Draft", "DELETE", f"/email-drafts/{draft_id}", 200)
    
    def test_form_autofill(self):
        """Test form autofill AI"""
        self.log("\n========== TESTING FORM AUTOFILL ==========", "INFO")
        
        # AI form autofill (can be slow)
        self.log("   Testing AI form-autofill (may take 5-15s)...", "INFO")
        self.test(
            "AI Form Autofill",
            "POST",
            "/ai/form-autofill",
            200,
            {
                "questions": [
                    "What is your full name?",
                    "What is your email address?",
                    "What is your phone number?",
                    "What is your occupation?"
                ]
            }
        )
    
    def test_agent_chat(self):
        """Test agent chat and streaming"""
        self.log("\n========== TESTING AGENT CHAT ==========", "INFO")
        
        # Get chat history
        self.test("Get Chat History", "GET", "/agent-chat", 200)
        
        # Test streaming endpoint (SSE)
        self.log("   Testing agent-chat/stream (SSE - may take 5-15s)...", "INFO")
        try:
            url = f"{BASE_URL}/agent-chat/stream"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.token}"
            }
            resp = requests.post(
                url,
                json={"message": "Hello, can you help me schedule a meeting?"},
                headers=headers,
                stream=True,
                timeout=20
            )
            if resp.status_code == 200:
                self.tests_run += 1
                self.tests_passed += 1
                self.log("✅ PASSED - Agent Chat Stream (SSE)", "PASS")
                # Read a bit of the stream
                content = ""
                for line in resp.iter_lines(decode_unicode=True):
                    if line:
                        content += line
                    if len(content) > 100:
                        break
                self.log(f"   Stream sample: {content[:100]}...", "INFO")
            else:
                self.tests_run += 1
                self.tests_failed += 1
                self.failed_tests.append(f"Agent Chat Stream - Expected 200, got {resp.status_code}")
                self.log(f"❌ FAILED - Agent Chat Stream - Status {resp.status_code}", "FAIL")
        except Exception as e:
            self.tests_run += 1
            self.tests_failed += 1
            self.failed_tests.append(f"Agent Chat Stream - Exception: {str(e)}")
            self.log(f"❌ FAILED - Agent Chat Stream - {str(e)}", "FAIL")
        
        # Clear chat
        self.test("Clear Chat History", "DELETE", "/agent-chat", 200)
    
    def test_dashboard(self):
        """Test dashboard aggregation"""
        self.log("\n========== TESTING DASHBOARD ==========", "INFO")
        
        self.test("Get Dashboard", "GET", "/dashboard", 200)
    
    def test_phase4_stripe(self):
        """Test Phase 4: Stripe Checkout"""
        self.log("\n========== TESTING PHASE 4: STRIPE CHECKOUT ==========", "INFO")
        
        # Test checkout creation (authenticated)
        success, resp = self.test("Create Stripe Checkout", "POST", "/payments/checkout", 200, 
                                  data={"lookup_key": "automation_monthly", "origin_url": "https://test.com"})
        
        session_id = None
        if success and resp:
            session_id = resp.get('session_id')
            checkout_url = resp.get('checkout_url')
            self.log(f"   Session ID: {session_id[:20] if session_id else 'None'}...", "INFO")
            self.log(f"   Checkout URL present: {bool(checkout_url)}", "INFO")
        
        # Test payment status (unauthenticated - temporarily remove token)
        if session_id:
            temp_token = self.token
            self.token = None
            self.test("Get Payment Status (Unauthenticated)", "GET", f"/payments/status/{session_id}", 200)
            self.token = temp_token
    
    def test_phase4_gating(self):
        """Test Phase 4: Gating (402 for free users)"""
        self.log("\n========== TESTING PHASE 4: GATING ==========", "INFO")
        
        # Create a free user
        timestamp = datetime.now().strftime('%H%M%S')
        email = f"test_free_{timestamp}@test.com"
        success, resp = self.test("Signup Free User", "POST", "/auth/signup", 200,
                                  data={"email": email, "password": "Test1234!", "name": "Test Free"})
        
        if success and resp:
            free_token = resp.get('token')
            if free_token:
                # Save current token
                temp_token = self.token
                self.token = free_token
                
                # Try to enable automation (should get 402)
                self.test("Free User Enable Automation (Should 402)", "POST", "/auth/automation-mode", 402,
                         data={"enabled": True})
                
                # Restore token
                self.token = temp_token
    
    def test_phase4_notifications(self):
        """Test Phase 4: Smart Notifications"""
        self.log("\n========== TESTING PHASE 4: NOTIFICATIONS ==========", "INFO")
        
        # List notifications
        success, resp = self.test("List Notifications", "GET", "/notifications", 200)
        initial_count = len(resp.get('notifications', [])) if resp else 0
        self.log(f"   Initial notifications: {initial_count}", "INFO")
        
        # Create event starting in 30 minutes (should trigger notification)
        from datetime import timezone
        start_time = datetime.now(timezone.utc) + timedelta(minutes=30)
        end_time = start_time + timedelta(hours=1)
        success, event_resp = self.test("Create Event for Notification", "POST", "/events", 201,
                                        data={
                                            "title": "Test Event for Notification",
                                            "start": start_time.isoformat(),
                                            "end": end_time.isoformat(),
                                            "location": "Test Location"
                                        })
        
        # Create bill due in 2 days (should trigger notification)
        due_date = (datetime.now(timezone.utc) + timedelta(days=2)).date().isoformat()
        success, bill_resp = self.test("Create Bill for Notification", "POST", "/bills", 201,
                                       data={
                                           "name": "Test Bill for Notification",
                                           "amount": 99.99,
                                           "due_date": due_date,
                                           "paid": False
                                       })
        
        # Trigger scan
        success, scan_resp = self.test("Trigger Notification Scan", "POST", "/notifications/scan-now", 200)
        if scan_resp:
            notifications = scan_resp.get('notifications', [])
            unread = scan_resp.get('unread', 0)
            self.log(f"   After scan: {len(notifications)} notifications, {unread} unread", "INFO")
            
            # Check notification types
            types = [n.get('type') for n in notifications]
            self.log(f"   Notification types: {set(types)}", "INFO")
            
            # Test mark read
            if notifications:
                first_id = notifications[0].get('id')
                self.test("Mark Notification Read", "POST", f"/notifications/{first_id}/read", 200)
            
            # Test mark all read
            self.test("Mark All Notifications Read", "POST", "/notifications/read-all", 200)
            
            # Test delete
            if len(notifications) > 1:
                last_id = notifications[-1].get('id')
                self.test("Delete Notification", "DELETE", f"/notifications/{last_id}", 200)
    
    def run_all_tests(self):
        """Run all test suites"""
        self.log("\n" + "="*60, "INFO")
        self.log("STARTING AUTO API COMPREHENSIVE TESTS", "INFO")
        self.log("="*60 + "\n", "INFO")
        
        start_time = time.time()
        
        # Auth must pass first
        if not self.test_auth():
            self.log("\n⚠️  Auth tests failed - cannot proceed", "ERROR")
            return 1
        
        # Run all other tests
        self.test_profile()
        self.test_events()
        self.test_bills()
        self.test_budget()
        self.test_reminders()
        self.test_email_drafts()
        self.test_form_autofill()
        self.test_agent_chat()
        self.test_dashboard()
        
        # Phase 4 tests
        self.test_phase4_stripe()
        self.test_phase4_gating()
        self.test_phase4_notifications()
        
        elapsed = time.time() - start_time
        
        # Print summary
        self.log("\n" + "="*60, "INFO")
        self.log("TEST SUMMARY", "INFO")
        self.log("="*60, "INFO")
        self.log(f"Total tests run: {self.tests_run}", "INFO")
        self.log(f"✅ Passed: {self.tests_passed}", "PASS")
        self.log(f"❌ Failed: {self.tests_failed}", "FAIL")
        self.log(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%", "INFO")
        self.log(f"Time elapsed: {elapsed:.1f}s", "INFO")
        
        if self.failed_tests:
            self.log("\nFailed tests:", "FAIL")
            for ft in self.failed_tests:
                self.log(f"  - {ft}", "FAIL")
        
        self.log("="*60 + "\n", "INFO")
        
        return 0 if self.tests_failed == 0 else 1

if __name__ == "__main__":
    tester = AutoAPITester()
    sys.exit(tester.run_all_tests())
