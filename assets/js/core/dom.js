// Tiny DOM helpers shared by all features.

/** All elements matching `selector` inside `root`, as a real array. */
export function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/** First element matching `selector`, or null. */
export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function byId(id) {
  return document.getElementById(id);
}

/** Create an element with an optional class name. */
export function create(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}
