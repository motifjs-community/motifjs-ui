import { reactive } from '@motifx/core';
import { Button, Stack, uiLocale } from '@motifx-community/ui';
import { kitTexts } from '../../../shared/kit-texts';

/** Switches the texts of the kit; the “more” buttons take the new name at once. */
export default function Localization() {
  const s = reactive({ lang: 'en' });
  const toggle = () => {
    s.lang = s.lang === 'en' ? 'tr' : 'en';
    void uiLocale.use(s.lang);
  };
  return (
    <Stack orientation="horizontal" wrap align="center">
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />
      <span>
        The “more” button is named <output class="tb-more-name">{() => kitTexts.strings.moreOptions}</output>
      </span>
    </Stack>
  );
}
