import { describe, expect, it } from 'vitest';
import {
  fontName,
  readAttributeColor,
  readBackground,
  readBorder,
  readColor,
  readFont,
  readFontShorthand,
  readFontTagSize,
  readLength,
  readPadding,
  readSize,
  readVerticalAlign,
  writeBorder,
  writeColor,
  writePadding
} from './style-values';

// The values of the text styles are read from HTML anyone may have written and go back out in a `style` attribute:
// what these functions return is all that can reach it.

describe('readColor', () => {
  it('reads every hex form as six digits, or eight with an alpha', () => {
    expect(readColor('#F00')).toBe('#ff0000');
    expect(readColor('#ff0000')).toBe('#ff0000');
    expect(readColor(' #1F497D ')).toBe('#1f497d');
    expect(readColor('#f008')).toBe('#ff000088');
    expect(readColor('#ff000080')).toBe('#ff000080');
    expect(readColor('#ff0000ff')).toBe('#ff0000');
  });

  it('takes six bare hex digits from an old attribute only: in a style they are a word', () => {
    expect(readAttributeColor('ff0000')).toBe('#ff0000');
    expect(readAttributeColor('#00F')).toBe('#0000ff');
    expect(readAttributeColor('Navy')).toBe('#000080');
    expect(readAttributeColor('zzzzzz')).toBeNull();
    expect(readColor('ff0000')).toBeNull();
    expect(readColor('decade')).toBeNull();
  });

  it('reads rgb() and rgba(), with commas or spaces, numbers or percentages', () => {
    expect(readColor('rgb(255, 0, 0)')).toBe('#ff0000');
    expect(readColor('RGB(34,34,34)')).toBe('#222222');
    expect(readColor('rgb(255 128 0)')).toBe('#ff8000');
    expect(readColor('rgb(100%, 50%, 0%)')).toBe('#ff8000');
    expect(readColor('rgba(0, 0, 0, 0.5)')).toBe('#00000080');
    expect(readColor('rgb(0 0 0 / 50%)')).toBe('#00000080');
    expect(readColor('rgba(10, 20, 30, 1)')).toBe('#0a141e');
    expect(readColor('rgb(300, -5, 12.6)')).toBe('#ff000d');
  });

  it('reads hsl() and hsla()', () => {
    expect(readColor('hsl(0, 100%, 50%)')).toBe('#ff0000');
    expect(readColor('hsl(120deg 100% 25%)')).toBe('#008000');
    expect(readColor('hsl(240, 100%, 50%)')).toBe('#0000ff');
    expect(readColor('hsla(0, 0%, 50%, 0.5)')).toBe('#80808080');
    expect(readColor('hsl(-120, 100%, 50%)')).toBe('#0000ff');
  });

  it('reads the color names of CSS', () => {
    expect(readColor('red')).toBe('#ff0000');
    expect(readColor('Yellow')).toBe('#ffff00');
    expect(readColor('rebeccapurple')).toBe('#663399');
    expect(readColor('lightgoldenrodyellow')).toBe('#fafad2');
    expect(readColor('grey')).toBe(readColor('gray'));
    expect(readColor('darkslategrey')).toBe('#2f4f4f');
  });

  it('gives nothing for a color that shows nothing', () => {
    for (const value of ['transparent', '#0000', '#00000000', 'rgba(1, 2, 3, 0)', 'hsla(0, 0%, 0%, 0)']) expect(readColor(value), value).toBeNull();
  });

  it('gives nothing for what is not a color it knows, and never passes text through', () => {
    for (const value of [
      '',
      'inherit',
      'currentcolor',
      'windowtext',
      'var(--x)',
      'color(display-p3 1 0 0)',
      'oklch(0.7 0.1 30)',
      'url(javascript:alert(1))',
      'expression(alert(1))',
      'red; background: url(x)',
      'red"onmouseover="alert(1)',
      '#ff0000;',
      '#gggggg',
      '#12345',
      'rgb(1, 2)',
      'rgb(1, 2, 3, 4, 5)',
      'rgb(a, b, c)',
      'rgb(calc(1), 2, 3)',
      'rgb(1 2 3 / 0.5 / 0.5)',
      'hsl(0, 1, 1)',
      'reddish',
      'x'.repeat(100),
    ])
      expect(readColor(value), value).toBeNull();
  });
});

describe('writeColor', () => {
  it('writes a color every reader of HTML takes: six digits, or rgba() for one with an alpha', () => {
    expect(writeColor('#ff0000')).toBe('#ff0000');
    expect(writeColor('#00000080')).toBe('rgba(0, 0, 0, 0.5)');
    expect(writeColor('#0a141e40')).toBe('rgba(10, 20, 30, 0.25)');
    expect(readColor(writeColor('#00000080'))).toBe('#00000080');
  });
});

