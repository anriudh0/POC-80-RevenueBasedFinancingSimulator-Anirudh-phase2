import time
import os
from selenium import webdriver
from selenium.webdriver.edge.service import Service
from selenium.webdriver.edge.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.microsoft import EdgeChromiumDriverManager

# --- CONFIGURATION ---
TARGET_URL = "https://aca-poc80-frontend.graysand-cf4c4844.southeastasia.azurecontainerapps.io"
REPORT_FILE = "Test_Report_RBF_Simulator.txt"
ARCHITECT_NAME = "Anirudh A. Menon"

def log_result(test_name, status, message=""):
    with open(REPORT_FILE, "a") as f:
        f.write(f"[{test_name}] - {status} : {message}\n")
    print(f"[{test_name}] - {status} {(': ' + message) if message else ''}")

def run_tests():
    # Clear previous report
    if os.path.exists(REPORT_FILE):
        os.remove(REPORT_FILE)
    
    with open(REPORT_FILE, "w") as f:
        f.write(f"End-to-End Test Report: POC-80 RBF Simulator\n")
        f.write(f"Target URL: {TARGET_URL}\n")
        f.write("-" * 50 + "\n")

    # Setup Edge Options
    edge_options = Options()
    edge_options.add_argument("--headless=new") # Modern headless
    edge_options.add_argument("--no-sandbox")
    edge_options.add_argument("--disable-dev-shm-usage")
    edge_options.add_argument("--disable-gpu")
    edge_options.add_argument("--window-size=1920,1080")
    edge_options.add_argument("--inprivate")
    # Explicitly set binary location
    edge_options.binary_location = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

    try:
        service = Service(EdgeChromiumDriverManager().install())
        driver = webdriver.Edge(service=service, options=edge_options)
        wait = WebDriverWait(driver, 60) # High timeout for cold start

        # TEST CASE 1: Visual Load
        print(f"Navigating to {TARGET_URL}...")
        driver.get(TARGET_URL)
        
        # Verify page title/header
        header = wait.until(EC.presence_of_element_located((By.TAG_NAME, "h1")))
        if "Revenue Based Financing" in header.text:
            log_result("Visual Load", "PASS", "Dashboard header is visible.")
        else:
            log_result("Visual Load", "FAIL", f"Expected 'Revenue Based Financing', got '{header.text}'")

        # TEST CASE 2: The Handshake (Intelligence Panel)
        try:
            # Wait for button to be present and then click using JS to avoid intercept
            config_btn = wait.until(EC.presence_of_element_located((By.XPATH, "//button[contains(text(), 'Configure Scenario')]")))
            driver.execute_script("arguments[0].click();", config_btn)
            
            # Verify panel opens
            wait.until(EC.presence_of_element_located((By.XPATH, "//h2[contains(text(), 'Intelligence Hub')]")))
            log_result("Handshake", "PASS", "Intelligence Hub panel opened successfully.")
            
            # Close panel
            close_btn = driver.find_element(By.XPATH, "//aside//button")
            driver.execute_script("arguments[0].click();", close_btn)
            time.sleep(1)
        except Exception as e:
            log_result("Handshake", "FAIL", str(e))

        # TEST CASE 3: The Signature
        try:
            info_btn = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='info-modal-trigger']")))
            driver.execute_script("arguments[0].click();", info_btn)
            
            # Verify architect name in modal
            modal_content = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-testid='metadata-modal-content']")))
            if ARCHITECT_NAME in modal_content.text:
                log_result("Signature", "PASS", f"Architect name '{ARCHITECT_NAME}' verified.")
            else:
                log_result("Signature", "FAIL", "Architect name not found in modal.")
        except Exception as e:
            log_result("Signature", "FAIL", str(e))

    except Exception as e:
        log_result("Global Error", "FAIL", str(e))
    finally:
        if 'driver' in locals():
            driver.quit()
        print(f"\nTesting Complete. Report saved to {REPORT_FILE}")

if __name__ == "__main__":
    run_tests()
