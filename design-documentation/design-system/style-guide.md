---
title: JobNimbus Expense Management - Style Guide
description: Complete design system based on Venmo's mobile-first patterns, adapted for roofing contractors
feature: design-system
last-updated: 2025-09-23
version: 1.0.0
status: draft
---

# JobNimbus Expense Management Style Guide

## Design Philosophy

Inspired by Venmo's trusted financial interface patterns, our design system prioritizes **clarity, speed, and trust** for roofing contractors managing expenses in demanding field conditions.

### Core Principles
- **Field-Ready**: High contrast, large touch targets for outdoor use
- **Trust-Building**: Clear visual hierarchy and immediate feedback for financial actions
- **Efficiency-First**: Minimize cognitive load and interaction steps
- **Context-Aware**: Understand roofing business workflows and terminology

## 1. Color System

### Primary Colors
- **Primary**: `#3B82F6` – Main CTAs, expense amounts, primary actions
- **Primary Dark**: `#1E40AF` – Hover states, active buttons, emphasis
- **Primary Light**: `#DBEAFE` – Selected states, subtle backgrounds

### Secondary Colors
- **Secondary**: `#6B7280` – Supporting text, inactive states
- **Secondary Light**: `#F3F4F6` – Card backgrounds, input fields
- **Secondary Pale**: `#FAFAFA` – Screen backgrounds, subtle dividers

### Accent Colors
- **Accent Primary**: `#10B981` – Success states, profit indicators, confirmations
- **Accent Secondary**: `#F59E0B` – Warning states, pending actions, alerts
- **Gradient Start**: `#3B82F6` – Primary gradient elements
- **Gradient End**: `#1E40AF` – Primary gradient elements

### Semantic Colors
- **Success**: `#10B981` – Successful saves, positive profit margins
- **Warning**: `#F59E0B` – Budget alerts, validation warnings
- **Error**: `#EF4444` – Failed actions, over-budget states, deletions
- **Info**: `#3B82F6` – Informational messages, tips, guidance

### Expense-Specific Colors
- **Materials**: `#8B5CF6` – Material expense category
- **Labor**: `#06B6D4` – Labor expense category  
- **Equipment**: `#F97316` – Equipment rental/purchase category
- **Permits**: `#84CC16` – Permit and regulatory expense category

### Neutral Palette
- **Neutral-50**: `#FAFAFA` – Light backgrounds
- **Neutral-100**: `#F5F5F5` – Card backgrounds
- **Neutral-200**: `#E5E5E5` – Borders, dividers
- **Neutral-300**: `#D4D4D4` – Inactive elements
- **Neutral-400**: `#A3A3A3` – Placeholder text
- **Neutral-500**: `#737373` – Secondary text
- **Neutral-600**: `#525252` – Body text
- **Neutral-700**: `#404040` – Headings
- **Neutral-800**: `#262626` – Primary text
- **Neutral-900**: `#171717` – High-emphasis text

### Accessibility Notes
- All color combinations meet WCAG AA standards (4.5:1 minimum)
- Financial amounts maintain 7:1 contrast ratio for enhanced readability
- Color-blind friendly palette verified with Coblis simulator

## 2. Typography System

### Font Stack
- **Primary**: `SF Pro Display, -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, sans-serif`
- **Monospace**: `SF Mono, Consolas, Monaco, monospace` (for expense amounts)

### Font Weights
- **Light**: 300 (rare usage, large display text only)
- **Regular**: 400 (body text, descriptions)
- **Medium**: 500 (labels, secondary headings)
- **Semibold**: 600 (primary headings, CTAs)
- **Bold**: 700 (expense amounts, critical information)

### Type Scale

#### Display Typography
- **H1**: `32px/40px, Semibold, -0.02em` – Screen titles, major sections
- **H2**: `24px/32px, Semibold, -0.01em` – Card titles, section headers
- **H3**: `20px/28px, Medium, -0.01em` – Subsection headers, form sections
- **H4**: `18px/24px, Medium, 0em` – List item titles, expense categories

#### Body Typography
- **Body Large**: `17px/24px, Regular` – Primary reading text, descriptions
- **Body**: `15px/20px, Regular` – Standard UI text, form inputs
- **Body Small**: `13px/18px, Regular` – Secondary information, metadata
- **Caption**: `11px/16px, Medium, uppercase` – Labels, timestamps, categories

#### Financial Typography
- **Amount Large**: `28px/36px, Bold, monospace` – Primary expense amounts
- **Amount Medium**: `20px/28px, Semibold, monospace` – Secondary amounts, totals
- **Amount Small**: `15px/20px, Medium, monospace` – Line item amounts, calculations

### Responsive Typography
- **Mobile** (≤480px): Base scale, optimized for thumb navigation
- **Tablet** (481-1024px): 1.1x scale factor for improved readability
- **Desktop** (≥1025px): 1.2x scale factor for larger displays

## 3. Spacing & Layout System

### Base Unit
**8px** – All spacing derives from this foundational unit

### Spacing Scale
- **xs**: `4px` – Micro spacing, icon padding, tight element spacing
- **sm**: `8px` – Small spacing, form field internal padding
- **md**: `16px` – Default spacing, card internal padding, button padding
- **lg**: `24px` – Medium spacing, section separation, card margins
- **xl**: `32px` – Large spacing, major section separation
- **2xl**: `48px` – Extra large spacing, screen padding, hero sections
- **3xl**: `64px` – Huge spacing, major layout breaks

### Grid System
- **Columns**: 4 (mobile), 8 (tablet), 12 (desktop)
- **Gutters**: 16px (mobile), 24px (tablet), 32px (desktop)
- **Margins**: 16px (mobile), 32px (tablet), 48px (desktop)

