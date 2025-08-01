import {Page, Locator}  from '@playwright/test'
// import { chromium , BrowserContext} from '@playwright/test';

(async () => {
//   const context = await chromium.launchPersistentContext('', {
//       headless: false,
//       permissions: ['clipboard-read', 'clipboard-write'],
//     });

//   const page = await context.newPage();
//   await page.goto('https://yakshahrm.makemylabs.in/orangehrm-5.7');

//   const dashboard = new Homepage(page);
//   const result = await dashboard.directory(); // uses original method

//   await context.close();
})();


export default class Homepage{
    readonly page : Page;
    private inputClaim : Locator;
    private add : Locator;
    private configure : Locator;
    private claimbtn : Locator;
    private setting : Locator;
    private msg : Locator;
    private dashBoardList : Locator
    private recruitment : Locator;
    private recTab : Locator;
    private output : Locator;
    private searchInput : Locator;
    private collapseBtn : Locator;
    private Maintenance : Locator;
    private maintInput : Locator;
    private confirmBtn : Locator;
    private directorybtn : Locator;
    private employeeCard : Locator;
    private numberHover : Locator;
    private event : Locator;
    private saveBtn : Locator;


    constructor(page:Page){
        this.page = page;
        this.saveBtn= page.locator("//button[text()=' Save ']")
        this.inputClaim = page.locator("//input[@class='oxd-input oxd-input--active']");
        this.add = page.locator("//button[text()=' Add ']");
        this.event = page.locator("//a[text()='Events']");
        this.configure= page.locator("//span[text()='Configuration ']");
        //orangehrm-directory-card-hover-body orangehrm-directory-card-hover-icon
        this.claimbtn = page.locator("//span[text()='Claim']");
        this.numberHover= page.locator("//div[@class='orangehrm-directory-card-hover-body orangehrm-directory-card-hover-icon']");
        this.employeeCard= page.locator("//div[@class='oxd-sheet oxd-sheet--rounded oxd-sheet--white orangehrm-directory-card']");
        this.directorybtn = page.locator("//span[text()='Directory']");
        this.setting= page.locator("//i[@class='oxd-icon bi-gear-fill orangehrm-leave-card-icon']");
        this.msg = page.locator("//p[text()='Employees on Leave Today']");
        this.dashBoardList = page.locator("//nav[@class='oxd-topbar-body-nav']/ul/li");
        this.recruitment= page.locator("//span[text()='Recruitment']");
        this.recruitment = page.locator("//span[text()='Recruitment']");
        this.recTab = page.locator("//nav[@class = 'oxd-topbar-body-nav']/ul/li");
        this.searchInput = page.locator("//input[@placeholder='Search']")
        this.output = page.locator("//span[@class='oxd-text oxd-text--span oxd-main-menu-item--name']");
        this.collapseBtn = page.locator("//i[@class='oxd-icon bi-chevron-left']");
        this.Maintenance = page.locator("//span[text()='Maintenance']")
        this.maintInput = page.locator("//input[@type='password']");
        this.confirmBtn = page.locator("//button[text()=' Confirm ']");

    }


// Clicks the Settings icon and retrieves the message displayed in the popup
    async settingPopUp(){
        await this.setting.click();
        const Msg = await this.msg.nth(1).innerText();
        return Msg;

    }

// Navigates to the Recruitment section, then iterates through each available tab,
// clicks on them one by one, waits for the page to load, captures the resulting URL,
// and stores all collected URLs in an array to verify against expected keywords.

     async verifyLinks(): Promise<string[]> {
    await this.recruitment.click();
    await this.page.waitForTimeout(1500);

    const urls: string[] = [];

    const count = await this.recTab.count();

    for (let i = 0; i < count; i++) {
        const tab = this.recTab.nth(i);

        await tab.click();
        await this.page.waitForTimeout(1500);

        const url = this.page.url();
        urls.push(url);

        // optional: go back if needed
        await this.page.goBack();
    }

    return urls;
}
// Fills the search input field with the given keyword, waits for results to appear,
// and returns the visible text output from the filtered sidebar.

async verifySearch(input: string){

    this.searchInput.fill(input);
    await this.page.waitForTimeout(6000);

    return this.output.innerText();
}


// Clicks the collapse icon on the sidebar and retrieves the updated class attribute
// to confirm whether the sidebar has collapsed successfully.

async collapse(){
     await this.collapseBtn.click();
    return await this.page.locator("//i[@class='oxd-icon bi-chevron-right']").getAttribute("class");

}



/**
 * Navigates to the Maintenance tab, submits admin password, and verifies access.
 *
 * Steps:
 * 1. Click the Maintenance tab.
 * 2. Fill in the admin password input.
 * 3. Click the Confirm button.
 * 4. Wait for the page to load.
 * 5. Retrieve and return the header text confirming access.
 *
 * @param {string} pass - The admin password to access Maintenance.
 * @returns {Promise<string>} - The page header text after access.
 */
async maintenance(pass: string){
    await this.Maintenance.click();
    await this.maintInput.fill(pass)
    await this.confirmBtn.click();
    await this.page.waitForTimeout(3000);
    const retrn = this.page.locator("//h6[text()='Maintenance']").innerText();
    return retrn;


}

/**
 * Opens the Directory, selects the first employee card, copies the contact number, and returns the copied value.
 *
 * Steps:
 * 1. Click the Directory button.
 * 2. Click the first employee card.
 * 3. Scroll to and hover over the copy icon.
 * 4. Click the copy icon forcibly.
 * 5. Retrieve and return the copied text from the clipboard.
 *
 * @returns {Promise<string>} - The text copied to the clipboard (e.g., phone number).
 */

async directory() {
  await this.directorybtn.click();
  await this.employeeCard.nth(0).click();

  const card = this.page.locator('.orangehrm-directory-card-hover-body.orangehrm-directory-card-hover-icon').first();
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  if (box) {
    await this.page.mouse.move(box.x + 5, box.y + 5);
    await this.page.waitForTimeout(500);
  }

  const copyIcon = this.page.locator('i.oxd-icon.bi-files').first();
  await copyIcon.waitFor({ state: 'visible' });
  await copyIcon.click({ force: true });

  const copiedValue = await this.page.evaluate(() => navigator.clipboard.readText());
  return copiedValue;
}



  /**
 * Adds a new event to the claim dropdown and retrieves all event names.
 *
 * Steps:
 * 1. Click the claim button.
 * 2. Navigate through configure and event sections.
 * 3. Add a new event with the provided unique name.
 * 4. Save the new event.
 * 5. Return all event names from the dropdown for verification.
 *
 * @param {string} event - The unique event name to add.
 * @returns {Promise<string[]>} - List of event names in the claim dropdown.
 */
  async claim(event: string){
    await this.claimbtn.click();
    await await this.page.waitForTimeout(4000);
   await  this.configure.click();
   await this.event.click();
   await  this.add.click();
   await this.page.waitForTimeout(6000);
   await this.inputClaim.nth(1).fill(event);
   await this.saveBtn.click();
   await this.page.waitForTimeout(6000);
   return this.page.locator("//div[@role='row']/div[2]").allInnerTexts();
  }


//

    

}