describe('readFont', () => {
  it('keeps a list of family names, quoting a name of several words', () => {
    expect(readFont('Arial')).toBe('Arial');
    expect(readFont('Arial, Helvetica, sans-serif')).toBe('Arial, Helvetica, sans-serif');
    expect(readFont('"Times New Roman", Times, serif')).toBe("'Times New Roman', Times, serif");
    expect(readFont("'Segoe UI',Tahoma,  Geneva ,Verdana,SANS-SERIF")).toBe("'Segoe UI', Tahoma, Geneva, Verdana, sans-serif");
    expect(readFont('Calibri,sans-serif')).toBe('Calibri, sans-serif');
    expect(readFont('-apple-system, BlinkMacSystemFont, system-ui')).toBe("'-apple-system', BlinkMacSystemFont, system-ui");
    expect(readFont('ＭＳ ゴシック, monospace')).toBe("'ＭＳ ゴシック', monospace");
    expect(readFont('Arial, Arial')).toBe('Arial');
  });

  it('leaves out a name that holds anything but letters, digits, spaces and a few marks', () => {
    expect(readFont('Arial; color: red')).toBeNull();
    expect(readFont('x, url(javascript:alert(1))')).toBe('x');
    expect(readFont('"a\\"}body{display:none}"')).toBeNull();
    expect(readFont('expression(alert(1))')).toBeNull();
    expect(readFont("Arial', x")).toBe('x');
    expect(readFont('a<b>c')).toBeNull();
    expect(readFont('inherit')).toBeNull();
    expect(readFont('')).toBeNull();
    expect(readFont('x'.repeat(65))).toBeNull();
    expect(readFont('x'.repeat(600))).toBeNull();
  });

  it('keeps eight names at most', () => {
    expect(readFont('a, b, c, d, e, f, g, h, i, j')).toBe('a, b, c, d, e, f, g, h');
  });

  it('names a list by its first family', () => {
    expect(fontName("'Times New Roman', Times, serif")).toBe('Times New Roman');
    expect(fontName('Arial, sans-serif')).toBe('Arial');
  });
});

describe('readSize', () => {
  it('keeps a size with a unit the document knows, and the sizes CSS names', () => {
    expect(readSize('12pt')).toBe('12pt');
    expect(readSize('13.5PT')).toBe('13.5pt');
    expect(readSize(' 16px ')).toBe('16px');
    expect(readSize('1.25em')).toBe('1.25em');
    expect(readSize('0.875rem')).toBe('0.88rem');
    expect(readSize('120%')).toBe('120%');
    expect(readSize('.5em')).toBe('0.5em');
    expect(readSize('x-large')).toBe('x-large');
    expect(readSize('Smaller')).toBe('smaller');
  });

  it('gives nothing for no size, a size beyond use, and anything else', () => {
    for (const value of ['0', '0px', '0pt', '-2px', '12', 'px', '1001px', '751pt', '61em', '6001%', '12vw', '1cm', 'calc(1px + 2px)', '12px;color:red', 'inherit', 'huge', '1e3px', ''])
      expect(readSize(value), value).toBeNull();
  });
});

describe('readFontTagSize', () => {
  it('turns the seven sizes of a font tag, and the steps from the third, into points', () => {
    expect(['1', '2', '3', '4', '5', '6', '7'].map(readFontTagSize)).toEqual(['7.5pt', '10pt', '12pt', '13.5pt', '18pt', '24pt', '36pt']);
    expect(readFontTagSize('+1')).toBe('13.5pt');
    expect(readFontTagSize('-1')).toBe('10pt');
    expect(readFontTagSize('+9')).toBe('36pt');
    expect(readFontTagSize('-9')).toBe('7.5pt');
    expect(readFontTagSize('0')).toBe('7.5pt');
    expect(readFontTagSize('12px')).toBeNull();
    expect(readFontTagSize('')).toBeNull();
  });
});

describe('readBackground', () => {
  it('takes the color of a background shorthand and drops the rest', () => {
    expect(readBackground('yellow')).toBe('#ffff00');
    expect(readBackground('#FFFF00')).toBe('#ffff00');
    expect(readBackground('none repeat scroll 0% 0% rgb(255, 255, 0)')).toBe('#ffff00');
    expect(readBackground('url(https://example.com/a.png) no-repeat #eeeeee')).toBe('#eeeeee');
    expect(readBackground('url(javascript:alert(1))')).toBeNull();
    expect(readBackground('linear-gradient(red, blue)')).toBeNull();
    expect(readBackground('none')).toBeNull();
    expect(readBackground('transparent')).toBeNull();
  });
});