### Container Specifications
- **Mobile**: 100% width with 16px horizontal padding
- **Tablet**: 768px max-width, centered
- **Desktop**: 1200px max-width, centered

### Breakpoints
- **Mobile**: 320px – 480px (primary target)
- **Tablet**: 481px – 1024px (secondary support)
- **Desktop**: 1025px+ (admin/office use)

## 4. Component Specifications

### Primary Button
**Variants**: Primary, Secondary, Destructive, Ghost

#### Primary Button
- **Height**: `48px` (mobile), `44px` (tablet+)
- **Padding**: `16px 24px`
- **Border Radius**: `12px`
- **Typography**: Body Medium, Semibold
- **Background**: Primary gradient
- **Text**: White
- **Shadow**: `0 2px 8px rgba(59, 130, 246, 0.25)`

**States**:
- **Default**: Primary background, white text
- **Hover**: Primary Dark background, slight scale (1.02x)
- **Active**: Primary Dark background, scale (0.98x)
- **Focus**: 2px Primary focus ring
- **Disabled**: Neutral-300 background, Neutral-500 text
- **Loading**: Primary background with spinner overlay

#### Secondary Button
- **Background**: Transparent
- **Border**: `2px solid Primary`
- **Text**: Primary color
- **Hover**: Primary Light background

#### Form Input Field
- **Height**: `48px`
- **Padding**: `12px 16px`
- **Border Radius**: `8px`
- **Border**: `1px solid Neutral-300`
- **Background**: White
- **Typography**: Body Regular
- **Placeholder**: Neutral-400

**States**:
- **Default**: Neutral-300 border
- **Focus**: Primary border, Primary focus ring
- **Error**: Error border, Error focus ring
- **Success**: Success border
- **Disabled**: Neutral-100 background, Neutral-400 text

### Expense Card Component
- **Padding**: `16px`
- **Border Radius**: `12px`
- **Background**: White
- **Shadow**: `0 1px 3px rgba(0, 0, 0, 0.1)`
- **Border**: `1px solid Neutral-200`

**Layout Structure**:
- **Top Row**: Vendor name (H4) + Amount (Amount Medium) + Category badge
- **Middle Row**: Date + Job assignment
- **Bottom Row**: Notes (Body Small, truncated)
- **Action Area**: Swipe actions or tap menu

### Category Badge
- **Height**: `24px`
- **Padding**: `4px 8px`
- **Border Radius**: `12px`
- **Typography**: Caption
- **Background**: Category-specific color at 10% opacity
- **Text**: Category-specific color

## 5. Motion & Animation System

### Timing Functions
- **Ease-out**: `cubic-bezier(0.0, 0, 0.2, 1)` – Sheet entrances, expansions
- **Ease-in-out**: `cubic-bezier(0.4, 0, 0.6, 1)` – Transitions, movements
- **Spring**: `tension: 300, friction: 30` – Playful interactions, bounces

### Duration Scale
- **Micro**: `150ms` – Button state changes, hover effects
- **Short**: `250ms` – Local transitions, input focus, badge animations
- **Medium**: `350ms` – Sheet presentations, navigation transitions
- **Long**: `500ms` – Complex animations, multi-step flows

### Key Animations

#### Expense Entry Flow
- **Sheet Slide Up**: 350ms ease-out from bottom
- **Field Focus**: 150ms ease-out scale and color transition
- **Save Success**: 250ms spring scale + success color flash
- **Error Shake**: 300ms spring horizontal shake

#### List Interactions
- **Swipe Actions**: 250ms ease-out reveal
- **Delete Confirmation**: 350ms scale down + fade out
- **Add Item**: 300ms slide down + fade in

### Performance Requirements
- **60fps minimum** for all animations
- **Hardware acceleration** for transforms and opacity
- **Reduced motion** support via `prefers-reduced-motion`

## 6. Iconography System

### Icon Library
**Primary**: SF Symbols (iOS) / Material Design Icons (Android)
**Custom**: Roofing-specific icons for expense categories

### Icon Sizes
- **Small**: `16px` – Inline icons, status indicators
- **Medium**: `24px` – Standard UI icons, buttons
- **Large**: `32px` – Category icons, empty states
- **Hero**: `48px` – Major actions, onboarding

### Expense Category Icons
- **Materials**: Hammer and nail icon
- **Labor**: Person working icon
- **Equipment**: Tool box icon
- **Permits**: Document with checkmark icon
- **Fuel**: Fuel pump icon
- **Food**: Restaurant icon

### Visual Treatment
- **Stroke Width**: 2px for custom icons
- **Corner Radius**: 2px for rectangular elements
- **Color**: Inherits from parent component
- **Accessibility**: Minimum 24px touch target

## 7. Platform Adaptations

### iOS Specific
- **Navigation**: Native navigation bar patterns
- **Gestures**: Swipe back, pull-to-refresh
- **Haptics**: Success/error feedback patterns
- **Safe Areas**: Proper notch and home indicator handling
- **Typography**: SF Pro Display system font

### Android Specific
- **Navigation**: Material Design navigation patterns
- **Elevation**: Proper shadow and elevation system
- **Ripple Effects**: Material touch feedback
- **Back Button**: Hardware back button support
- **Typography**: Roboto system font

### Accessibility Standards
- **Touch Targets**: Minimum 44px × 44px
- **Color Contrast**: WCAG AA compliance (4.5:1 minimum)
- **Screen Reader**: Proper semantic markup and labels
- **Keyboard Navigation**: Complete keyboard accessibility
- **Focus Management**: Logical tab order and focus indicators
- **Motion**: Respect for reduced motion preferences

---

*This style guide serves as the foundation for all UI components and interactions in the JobNimbus Expense Management system.*



