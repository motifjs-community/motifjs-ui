import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { TextBox } from '../textbox/TextBox';
import { Wizard } from './Wizard';
import { WizardStep } from './WizardStep';

const hosts: Component[] = [];

afterEach(async () => {
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
    document.body.innerHTML = '';
    await uiLocale.use('en');
    uiLocale.strings = enStrings;
});

function page(...children: Parameters<typeof mountHost>) {
    const host = mountHost(...children);
    hosts.push(host);
    return host;
}

async function settle() {
    for (let i = 0; i < 6; i++) await tick();
}

const faces = (w: Wizard) => Array.from(w.element.querySelectorAll<HTMLElement>('.mx-stepper__step'));
const pages = (w: Wizard) => Array.from(w.element.querySelectorAll<HTMLElement>('.mx-wizard__page'));
const next = (w: Wizard) => w.nextButton.element as HTMLButtonElement;
const back = (w: Wizard) => w.previousButton.element as HTMLButtonElement;

describe('Wizard', () => {
    it('shows one page at a time, the steps in the stepper, the buttons named in the kit language', async () => {
        let w!: Wizard;
        page(
            <Wizard ref={(x: Wizard) => (w = x)} lazy={false}>
                <WizardStep title="Account" description="Who you are">
                    <p>one</p>
                </WizardStep>
                <WizardStep title="Address">
                    <p>two</p>
                </WizardStep>
                <WizardStep title="Review">
                    <p>three</p>
                </WizardStep>
            </Wizard>
        );
        await settle();
        expect(faces(w).map(f => f.querySelector('.mx-stepper__label')!.textContent)).toEqual(['Account', 'Address', 'Review']);
        expect(faces(w)[0].querySelector('.mx-stepper__description')!.textContent).toBe('Who you are');
        // Only the page of the current step is in the page.
        expect(pages(w).map(p => p.getAttribute('aria-label'))).toEqual(['Account']);
        expect(pages(w)[0].getAttribute('aria-label')).toBe('Account');
        expect(w.nextButton.text).toBe(enStrings.wizardNext);
        expect(w.previousButton.text).toBe(enStrings.wizardPrevious);
        expect(w.previousButton.isEnabled).toBe(false);
        next(w).click();
        await settle();
        expect(w.selectedIndex).toBe(1);
        expect(pages(w).map(p => p.getAttribute('aria-label'))).toEqual(['Address']);
        expect(w.previousButton.isEnabled).toBe(true);
        next(w).click();
        await settle();
        expect(w.nextButton.text).toBe(enStrings.wizardFinish);
        expect(w.isLast).toBe(true);
        await uiLocale.use('tr');
        expect(w.nextButton.text).not.toBe(enStrings.wizardFinish);
        back(w).click();
        await settle();
        expect(w.selectedIndex).toBe(1);
    });

    it('validates the page before moving on: an empty required field keeps the page and marks the step', async () => {
        let w!: Wizard;
        let box!: TextBox;
        page(
            <Wizard ref={(x: Wizard) => (w = x)}>
                <WizardStep title="Account">
                    <TextBox ref={(b: TextBox) => (box = b)} label="E-mail" required />
                </WizardStep>
                <WizardStep title="Done">
                    <p>done</p>
                </WizardStep>
            </Wizard>
        );
        await settle();
        expect(await w.next()).toBe(false);
        expect(w.selectedIndex).toBe(0);
        expect(faces(w)[0].dataset.status).toBe('error');
        expect(document.activeElement).toBe(box.inputPart.element);
        box.value = 'ada@example.com';
        await settle();
        expect(await w.next()).toBe(true);
        expect(w.selectedIndex).toBe(1);
        expect(faces(w)[0].dataset.status).toBe('done');
        // A press on a completed step goes back without a check; forward goes through the page again.
        faces(w)[0].click();
        await settle();
        expect(w.selectedIndex).toBe(0);
        box.value = '';
        await settle();
        faces(w)[1].click();
        await settle();
        expect(w.selectedIndex).toBe(0);
        expect(faces(w)[0].dataset.status).toBe('error');
    });

    it('is made programmatically with content factories, asks the step and onFinishing, then finishes with every step done', async () => {
        const made: string[] = [];
        const told: string[] = [];
        let allow = false;
        const w = new Wizard({
            steps: [
                { title: 'One', content: () => new Component('p'), validate: () => allow },
                { title: 'Two', content: () => (made.push('two'), new Component('p')) }
            ],
            onFinishing: e => {
                told.push('finishing');
                e.promise = Promise.resolve(true);
            },
            onFinished: () => told.push('finished')
        });
        page(w);
        await settle();
        expect(made).toEqual([]);
        expect(await w.next()).toBe(false);
        expect(w.steps[0].error).toBe(true);
        allow = true;
        expect(await w.next()).toBe(true);
        expect(made).toEqual(['two']);
        expect(w.steps[0].error).toBe(false);
        expect(w.isLast).toBe(true);
        expect(await w.finish()).toBe(true);
        expect(told).toEqual(['finishing', 'finished']);
        expect(w.isFinished).toBe(true);
        expect(faces(w).map(f => f.dataset.status)).toEqual(['done', 'done']);
    });

    it('writes x-model, names steps by key, and takes steps added and removed programmatically', async () => {
        const s = reactive({ at: 'a' as string | number | null });
        let w!: Wizard;
        page(
            <Wizard ref={(x: Wizard) => (w = x)} x-model={() => s.at} linear={false} keepAlive={false}>
                <WizardStep key="a" title="A" content={() => new Component('p')} />
                <WizardStep key="b" title="B" content={() => new Component('p')} />
            </Wizard>
        );
        await settle();
        const c = w.add(new WizardStep({ key: 'c', title: 'C', content: () => new Component('p') }));
        expect(w.steps.length).toBe(3);
        await settle();
        faces(w)[2].click();
        await settle();
        expect(s.at).toBe('c');
        expect(w.currentStep).toBe(c);
        expect(w.steps[0].element.querySelector('p')).toBe(null);
        s.at = 'a';
        await settle();
        expect(w.selectedIndex).toBe(0);
        expect(w.steps[0].element.querySelector('p')).not.toBe(null);
        w.remove(c);
        expect(w.steps.length).toBe(2);
        await settle();
        expect(faces(w).length).toBe(2);
    });

    it('without its stepper keeps its pages and buttons; without clickable the steps are no buttons', async () => {
        const s = reactive({ stepper: false, clickable: false });
        const w = new Wizard({ showStepper: () => s.stepper, clickable: () => s.clickable, linear: false, steps: [{ title: 'A' }, { title: 'B' }] });
        page(w);
        await settle();
        expect([faces(w).length, pages(w).length]).toEqual([0, 1]);
        expect(await w.next()).toBe(true);
        s.stepper = true;
        await settle();
        expect(faces(w).map(f => f.tagName)).toEqual(['DIV', 'DIV']);
        faces(w)[0].click();
        await settle();
        expect(w.selectedIndex).toBe(1);
        s.clickable = true;
        await settle();
        expect(faces(w).map(f => f.tagName)).toEqual(['BUTTON', 'BUTTON']);
        faces(w)[0].click();
        await settle();
        expect(w.selectedIndex).toBe(0);
    });

    it('names its buttons as told, the last step with finishText, and the kit texts come back without them', async () => {
        const s = reactive({ back: 'Go back', next: 'Continue', finish: 'Send' });
        const w = new Wizard({ previousText: () => s.back, nextText: () => s.next, finishText: () => s.finish, steps: [{ title: 'A' }, { title: 'B' }] });
        page(w);
        await settle();
        const texts = () => [back(w).textContent, next(w).textContent];
        expect(texts()).toEqual(['Go back', 'Continue']);
        s.next = 'Onward';
        await settle();
        expect(texts()).toEqual(['Go back', 'Onward']);
        await w.next();
        expect(texts()).toEqual(['Go back', 'Send']);
        s.finish = '';
        w.previousText = '';
        await settle();
        expect(texts()).toEqual([enStrings.wizardPrevious, enStrings.wizardFinish]);
    });

    it('tells onStepChanging before the page is validated; cancel or a promise of false keeps the step', async () => {
        const told: string[] = [];
        let answer: 'cancel' | 'wait' | 'go' = 'cancel';
        const w = new Wizard({
            steps: [{ title: 'A', validate: () => (told.push('validate'), true) }, { title: 'B' }],
            onStepChanging: e => {
                told.push(`${e.from}>${e.to} ${e.byUser}`);
                if (answer === 'cancel') e.cancel = true;
                if (answer === 'wait') e.promise = Promise.resolve(false);
            }
        });
        page(w);
        await settle();
        expect(await w.next()).toBe(false);
        answer = 'wait';
        expect(await w.next()).toBe(false);
        expect(w.selectedIndex).toBe(0);
        expect(told).toEqual(['0>1 false', '0>1 false']);
        answer = 'go';
        told.length = 0;
        faces(w)[1].click();
        await settle();
        expect(w.selectedIndex).toBe(1);
        expect(told).toEqual(['0>1 true', 'validate']);
    });

    it('leaves the fields of a step alone with validateFields false; its own validate is still asked', async () => {
        let asked = 0;
        let w!: Wizard;
        const s = reactive({ fields: false });
        page(
            <Wizard ref={(x: Wizard) => (w = x)}>
                <WizardStep title="A" validateFields={() => s.fields} validate={() => ++asked > 0}>
                    <TextBox label="E-mail" required />
                </WizardStep>
                <WizardStep title="B" />
            </Wizard>
        );
        await settle();
        expect(await w.next()).toBe(true);
        expect(asked).toBe(1);
        await w.previous();
        s.fields = true;
        await settle();
        expect(await w.next()).toBe(false);
        expect([asked, w.steps[0].error]).toEqual([1, true]);
    });

    it('keeps the icon components of its steps when a step is added or taken away, or the steps become plain', async () => {
        const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
        const icons = ['a', 'b', 'c'].map(name => {
            const icon = new Component<HTMLElement>('i');
            icon.attr.add({ 'data-name': name });
            return icon;
        });
        const w = new Wizard({ steps: icons.map((icon, i) => ({ title: String(i), icon })) });
        page(w);
        await settle();
        const shown = () => faces(w).map(f => f.querySelector<HTMLElement>('.mx-stepper__icon')?.dataset.name ?? f.querySelector('.mx-stepper__number')?.textContent ?? 'none');
        expect(shown()).toEqual(['a', 'b', 'c']);
        w.insert(0, new WizardStep({ title: 'First' }));
        await settle();
        expect(shown()).toEqual(['1', 'a', 'b', 'c']);
        w.remove(w.steps[0]);
        await settle();
        expect(shown()).toEqual(['a', 'b', 'c']);
        w.clickable = false;
        await settle();
        expect(shown()).toEqual(['a', 'b', 'c']);
        w.remove(w.steps[1]);
        await settle();
        expect(shown()).toEqual(['a', 'c']);
        expect(icons.map(icon => icon.isDisposed)).toEqual([false, true, false]);
        w.steps[0].icon = '/other.svg';
        await settle();
        expect(faces(w)[0].querySelector('img')!.getAttribute('src')).toBe('/other.svg');
        await w.dispose();
        expect(icons.map(icon => icon.isDisposed)).toEqual([true, true, true]);
        expect(errors).not.toHaveBeenCalled();
        errors.mockRestore();
    });
});
