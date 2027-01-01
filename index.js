/**
 * dsh-font-studio — host side.
 *
 * Everything this plugin changes is visual and lives in the web client:
 * fonts and font sizes are theme preferences, not host configuration.
 * The empty apply keeps the package a valid bundle without adding
 * host services, routes, or agent tools.
 */
export const name = 'dsh-font-studio';

export function apply() {}
