import { createRoot } from 'react-dom/client';
import type { BootstrapReactAppArgs } from './interface';

export async function bootstrapReactApp({ htmlSelector, app }: BootstrapReactAppArgs) {
  const htmlElement = document.querySelector(htmlSelector);

  if (!htmlElement) {
    throw new Error(`No HTML element found with selector: ${htmlSelector}`);
  }

  const root = createRoot(htmlElement);

  if (!root) {
    throw new Error('Failed to create root element');
  }

  root.render(app);
}
