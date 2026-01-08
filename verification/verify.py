
from playwright.sync_api import sync_playwright

def verify_app():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # --- Test 1: Manager ---
        page = browser.new_page()
        page.goto('http://localhost:3000')
        print("Manager: Logging in...")
        page.click('button:has-text("manager@acme.com")')

        # Wait for dashboard
        page.wait_for_selector('text=Drawdown (CSV Export)')
        print("Manager: Dashboard loaded.")
        page.screenshot(path='verification/manager_dashboard.png')

        # Navigate to Project
        page.click('text=Project Alpha')
        page.wait_for_selector('text=TODO')
        print("Manager: Project board loaded.")
        page.screenshot(path='verification/manager_board.png')

        page.close()

        # --- Test 2: Worker ---
        page = browser.new_page()
        page.goto('http://localhost:3000')
        print("Worker: Logging in...")
        page.click('button:has-text("worker@acme.com")')

        # Wait for dashboard (Worker also sees dashboard in this implementation)
        page.wait_for_selector('text=Project Alpha')
        # Note: Worker might not see Drawdown button if I restricted it?
        # My implementation shows DrawdownButton to everyone in that layout/page?
        # Let's check code. "Implement the Manager Dashboard". I didn't restrict it by role in the code,
        # I only checked if user is logged in and in the company.
        # Requirement: "Workers can only see a 'Update Status' dropdown on tasks assigned to them."
        # Requirement "Implement the Manager Dashboard" implies maybe only managers see it?
        # But for now, let's just check the Task Board features.

        page.click('text=Project Alpha')
        page.wait_for_selector('text=Task 1')
        print("Worker: Project board loaded.")

        # Check for dropdown
        # The select element should be present for Task 1 (assigned to worker)
        if page.locator('select').count() > 0:
            print("Worker: Dropdown found.")
        else:
            print("Worker: Dropdown NOT found.")

        page.screenshot(path='verification/worker_board.png')

        page.close()
        browser.close()

if __name__ == "__main__":
    verify_app()
