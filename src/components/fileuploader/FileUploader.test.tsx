import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { FileUploader } from './FileUploader';
import type { UploadItem } from './upload-item';

const hosts: Component[] = [];

afterEach(async () => {
    vi.unstubAllGlobals();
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
    for (let i = 0; i < 4; i++) await tick();
}

const file = (name: string, size: number, type = 'text/plain') => new File([new Uint8Array(size)], name, { type });
const rows = (u: FileUploader) => Array.from(u.element.querySelectorAll<HTMLElement>('.mx-file-uploader__item'));

/** Takes the place of the browser's request: each one sent is kept, and the test answers it. */
class Sent extends EventTarget {
    static all: Sent[] = [];
    upload = new EventTarget();
    status = 0;
    statusText = '';
    responseText = '';
    method = '';
    url = '';
    headers: Record<string, string> = {};
    form!: FormData;
    open(method: string, url: string) {
        this.method = method;
        this.url = url;
    }
    setRequestHeader(name: string, value: string) {
        this.headers[name] = value;
    }
    send(form: FormData) {
        this.form = form;
        Sent.all.push(this);
    }
    abort() {
        this.dispatchEvent(new Event('abort'));
    }
    sent(loaded: number, total: number) {
        this.upload.dispatchEvent(new ProgressEvent('progress', { lengthComputable: true, loaded, total }));
    }
    answer(text: string, status = 200) {
        this.status = status;
        this.responseText = text;
        this.dispatchEvent(new Event('load'));
    }
}

/** Has the uploader's requests kept in the list returned. */
function requests(): Sent[] {
    Sent.all = [];
    vi.stubGlobal('XMLHttpRequest', Sent);
    return Sent.all;
}

describe('FileUploader', () => {
    it('takes files within its limits, lists the refused ones with the reason, and gives the value back through x-model', async () => {
        const s = reactive({ files: [] as readonly File[] });
        let up!: FileUploader;
        page(<FileUploader ref={(u: FileUploader) => (up = u)} label="Attachments" accept=".pdf,image/*" maxFileSize={1000} maxFiles={2} x-model={() => s.files} />);
        await settle();
        expect(up.uploadParts.selectPart.element.textContent).toContain(enStrings.fileSelect);
        const notes = file('notes.txt', 10);
        const big = file('big.pdf', 5000, 'application/pdf');
        const a = file('a.pdf', 100, 'application/pdf');
        const b = file('b.png', 100, 'image/png');
        const c = file('c.png', 100, 'image/png');
        up.addFiles([notes, big, a, b, c]);
        await settle();
        expect(s.files).toEqual([a, b]);
        expect(up.items.map(i => `${i.file.name}:${i.status}`)).toEqual(['a.pdf:ready', 'b.png:ready', 'notes.txt:invalid', 'big.pdf:invalid', 'c.png:invalid']);
        expect(up.items[2].message).toBe('notes.txt is not a file type allowed here.');
        expect(up.items[3].message).toContain('big.pdf is larger than');
        expect(up.items[4].message).toBe('At most 2 files.');
        expect(rows(up).map(r => r.dataset.status)).toEqual(['ready', 'ready', 'invalid', 'invalid', 'invalid']);
        expect(rows(up)[0].querySelector('.mx-file-uploader__size')!.textContent).toBe('100 byte');
        up.remove(up.items[0]);
        await settle();
        expect(s.files).toEqual([b]);
        expect(rows(up).length).toBe(4);
    });

    it('uploads with your own function as files come: progress, done, failure, retry, abort', async () => {
        const told: string[] = [];
        let fail = true;
        let release: ((value: unknown) => void) | null = null;
        const up = new FileUploader({
            upload: (f, report, signal) =>
                new Promise((resolve, reject) => {
                    report(0.5);
                    if (fail) {
                        reject(new Error('Server says no'));
                        return;
                    }
                    release = resolve;
                    signal.addEventListener('abort', () => reject(new Error('stopped')));
                }),
            onUploadStarted: e => told.push(`start:${e.file.name}`),
            onProgress: e => told.push(`progress:${e.item.progress}`),
            onUploaded: e => told.push(`done:${String(e.item.response)}`),
            onUploadError: e => told.push(`error:${e.item.message}`),
            onUploadAborted: e => told.push(`aborted:${e.file.name}`)
        });
        page(up);
        await settle();
        expect(up.uploadMode).toBe('instant');
        const doc = file('doc.txt', 10);
        up.addFiles([doc]);
        await settle();
        expect(up.items[0].status).toBe('error');
        expect(rows(up)[0].querySelector('.mx-file-uploader__state')!.textContent).toBe('Server says no');
        fail = false;
        void up.upload(up.items[0]);
        await settle();
        expect(up.items[0].status).toBe('uploading');
        expect(up.isUploading).toBe(true);
        up.abort();
        await settle();
        expect(up.items[0].status).toBe('aborted');
        void up.upload(up.items[0]);
        await settle();
        release!('ok');
        await settle();
        expect(up.items[0].status).toBe('done');
        expect(told).toEqual(['start:doc.txt', 'progress:0.5', 'error:Server says no', 'start:doc.txt', 'progress:0.5', 'aborted:doc.txt', 'start:doc.txt', 'progress:0.5', 'done:ok']);
    });

    it('waits for the Upload button or for code, keeps one file when not multiple, and says its texts in the kit language', async () => {
        const up = new FileUploader({ multiple: false, uploadUrl: '/files', uploadMode: 'button' });
        page(up);
        await settle();
        expect(up.uploadParts.selectPart.element.textContent).toContain(enStrings.fileSelectOne);
        expect(up.uploadParts.uploadPart.element.hidden).toBe(false);
        expect(up.uploadParts.uploadPart.element.textContent).toBe(enStrings.fileUpload);
        up.addFiles([file('one.txt', 1)]);
        up.addFiles([file('two.txt', 1)]);
        await settle();
        expect(up.value.map(f => f.name)).toEqual(['two.txt']);
        expect(up.items[0].status).toBe('ready');
        await uiLocale.use('tr');
        expect(up.uploadParts.uploadPart.element.textContent).not.toBe(enStrings.fileUpload);
        up.uploadMode = 'manual';
        expect(up.uploadParts.uploadPart.element.isConnected).toBe(false);
    });

    it('is required like any field, and takes files given as a value', async () => {
        const given = file('given.txt', 3);
        const up = new FileUploader({ required: true });
        page(up);
        await settle();
        expect(await up.validate()).toBe(false);
        up.value = [given];
        await settle();
        expect(up.items.map((i: UploadItem) => i.file)).toEqual([given]);
        expect(await up.validate()).toBe(true);
        up.clear();
        expect(up.items.length).toBe(0);
        expect(up.value).toEqual([]);
    });

    it('sends a file with POST in the field `file`, or with its own method, field and headers as they are at that moment', async () => {
        const sent = requests();
        const s = reactive({ method: 'PUT', field: 'document', headers: { 'X-Token': 'one' } as Record<string, string> });
        const plain = new FileUploader({ uploadUrl: '/files' });
        const own = new FileUploader({ uploadUrl: '/files', uploadMethod: () => s.method, uploadField: () => s.field, uploadHeaders: () => s.headers });
        page(plain, own);
        await settle();
        const a = file('a.txt', 3);
        plain.addFiles([a]);
        own.addFiles([a]);
        expect(sent.map(r => [r.method, r.url, [...r.form.keys()].join(), (r.form.values().next().value as File).name, r.headers])).toEqual([
            ['POST', '/files', 'file', 'a.txt', {}],
            ['PUT', '/files', 'document', 'a.txt', { 'X-Token': 'one' }]
        ]);
        s.method = 'PATCH';
        s.field = 'attachment';
        s.headers = { 'X-Token': 'two' };
        await settle();
        own.addFiles([file('b.txt', 3)]);
        expect([sent[2].method, [...sent[2].form.keys()], sent[2].headers]).toEqual(['PATCH', ['attachment'], { 'X-Token': 'two' }]);
        sent[2].answer('{"id":7}');
        await settle();
        expect(own.items[1].response).toEqual({ id: 7 });
    });

    it('sends chunks one after the other, and the progress is that of the file, without what the form adds', async () => {
        const sent = requests();
        const progress: number[] = [];
        const up = new FileUploader({ uploadUrl: '/files', chunkSize: 100, uploadField: 'part', onProgress: e => progress.push(e.item.progress) });
        page(up);
        await settle();
        up.addFiles([file('a.txt', 200)]);
        expect(sent.length).toBe(1);
        // The form's own text goes with the bytes of the chunk: 100 of the file in 400 sent.
        sent[0].sent(200, 400);
        sent[0].sent(400, 400);
        sent[0].answer('');
        await settle();
        expect(sent.map(r => [r.headers['Content-Range'], (r.form.get('part') as File).size, r.form.get('chunkIndex'), r.form.get('chunkCount')])).toEqual([
            ['bytes 0-99/200', 100, '0', '2'],
            ['bytes 100-199/200', 100, '1', '2']
        ]);
        sent[1].sent(400, 400);
        expect(progress).toEqual([0.25, 0.5, 1]);
        sent[1].answer('last');
        await settle();
        expect([up.items[0].status, up.items[0].response]).toEqual(['done', 'last']);
    });

    it('refuses a file under minFileSize with the reason; one of just that size is taken', async () => {
        const s = reactive({ least: 1000 as number | null });
        const up = new FileUploader({ minFileSize: () => s.least });
        page(up);
        await settle();
        up.addFiles([file('small.txt', 999), file('enough.txt', 1000)]);
        expect(up.value.map(f => f.name)).toEqual(['enough.txt']);
        expect(up.items[1].message).toBe('small.txt is smaller than 1 kB.');
        s.least = null;
        await settle();
        up.addFiles([file('empty.txt', 0)]);
        expect(up.value.map(f => f.name)).toEqual(['enough.txt', 'empty.txt']);
    });

    it('shows its own texts while they are given, and the kit texts again without them', async () => {
        const s = reactive({ select: 'Browse', drop: 'or drag them here', upload: 'Send' });
        const up = new FileUploader({ uploadMode: 'button', selectText: () => s.select, dropText: () => s.drop, uploadText: () => s.upload });
        page(up);
        await settle();
        const texts = () => [up.uploadParts.selectPart, up.uploadParts.dropPart, up.uploadParts.uploadPart].map(p => p.element.textContent);
        expect(texts()).toEqual(['Browse', 'or drag them here', 'Send']);
        s.select = 'Attach';
        s.upload = '';
        up.dropText = '';
        await settle();
        expect(texts()).toEqual(['Attach', enStrings.fileDrop, enStrings.fileUpload]);
    });

    it('lists its files only with showFileList: hidden, they are still taken and uploaded, and shown again as they stand', async () => {
        const s = reactive({ list: false });
        const up = new FileUploader({ showFileList: () => s.list, upload: async () => 'ok' });
        page(up);
        await settle();
        up.addFiles([file('a.txt', 3)]);
        await settle();
        expect([up.value.length, up.items[0].status, rows(up).length]).toEqual([1, 'done', 0]);
        s.list = true;
        await settle();
        expect(rows(up).map(r => r.dataset.status)).toEqual(['done']);
        up.showFileList = false;
        expect(rows(up).length).toBe(0);
    });

    it('tells onFileRemoved once, after the file left the value, for a refused file too', async () => {
        const told: string[] = [];
        const up = new FileUploader({ accept: '.txt', onFileRemoved: e => told.push(`${e.file.name}:${e.item.status}:${e.source.value.length}`) });
        page(up);
        await settle();
        up.addFiles([file('a.txt', 3), file('b.pdf', 3)]);
        await settle();
        const [taken, refused] = [...up.items];
        rows(up)[0].querySelector<HTMLButtonElement>('.mx-file-uploader__action')!.click();
        await new Promise(done => setTimeout(done, 0));
        expect(told).toEqual(['a.txt:ready:0']);
        up.remove(refused);
        up.remove(taken);
        expect(told).toEqual(['a.txt:ready:0', 'b.pdf:invalid:0']);
    });

    it('tells onFileRemoved for the files clear() takes, and for the one replaced where one is allowed', async () => {
        const told: string[] = [];
        const up = new FileUploader({ multiple: false, onFileRemoved: e => told.push(`${e.file.name}:${e.source.value.map(f => f.name)}`) });
        page(up);
        await settle();
        up.addFiles([file('a.txt', 3)]);
        expect(told).toEqual([]);
        up.addFiles([file('b.txt', 3)]);
        expect(told).toEqual(['a.txt:b.txt']);
        up.clear();
        expect(told).toEqual(['a.txt:b.txt', 'b.txt:']);
    });

    it('takes the remove buttons of its files away while it is read-only, and gives them back', async () => {
        const up = new FileUploader({});
        page(up);
        await settle();
        up.addFiles([file('a.txt', 3)]);
        await settle();
        const actions = () => rows(up)[0].querySelectorAll('.mx-file-uploader__action').length;
        expect(actions()).toBe(1);
        up.readOnly = true;
        await settle();
        expect(actions()).toBe(0);
        up.readOnly = false;
        await settle();
        expect(actions()).toBe(1);
    });
});