describe('readFontShorthand', () => {
  it('takes the size, the family, the weight and the slant of a font shorthand', () => {
    expect(readFontShorthand('12px Arial')).toEqual({ size: '12px', font: 'Arial', bold: false, italic: false });
    expect(readFontShorthand('italic bold 12px/30px Georgia, serif')).toEqual({ size: '12px', font: 'Georgia, serif', bold: true, italic: true });
    expect(readFontShorthand('normal normal 10pt / 1.5 "Segoe UI", sans-serif')).toEqual({ size: '10pt', font: "'Segoe UI', sans-serif", bold: false, italic: false });
    expect(readFontShorthand('small-caps 600 large /1.2 Verdana')).toEqual({ size: 'large', font: 'Verdana', bold: true, italic: false });
    expect(readFontShorthand('oblique 400 13px')).toEqual({ size: '13px', font: null, bold: false, italic: true });
  });

  it('gives nothing for a shorthand with no size', () => {
    const nothing = { size: null, font: null, bold: false, italic: false };
    expect(readFontShorthand('caption')).toEqual(nothing);
    expect(readFontShorthand('inherit')).toEqual(nothing);
    expect(readFontShorthand('bold Arial')).toEqual(nothing);
  });
});

describe('the lengths, borders and paddings of tables and cells', () => {
  it('reads a length with its unit, a bare number of an attribute as pixels, a percent where allowed', () => {
    expect(readLength('600px')).toBe('600px');
    expect(readLength(' 155.80pt ')).toBe('155.8pt');
    expect(readLength('.5CM')).toBe('0.5cm');
    expect(readLength('0')).toBe('0');
    expect(readLength('0px')).toBe('0');
    expect(readLength('600')).toBeNull();
    expect(readLength('600', { bare: true })).toBe('600px');
    expect(readLength('50%')).toBeNull();
    expect(readLength('50%', { percent: true })).toBe('50%');
  });

  it('gives nothing for a length it cannot keep', () => {
    for (const value of ['-5px', 'auto', '10vw', 'calc(100% - 10px)', '1e3px', '99999px', 'expression(alert(1))', '10px;color:red', '']) expect(readLength(value, { percent: true, bare: true })).toBeNull();
  });

  it('reads a padding of one to four lengths as four, and writes it as few as say the same', () => {
    expect(readPadding('8px')).toBe('8px 8px 8px 8px');
    expect(readPadding('20px 0')).toBe('20px 0 20px 0');
    expect(readPadding('0 30px 20px')).toBe('0 30px 20px 30px');
    expect(readPadding('0cm 5.4pt 0cm 5.4pt')).toBe('0 5.4pt 0 5.4pt');
    expect(readPadding('1px 2px 3px 4px 5px')).toBeNull();
    expect(readPadding('1px auto')).toBeNull();
    expect(writePadding('8px 8px 8px 8px')).toBe('8px');
    expect(writePadding('20px 0 20px 0')).toBe('20px 0');
    expect(writePadding('0 30px 20px 30px')).toBe('0 30px 20px');
    expect(writePadding('1px 2px 3px 4px')).toBe('1px 2px 3px 4px');
  });

  it('reads a border in any order as width, style and color, and none for one that draws nothing', () => {
    expect(readBorder('1px solid #DDD')).toBe('1px solid #dddddd');
    expect(readBorder('solid windowtext 1.0pt')).toBe('1pt solid');
    expect(readBorder('#ccc dashed')).toBe('dashed #cccccc');
    expect(readBorder('thick double rgb(255, 0, 0)')).toBe('thick double #ff0000');
    expect(readBorder('none')).toBe('none');
    expect(readBorder('0')).toBe('none');
    expect(readBorder('1px #ccc')).toBe('none');
    expect(readBorder('0 solid red')).toBe('none');
    expect(readBorder('')).toBeNull();
  });

  it('keeps nothing of a border it does not understand', () => {
    expect(readBorder('1px solid url(javascript:alert(1))')).toBe('1px solid');
    expect(readBorder('1px solid red; background: url(x)')).toBe('1px solid');
    expect(readBorder('expression(alert(1)) solid')).toBe('solid');
  });

  it('writes a border color as every mail reader takes it', () => {
    expect(writeBorder('1px solid #ff000080')).toBe('1px solid rgba(255, 0, 0, 0.5)');
    expect(writeBorder('2px dashed')).toBe('2px dashed');
  });

  it('reads where a cell holds its content from top to bottom', () => {
    expect(readVerticalAlign(' Top ')).toBe('top');
    expect(readVerticalAlign('middle')).toBe('middle');
    expect(readVerticalAlign('baseline')).toBeNull();
  });
});
