/**
 * Host half of the kingezana-3d bundle.
 *
 * The host contributes nothing: the sidebar entry, the 3D world and every
 * control live in the Web Client module (`client.js`), which is served from
 * this same package. This file exists because a bundle entry must name a host
 * module — see `dsh.bundle.patch` in package.json.
 */
export function apply() {}
