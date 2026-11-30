import { reactive } from '@motifx/core';
import { Button, HtmlEditor, uiLocale } from '@motifx-community/ui';
import { kitTexts } from '../../../shared/kit-texts';

/** Switches the kit's language: the toolbar, the dialogs and the validation messages follow. */
export default function Localization() {
  const s = reactive({ lang: 'en' });
  const toggle = () => {
    s.lang = s.lang === 'en' ? 'tr' : 'en';
    void uiLocale.use(s.lang);
  };
  return (
    <>
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />
      <span>
        The toolbar is named <output>{() => kitTexts.strings.htmlEditorToolbar}</output>
      </span>
      <HtmlEditor label="Description" minHeight="5rem" />
    </>
  );
}
