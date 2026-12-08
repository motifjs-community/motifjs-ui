import { reactive } from '@motifx/core';
import { Button, Stack, uiLocale } from '@motifx-community/ui';
import { kitTexts } from '../../../shared/kit-texts';

/** The name of a split button's arrow, from uiLocale: an included language or a custom string. */
export default function Localization() {
  const s = reactive({ lang: 'en' });

  const toggle = () => {
    s.lang = s.lang === 'en' ? 'tr' : 'en';
    void uiLocale.use(s.lang);
  };

  return (
    <Stack orientation="horizontal" wrap align="center">
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />
      <Button text="Own text" variant="outline" onclick={() => (uiLocale.strings = { ...uiLocale.strings, moreOptions: 'Mehr' })} />
      <span>
        The arrow above is named <output class="arrow-name">{() => kitTexts.strings.moreOptions}</output>
      </span>
    </Stack>
  );
}
