/**
 * WDIO Configuration for Screen Reader Automation
 *
 * Drives TalkBack (Android) and VoiceOver (iOS) tests using
 * BrowserStack's screen reader executor API.
 *
 * Required env vars:
 *   BROWSERSTACK_USERNAME    - your BrowserStack username
 *   BROWSERSTACK_ACCESS_KEY  - your BrowserStack access key
 *   BROWSERSTACK_APP_ID      - bs:// URL of your uploaded APK/IPA
 */

const user = process.env.BROWSERSTACK_USERNAME;
const key = process.env.BROWSERSTACK_ACCESS_KEY;
const appId = process.env.BROWSERSTACK_APP_ID;

exports.config = {
  user,
  key,
  hostname: 'hub-cloud.browserstack.com',
  port: 443,
  protocol: 'https',
  path: '/wd/hub',

  services: [
    ['browserstack', {
      browserstackLocal: false,
    }],
  ],

  specs: ['./android/tests/**/*.test.js'],
  exclude: [],

  maxInstances: 1,

  capabilities: [{
    platformName: 'Android',
    'appium:deviceName': 'Samsung Galaxy S23',
    'appium:platformVersion': '13.0',
    'appium:app': appId,
    'appium:automationName': 'UiAutomator2',
    'bstack:options': {
      projectName: 'Screen Reader Automation Demo',
      buildName: 'Android - TalkBack Screen Reader Tests',
      sessionName: 'TalkBack Executor Demo',
      accessibility: true,
      accessibilityOptions: {
        screenReaderAutomationReport: true,
        wcagVersion: 'wcag21aa',
      },
    },
  }],

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 120000,
  },

  reporters: ['spec'],

  onPrepare() {
    console.log('=== BrowserStack Screen Reader Automation Demo ===');
    console.log('App ID:', appId);
    console.log('TalkBack executor tests — screenReaderAutomationReport: true');
  },

  afterTest(test, context, { error, passed }) {
    if (!passed) {
      console.error(`[FAIL] ${test.fullName}: ${error?.message}`);
    }
  },
};
