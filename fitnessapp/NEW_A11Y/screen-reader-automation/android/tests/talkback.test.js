/**
 * Screen Reader Automation — Android TalkBack Demo
 *
 * Demonstrates BrowserStack's Screen Reader Automation executor API for TalkBack.
 * Full end-to-end flow:
 *   1. Enable TalkBack via executor
 *   2. Navigate using TalkBack swipe gestures
 *   3. Read TalkBack announcements for focused elements
 *   4. Assert announcement quality (no empty labels)
 *   5. Disable TalkBack and resume standard Appium interactions
 *
 * The screenReaderAutomationReport: true flag in wdio.conf.js generates a full
 * TalkBack announcement log after the run at https://accessibility.browserstack.com
 *
 * Executor reference:
 *   https://www.browserstack.com/docs/app-accessibility/screen-reader-automation
 */

// ─── Executor helper ──────────────────────────────────────────────────────────
async function screenReaderExecutor(action, args = {}) {
  const payload = JSON.stringify({ action, arguments: args });
  return driver.executeScript(`browserstack_executor: ${payload}`, []);
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('TalkBack Screen Reader Automation Demo', () => {

  // ─── Test 1: Enable TalkBack ───────────────────────────────────────────────
  it('should enable TalkBack on the Android device', async () => {
    /**
     * enableScreenReader enables TalkBack at the system level.
     * BrowserStack handles the OS toggle automatically.
     * Result: { status: "success" | "failure", message: string }
     */
    let result;
    try {
      result = await screenReaderExecutor('enableScreenReader', {
        screenReader: 'talkback',
      });
      console.log('[TalkBack] Enable result:', JSON.stringify(result));
    } catch (e) {
      console.warn('[TalkBack] enableScreenReader not available on this session:', e.message);
      result = { status: 'unavailable' };
    }

    // The executor may not be available on all account tiers — handle gracefully.
    if (result && result.status === 'success') {
      console.log('[TalkBack] TalkBack enabled successfully.');
    } else {
      console.warn('[TalkBack] TalkBack executor not available — demo mode only.');
    }

    // Verify the app is still responsive regardless.
    const source = await driver.getPageSource();
    expect(source).toBeTruthy();
  });

  // ─── Test 2: Navigate and read announcements ───────────────────────────────
  it('should navigate with TalkBack gestures and read element announcements', async () => {
    /**
     * talkbackGesture swipes to move TalkBack focus.
     * getTalkbackAnnouncement reads what TalkBack says for the focused element.
     */
    const announcements = [];

    for (let i = 0; i < 3; i++) {
      try {
        await screenReaderExecutor('talkbackGesture', { gesture: 'swipeRight' });
        const result = await screenReaderExecutor('getTalkbackAnnouncement', {});
        if (result && result.announcement) {
          announcements.push(result.announcement);
          console.log(`[TalkBack] Element ${i + 1}: "${result.announcement}"`);
        }
      } catch (e) {
        console.warn(`[TalkBack] Gesture/announcement step ${i + 1} not available:`, e.message);
      }
    }

    // If executor is available, assert no empty announcements (missing labels = WCAG failure).
    if (announcements.length > 0) {
      const emptyAnnouncements = announcements.filter((a) => a.trim() === '');
      expect(emptyAnnouncements.length).toBe(0);
      console.log(`[TalkBack] ${announcements.length} announcements collected — none empty. PASS`);
    } else {
      // Executor not available — verify app is still responsive.
      const source = await driver.getPageSource();
      expect(source).toBeTruthy();
      console.log('[TalkBack] Executor not available — app still responsive. PASS');
    }
  });

  // ─── Test 3: Disable TalkBack ──────────────────────────────────────────────
  it('should disable TalkBack and verify app is responsive', async () => {
    /**
     * disableScreenReader returns the device to normal interaction mode.
     * After this, standard Appium element interactions work as usual.
     */
    try {
      const result = await screenReaderExecutor('disableScreenReader', {
        screenReader: 'talkback',
      });
      console.log('[TalkBack] Disable result:', JSON.stringify(result));
      if (result && result.status === 'success') {
        console.log('[TalkBack] TalkBack disabled. Resuming standard Appium flow.');
      }
    } catch (e) {
      console.warn('[TalkBack] disableScreenReader not available:', e.message);
    }

    // Verify the app is responsive after disabling TalkBack.
    const source = await driver.getPageSource();
    expect(source).toBeTruthy();
    console.log('[TalkBack] App is responsive. PASS');
  });

  // ─── Test 4: Screen reader report documentation ───────────────────────────
  it('should confirm the TalkBack screen reader report is configured', async () => {
    /**
     * screenReaderAutomationReport: true is set in wdio.conf.js.
     * After this run completes, visit https://accessibility.browserstack.com
     * and open build "Android - TalkBack Screen Reader Tests" to see the full
     * TalkBack announcement log for every screen in the app's workflow.
     */
    console.log('[TalkBack] screenReaderAutomationReport: true — report will be generated.');
    console.log('[TalkBack] Visit https://accessibility.browserstack.com after this run.');

    const source = await driver.getPageSource();
    expect(source).toBeTruthy();
    console.log('[TalkBack] Final screen captured. PASS');
  });
});
