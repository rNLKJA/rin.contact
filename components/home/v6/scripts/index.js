/**
 * Starts V6. Each script is a plain function that finds its own part of the
 * page, and the order matters: core makes window.V6, and app, the last one,
 * joins the parts up. Calling start() again clears up and starts afresh.
 */
import core from "./core";
import sound from "./sound";
import poster from "./poster";
import run from "./run";
import signal from "./signal";
import end from "./end";
import app from "./app";

/** @param {object} level what buildV6() in ../content.js returns as `level` */
export default function start(level) {
  core();
  window.V6.data = level;
  for (const script of [sound, poster, run, signal, end, app]) script();
}
