/**
 * Host half of the dsh-model-deck bundle.
 *
 * The bundle exists only to carry the Client module: every pixel, every slot
 * registration and every credit read happens in `client.js`, which the browser
 * module table materializes. A Host `apply` that registered anything would run
 * in the Node process, where none of this UI exists.
 */
export function apply() {}
