import { Application } from '@motifx/core';
import { uiLocale } from '@motifx-community/ui';
import '@motifx-community/ui/styles.css';
import './mail.css';
import { AppSettings } from './AppSettings';
import { LOCALE } from './locale';
import { CalendarModel } from './model/CalendarModel';
import { MailModel } from './model/MailModel';
import { PeopleModel } from './model/PeopleModel';
import { TaskModel } from './model/TaskModel';
import { ComposeDesk } from './parts/ComposeDesk';
import { routes } from './routes';
import { ShellModel } from './ShellModel';

void uiLocale.use(LOCALE);

// One model per part of the app, for the whole app: a screen left and opened again finds everything as it was.
const builder = Application.CreateBuilder();
builder.services.addSingleton(AppSettings, AppSettings);
builder.services.addSingleton(ShellModel, ShellModel);
builder.services.addSingleton(MailModel, MailModel);
builder.services.addSingleton(PeopleModel, PeopleModel);
builder.services.addSingleton(CalendarModel, CalendarModel);
builder.services.addSingleton(TaskModel, TaskModel);
builder.services.addSingleton(ComposeDesk, ComposeDesk);

const app = builder.build();
/* @DEV-ONLY */ app.useDevelopment(true);
// Hash addresses: the app lives in one folder of a static site.
app.useRouter({ routes, mode: 'hash' });
app.run('#app');
