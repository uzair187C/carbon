/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import '@carbon/web-components/es/components/structured-list/index.js';

describe('cds-structured-list', () => {
  describe('keyboard', () => {
    const setup = async () => {
      const el = await fixture(html`
        <cds-structured-list selection-name="plan">
          <cds-structured-list-body>
            <cds-structured-list-row selection-value="a">
              <cds-structured-list-cell>
                Row A <button type="button">Details</button>
              </cds-structured-list-cell>
            </cds-structured-list-row>
            <cds-structured-list-row selection-value="b">
              <cds-structured-list-cell>Row B</cds-structured-list-cell>
            </cds-structured-list-row>
          </cds-structured-list-body>
        </cds-structured-list>
      `);
      const rows = [...el.querySelectorAll('cds-structured-list-row')];
      await Promise.all(rows.map((row) => row.updateComplete));
      return { rows, button: el.querySelector('button') };
    };

    [
      { key: 'ArrowDown', selectedIndex: 1 },
      { key: 'ArrowUp', selectedIndex: 1 },
      { key: ' ', selectedIndex: 0 },
      { key: 'Enter', selectedIndex: 0 },
    ].forEach(({ key, selectedIndex }) => {
      it(`should select a row and not scroll the page with "${key}"`, async () => {
        const { rows } = await setup();
        const event = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
        });
        rows[0].dispatchEvent(event);

        expect(rows[selectedIndex].selected).to.be.true;
        expect(event.defaultPrevented).to.be.true;
      });
    });

    ['Enter', 'Space'].forEach((key) => {
      it(`should let ${key} press a button inside a row`, async () => {
        const { rows, button } = await setup();
        let clicks = 0;
        button.addEventListener('click', (event) => {
          // Selecting the row by clicking inside it is a separate behavior
          event.stopPropagation();
          clicks++;
        });
        button.focus();
        await sendKeys({ press: key });

        expect(clicks).to.equal(1);
        expect(document.activeElement).to.equal(button);
        expect(rows[0].selected).to.be.false;
      });
    });
  });
});
