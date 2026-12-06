# my-jira Design System

This document defines the visual language for the my-jira frontend. All screens use Tailwind CSS utility classes and Lucide React icons. The design is intentionally close to modern issue trackers: calm surfaces, a single indigo accent, compact data tables, and clear status signals.

## Color palette

| Role | Tailwind classes | Usage |
| --- | --- | --- |
| App background | bg-slate-50 | Page canvas behind cards |
| Surface | bg-white | Cards, panels, sidebar, tables |
| Border | border-slate-200 | Card outlines, dividers, table rows |
| Primary text | text-slate-900 | Headings, titles, values |
| Secondary text | text-slate-500 | Labels, metadata, helper copy |
| Accent | bg-indigo-600, hover:bg-indigo-700, active:bg-indigo-800 | Primary actions, active navigation, focus rings |
| Accent soft | bg-indigo-50, text-indigo-700 | Active sidebar item |
| Danger | bg-red-50, text-red-700, border-red-200 | Error alerts |

Status colors:

| Status | Classes |
| --- | --- |
| todo | bg-slate-100 text-slate-700 ring-slate-200 |
| in_progress | bg-blue-100 text-blue-700 ring-blue-200 |
| review | bg-amber-100 text-amber-800 ring-amber-200 |
| done | bg-emerald-100 text-emerald-700 ring-emerald-200 |

Priority colors:

| Priority | Classes |
| --- | --- |
| critical | bg-red-100 text-red-700 ring-red-200 |
| high | bg-orange-100 text-orange-700 ring-orange-200 |
| medium | bg-blue-100 text-blue-700 ring-blue-200 |
| low | bg-slate-100 text-slate-600 ring-slate-200 |

Badges always use `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset` plus the color classes above. A small dot inside the badge carries the same color family.

## Typography

The stack is Inter with system-ui as fallback, configured in `tailwind.config.js`.

| Level | Classes | Usage |
| --- | --- | --- |
| Page title | text-2xl font-bold tracking-tight text-slate-900 | Main page heading |
| Section title | text-lg font-semibold text-slate-900 | Card and panel headings |
| Subheading | text-sm font-semibold text-slate-900 | Attribute card headings |
| Body | text-sm text-slate-700 | Paragraphs and form values |
| Small | text-xs text-slate-500 | Metadata, timestamps, helper text |
| Overline | text-xs font-semibold uppercase tracking-wide text-slate-500 | Table headers, sidebar groups |

## Spacing and radius

- Page content uses `p-4 sm:p-6 lg:p-8` with `space-y-6` between sections.
- Cards use `rounded-xl border border-slate-200 bg-white shadow-sm`.
- Inputs and buttons use `rounded-lg`.
- Modals use `rounded-2xl shadow-2xl`.
- Inner spacing uses the standard Tailwind scale: `p-4`, `p-5`, `p-6`, `gap-2`, `gap-3`, `gap-4`, `gap-6`.
- The main content column is limited to `max-w-5xl` and centered with `mx-auto`.
- The sidebar has a fixed width of `w-64` (256px) on large screens.

## Buttons

Primary button:

```
inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60
```

Secondary button:

```
inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60
```

Ghost icon button:

```
inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
```

Every button defines hover, active, focus, and disabled states.

## Forms

Labels use `block text-sm font-medium text-slate-700`. Inputs, selects, and textareas use:

```
w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
```

Selects hide the native arrow with `appearance-none pr-10` and render a Lucide `ChevronDown` icon on the right. Textareas use `resize-y`.

## Feedback

- Loading uses skeleton blocks with `animate-pulse` and `bg-slate-200` shapes instead of plain text.
- Errors use a red alert card with an `AlertTriangle` icon, `role="alert"`, and the API error message.
- Empty states use a centered card with a Lucide icon, a short title, a description, and an optional action button.
- Success is communicated implicitly by updated data and history entries; no separate toast system is used.

## Layout

- Protected pages use a white sidebar with the logo, primary navigation, and a user block pinned to the bottom. The content area has a slim header with breadcrumbs and an optional Create issue action.
- Authentication pages use a full-screen gradient from slate-100 to indigo-100 with a centered white card and the logo above the form.
- Issue lists are rendered as compact tables on desktop and remain scrollable on narrow screens.
- The issue detail page uses a two-column grid: a wide editing and history column plus a 300px attribute panel.
- History is shown as a vertical timeline with colored dots and a connecting line.

## Icons

Only Lucide React icons are used. Icons are decorative unless they carry meaning, in which case they include an accessible label. Standard sizes are `h-4 w-4` in buttons and metadata, `h-5 w-5` in navigation and alerts, and `h-8 w-8` in empty states.

## Accessibility

- Interactive elements are native buttons, links, inputs, and selects.
- Icon-only buttons include `aria-label`.
- The modal uses `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`.
- Focus rings are visible on all interactive elements.
- Color is never the only signal: status and priority badges also include text labels.
