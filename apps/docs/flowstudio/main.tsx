import { Application } from '@motifx/core';
import { uiLocale } from '@motifx-community/ui';
import '@motifx-community/ui/styles.css';
import './flowstudio.css';
import { Look } from './model/Look';
import { Output } from './model/Output';
import { Problems } from './model/Problems';
import { Solution } from './model/Solution';
import { Shell } from './Shell';
import { Workspace } from './Workspace';

// The studio is written in the docs site's language: its controls speak it too, not the browser's.
void uiLocale.use(document.documentElement.lang);

// One of each for the whole studio: the solution, what it wrote, the problems found, the open documents and the look.
const builder = Application.CreateBuilder();
builder.services.addSingleton(Solution, Solution);
builder.services.addSingleton(Output, Output);
builder.services.addSingleton(Problems, Problems);
builder.services.addSingleton(Workspace, Workspace);
builder.services.addSingleton(Look, Look);

const app = builder.build();
/* @DEV-ONLY */ app.useDevelopment(true);
app.run('#app', new Shell());
