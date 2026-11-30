import { HtmlEditor } from '@motifx-community/ui';

// A stand-in for a real upload: a short delay, then the file itself as a `data:` address through FileReader.
const upload = (file: File) =>
  new Promise<string>((resolve, reject) => {
    setTimeout(() => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    }, 600);
  });

/** Pasted, dropped and picked images: through the app's upload, or not at all. */
export default function Images() {
  return (
    <>
      <HtmlEditor label="With uploadImage" uploadImage={upload} minHeight="6rem" placeholder="Paste or drop an image here." />
      <HtmlEditor label="No data images" dataImages={false} minHeight="6rem" placeholder="Without uploadImage and with dataImages off, a pasted image is not kept." />
    </>
  );
}
