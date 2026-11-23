import { Rich } from '../../../shared/doc';

const APP = '/flowstudio/';

/** FlowStudio: the link that opens it on a page of its own. */
export default function FlowStudioShowcasePage() {
    return (
        <>
            <p class="lead">
                <Rich text="A studio for workflows and database tables, built with the kit as a standalone MotifJS application: a ribbon whose commands work on the active document, documents with panels docked around them, a solution tree and diagrams. What is opened, changed and saved stays in the browser. It is being built in stages, so new parts appear as they are finished." />
            </p>
            <p>
                <a class="showcase-open" href={APP} target="_blank" rel="noopener">
                    <Rich text="Open FlowStudio" />
                </a>
            </p>
        </>
    );
}
