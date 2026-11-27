---
name: Voltage Dark
colors:
  surface: '#16130a'
  surface-dim: '#16130a'
  surface-bright: '#3d392d'
  surface-container-lowest: '#110e05'
  surface-container-low: '#1e1b11'
  surface-container: '#231f15'
  surface-container-high: '#2d2a1f'
  surface-container-highest: '#383529'
  on-surface: '#eae2d1'
  on-surface-variant: '#cfc6ac'
  inverse-surface: '#eae2d1'
  inverse-on-surface: '#343025'
  outline: '#989079'
  outline-variant: '#4c4733'
  surface-tint: '#e8c41d'
  primary: '#fff6e2'
  on-primary: '#3a3000'
  primary-container: '#fdd835'
  on-primary-container: '#715e00'
  inverse-primary: '#705d00'
  secondary: '#c8c6c5'
  on-secondary: '#303030'
  secondary-container: '#474746'
  on-secondary-container: '#b7b5b4'
  tertiary: '#dffcff'
  on-tertiary: '#00363a'
  tertiary-container: '#11f1ff'
  on-tertiary-container: '#006a71'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffe16e'
  primary-fixed-dim: '#e8c41d'
  on-primary-fixed: '#221b00'
  on-primary-fixed-variant: '#544600'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#474746'
  tertiary-fixed: '#79f5ff'
  tertiary-fixed-dim: '#00dbe8'
  on-tertiary-fixed: '#002022'
  on-tertiary-fixed-variant: '#004f54'
  background: '#16130a'
  on-background: '#eae2d1'
  surface-variant: '#383529'
typography:
  display:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-margin: 40px
  gutter: 20px
---

## Brand & Style

The design system is engineered for efficiency, reliability, and precision, catering to the technical nature of electrical service management. It targets professionals who require quick data synthesis and seamless operational workflows. 

The aesthetic follows a **Corporate / Modern** style with a focus on high-utility card layouts. By avoiding pure black and opting for deep charcoal surfaces, the system reduces eye strain during long periods of use while maintaining a premium, "pro-tool" atmosphere. The interaction model is designed to feel responsive and heavy, emphasizing the stability of the platform.

## Colors

The palette is anchored by a high-visibility primary yellow, used exclusively for primary actions and critical highlights. The neutral palette shifts from a deep charcoal background to lighter gray surfaces to indicate hierarchy. 

Functional colors for status (Pending, Completed, Canceled) utilize muted, semi-transparent versions of standard success/error colors to ensure they don't compete with the primary brand yellow for the user's attention.

## Typography

This design system uses a dual-font strategy. **Manrope** is used for headlines to provide a modern, structural feel with its geometric proportions. **Inter** is utilized for all body text, tables, and labels to ensure maximum legibility at small sizes, which is critical for technical data management.

Clear weight distinctions are used to separate information layers: Bold for titles, Medium for emphasis/labels, and Regular for data entry and descriptive text.

## Layout & Spacing

The layout utilizes a **fixed grid** system (centered container) on large screens to maintain focus on the dashboard metrics. Content is organized within a 12-column grid.

A strict 4px spacing scale ensures rhythm and alignment across all components. Cards should typically utilize "lg" (24px) internal padding to provide the generous "professional" feel requested. Density can be increased to "md" (16px) specifically for data-heavy tables.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and **Subtle Borders**. 
- **Level 0 (Background):** Deepest charcoal, used for the main application canvas.
- **Level 1 (Cards/Containers):** A slightly lighter gray with a 1px border (#2C2C2C).
- **Level 2 (Modals/Popovers):** Higher contrast surfaces using a very subtle ambient shadow (0px 8px 24px rgba(0,0,0,0.4)) to separate from the main UI.

Interaction is communicated by shifting border brightness rather than dramatic shadow changes, keeping the interface clean and flat.

## Shapes

The shape language is consistently **Rounded** to soften the technical nature of the platform. 
- **Standard Cards & Inputs:** 12px (rounded-lg) for a modern, approachable feel.
- **Buttons:** 8px (rounded) to maintain a sense of precision.
- **Chips/Status Tags:** Fully pill-shaped for immediate distinction from interactive buttons.

## Components

### Buttons
- **Primary:** Solid brand yellow (#FDD835) with black text for maximum contrast.
- **Secondary:** Outlined with a 1.5px gray border and white text.
- **Ghost:** No background, white text; used for secondary navigation or "Cancel" actions.

### Input Fields
Inputs use a slightly darker fill than the card surfaces to create an "inset" feel. Borders should brighten significantly on focus (Primary Yellow). Ensure a minimum height of 48px for comfortable touch and click targets.

### Data Tables
Rows should have a subtle hover state (#252525) and use thin 1px horizontal dividers. Use the `label-caps` typography style for header cells to differentiate them from the row data.

### Cards
Cards are the primary container. They must feature a 1px subtle border. For metric cards, the numerical data should use the `display` font size to ensure immediate glanceability.

### Iconography
Icons must be 2px stroke-width, line-based. They should be monochromatic (muted gray) unless they represent a specific status or are part of an active primary action.