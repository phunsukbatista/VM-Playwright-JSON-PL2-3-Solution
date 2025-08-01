import { Page, Locator } from "@playwright/test";

export default class LeavePage {
  readonly page: Page;
  private leave: Locator;
  private leaveDropdown: Locator;
  private holiday: Locator;
  private configure: Locator;
  private button: Locator;
  private holidayName: Locator;
  private holidayDateDDMMYYYY: Locator;
  private holidayDateYYYYMMDD: Locator;
  private holidayDateYYYYDDMM: Locator;
  private saveButton: Locator;
  private holidayList: Locator;

  private static readonly HolidayName = "National Holiday123";
  private static readonly startDate = new Date("2025-01-01");
  private static readonly endDate = new Date("2025-12-31");

  constructor(page: Page) {
    this.page = page;
    this.leave = page.locator("//ul[@class='oxd-main-menu']/li[3]");
    this.leaveDropdown = page.locator(
      "(//span[normalize-space()='Configure'])[1]"
    );
    this.configure = page.locator("li.--visited");
    this.holiday = page.locator("(//ul[@class='oxd-dropdown-menu']/li[4])");
    this.button = page.locator(
      "//div[@class='orangehrm-header-container']/button"
    );
    this.holidayName = page.locator("(//input[@class='oxd-input oxd-input--active'])[2]");

    // All possible placeholder formats
    this.holidayDateDDMMYYYY = page.locator(
      "//input[@placeholder='dd-mm-yyyy']"
    );
    this.holidayDateYYYYMMDD = page.locator(
      "//input[@placeholder='yyyy-mm-dd']"
    );
    this.holidayDateYYYYDDMM = page.locator(
      "//input[@placeholder='yyyy-dd-mm']"
    );

    this.saveButton = page.locator("//button[text()=' Save ']");
    this.holidayList = page.locator(
      `//div[contains(text(),"${LeavePage.HolidayName}")]`
    );
  }

 // Navigates through Leave > Configure > Holidays, clicks to add a new holiday,
// fills in the holiday name, and submits the form to create the holiday.
// Returns the text of the holiday list for verification.


  async createNewLeaveRequest(): Promise<string> {
    await this.leave.click();
    await this.configure.click();
    await this.leaveDropdown.click();
    await this.holiday.click();
    await this.button.click();

    await this.holidayName.fill(LeavePage.HolidayName);

    // Check which date input is present and visible
    let dateField: Locator;
    let format: "dd-mm-yyyy" | "yyyy-mm-dd" | "yyyy-dd-mm";

    if (await this.holidayDateDDMMYYYY.isVisible()) {
      dateField = this.holidayDateDDMMYYYY;
      format = "dd-mm-yyyy";
    } else if (await this.holidayDateYYYYMMDD.isVisible()) {
      dateField = this.holidayDateYYYYMMDD;
      format = "yyyy-mm-dd";
    } else if (await this.holidayDateYYYYDDMM.isVisible()) {
      dateField = this.holidayDateYYYYDDMM;
      format = "yyyy-dd-mm";
    } else {
      throw new Error("No supported date input field found.");
    }

    const randomDate = this.getRandomDate(
      LeavePage.startDate,
      LeavePage.endDate,
      format
    );
    await dateField.fill(randomDate);

    await this.saveButton.click();
    await this.page.waitForTimeout(4000);
    await this.holidayList.first().scrollIntoViewIfNeeded();

    const holidayListText = await this.holidayList.first().textContent();
    return holidayListText?.trim() || "";
  }

  private getRandomDate(start: Date, end: Date, format: string): string {
    const randomTime =
      start.getTime() + Math.random() * (end.getTime() - start.getTime());
    const date = new Date(randomTime);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    switch (format) {
      case "yyyy-mm-dd":
        return `${year}-${month}-${day}`;
      case "yyyy-dd-mm":
        return `${year}-${day}-${month}`;
      case "dd-mm-yyyy":
      default:
        return `${day}-${month}-${year}`;
    }
  }


  
  async workweek() {
    await this.leave.click();
    await this.page.locator("//span[text()='Configure ']").click();
    await this.page.locator("//a[text()='Work Week']").click();
    await this.page.waitForTimeout(2000);
    await this.saveButton.scrollIntoViewIfNeeded();
    await this.saveButton.click();
    await this.page.waitForTimeout(1600);
    const msg = (await this.page.locator(".oxd-toast.oxd-toast--success.oxd-toast-container--toast")).textContent();
    return msg;


  }
}
