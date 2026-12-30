/**
 * How wide a picture is drawn, for its `sizes`: the browser picks the copy
 * that covers it (lib/image-loader).
 */

/**
 * On a phone, asked for at about two thirds of the width it is drawn. A phone
 * has three dots to each of the page's, finer than the eye can tell, so two
 * are as sharp there as three, at about half the weight.
 */
export const onPhone = (vw: number) => `(max-width: 767px) ${Math.round(vw * 0.68)}vw`;

// A monitor with few dots to the point shows what the compression did to a
// copy, so it is asked for a quarter more than is drawn and scales it down.
const drawn = (width: (k: number) => string) => `(max-resolution: 1.5dppx) ${width(1.25)}, ${width(1)}`;

/** Part of the window's width, in hundredths. */
export const onScreen = (vw: number) => drawn((k) => Math.ceil(vw * k) + "vw");

/** Part of the page's column (globals.css, .page-col), from 0 to 1. */
export const ofColumn = (share: number) => drawn((k) => `calc(min(100vw - 80px, clamp(1120px, 80vw, 1320px)) * ${+(share * k).toFixed(3)})`);
