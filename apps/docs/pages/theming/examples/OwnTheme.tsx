import { reactive } from '@motifx/core';
import { Button, ButtonGroup, CheckBox, ProgressBar, Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';
import './harbor.css';

const THEMES = [
  { value: 'light', text: 'Light' },
  { value: 'dark', text: 'Dark' },
  { value: 'high-contrast', text: 'High contrast' },
];

/** One theme, light and dark; in high contrast it steps aside. */
export default function OwnTheme() {
  const s = reactive({ theme: 'light' as unknown, remember: true });

  return (
    <Stack gap="md">
      <ButtonGroup label="Theme" items={THEMES} x-model={() => s.theme} />
      <div class="harbor" data-theme={() => s.theme as string}>
        <Stack gap="md">
          <Tabs label="Berth">
            <Tab title="Arrivals">
              <p>Three ships are due before noon.</p>
            </Tab>
            <Tab title="Departures">
              <p>The ferry leaves at half past four.</p>
            </Tab>
            <Tab title="Notices">
              <p>No notices today.</p>
            </Tab>
          </Tabs>
          <TextBox label="Ship" value="Aurora" />
          <CheckBox text="Remember this berth" x-model={() => s.remember} />
          <ProgressBar label="Unloading" value={64} showValue stretch />
          <Stack orientation="horizontal" wrap>
            <Button text="Book the berth" tone="accent" />
            <Button text="Details" />
            <Button text="Cancel" variant="ghost" />
          </Stack>
        </Stack>
      </div>
    </Stack>
  );
}
