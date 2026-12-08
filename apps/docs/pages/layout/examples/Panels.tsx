import { Panel, Stack } from '@motifx-community/ui';

/** A named panel that scrolls, a card and an outline. */
export default function Panels() {
  return (
    <>
      <Panel class="layout-scroll" text="Terms" scrollable="vertical" padding="md" variant="outline" style="block-size: 8rem; inline-size: 18rem">
        <Stack gap="sm">
          <span>1. The service is offered as it is.</span>
          <span>2. You keep the rights to what you upload.</span>
          <span>3. We may change these terms with a notice of 30 days.</span>
          <span>4. Either side may end the agreement at any time.</span>
          <span>5. The law of the place you live in applies.</span>
        </Stack>
      </Panel>
      <Panel variant="card" padding="md">
        A card
      </Panel>
      <Panel variant="outline" padding="md">
        An outline
      </Panel>
    </>
  );
}
