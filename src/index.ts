// Public exports. Patterns and the demo are examples built from these, not part of the library API.
import './tokens/base.css';

export { Button, type ButtonProps, type ButtonVariant } from './components/Button/Button';
export { FormField, type FormFieldProps, type FieldControlProps } from './components/FormField/FormField';
export { TextField, TextArea, type TextFieldProps, type TextAreaProps } from './components/TextField/TextField';
export { Select, type SelectProps, type SelectOption } from './components/Select/Select';
export { CheckboxGroup, type CheckboxGroupProps, type ChoiceOption } from './components/CheckboxGroup/CheckboxGroup';
export { RadioGroup, type RadioGroupProps } from './components/RadioGroup/RadioGroup';
export { ErrorSummary, type ErrorSummaryProps, type FieldError } from './components/ErrorSummary/ErrorSummary';
export { Alert, type AlertProps, type Tone } from './components/Alert/Alert';
export { ToastProvider, useToast } from './components/Toast/Toast';
export { StatusBadge, type StatusBadgeProps, type BadgeTone, type BadgeIcon } from './components/StatusBadge/StatusBadge';
export { EmptyState, type EmptyStateProps, type EmptyKind } from './components/EmptyState/EmptyState';
export { Dialog, type DialogProps } from './components/Dialog/Dialog';
export { Tabs, type TabsProps, type TabItem } from './components/Tabs/Tabs';
export { Pagination, type PaginationProps } from './components/Pagination/Pagination';
export { DataTable, type DataTableProps, type Column, type SortState, type SortDirection } from './components/DataTable/DataTable';
export { Stepper, type StepperProps, type StepItem } from './components/Stepper/Stepper';
export { PermissionGate, type PermissionGateProps } from './components/PermissionGate/PermissionGate';

export { allow, hide, explain, check, isAllowed, isVisible, redact, type Decision, type Policy } from './lib/permissions';
export { announce, prepareAnnouncer } from './lib/announce';
export { focusById, describedBy } from './lib/focus';
export * from './lib/icons';
