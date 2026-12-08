/* The library version in one place. The release workflow checks the tag against
   package.json, and test/version.test.js checks this constant against the same
   file, so the duplicate-tag warning cannot claim a version the package is not.
   Kept out of actuarial-symbols.js so the parser entry stays DOM-free and pulls
   no element code in. */
export const VERSION = '1.2.0-rc.1';
