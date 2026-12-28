export interface NavItem {
  href: string;
  title: string;
  description: string;
}

export const nav: NavItem[] = [
  {
    href: '/components/actions',
    title: 'Actions',
    description: 'Buttons, badges, toggles, tooltips and keyboard hints.',
  },
  {
    href: '/components/forms',
    title: 'Forms',
    description: 'Inputs, selection controls, date pickers and validated inputs.',
  },
  {
    href: '/components/overlays',
    title: 'Overlays',
    description: 'Dialogs, sheets, drawers, menus, command palette and toasts.',
  },
  {
    href: '/components/data-display',
    title: 'Data display',
    description: 'Cards, tables, charts, avatars, progress and loading states.',
  },
  {
    href: '/components/navigation-layout',
    title: 'Navigation & layout',
    description: 'Breadcrumbs, pagination, tabs, stepper, page scaffolding and logos.',
  },
  {
    href: '/utilities',
    title: 'Utilities',
    description: 'Validators, helpers, persisted state, hooks and type guards.',
  },
];
