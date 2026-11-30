import { reactive } from '@motifx/core';
import { Button, HtmlEditor } from '@motifx-community/ui';

const TERMS = '<p>The <strong>terms</strong>, read-only while editing is off.</p>';

/** Read-only and disabled, both following state, and a required field. */
export default function States() {
  const s = reactive({ editing: true });
  return (
    <>
      <Button text="Toggle" variant="outline" onclick={() => (s.editing = !s.editing)} />
      <HtmlEditor label="Terms" readOnly={() => !s.editing} value={TERMS} minHeight="4rem" />
      <HtmlEditor label="Reason" required enabled={() => s.editing} minHeight="4rem" />
    </>
  );
}
