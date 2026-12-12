import WindoesApp from '../app-state.js';

/**
 * The product line that Desktop Properties and every About box show, built
 * from `product` in `simulator.config.js`. One line: the message box does not
 * break lines.
 *
 * @returns {string} For example 'Windoes, a Windows 98 SE style desktop in the browser. Version 4.10.2222 A'.
 */
export function productText() {
  const { name, description, version } = WindoesApp.config.product;
  return `${name}, ${description}. Version ${version}`;
}
