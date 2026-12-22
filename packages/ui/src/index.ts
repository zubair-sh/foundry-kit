// Server-safe entry (no "use client").
// Compound components are plain objects here, so `Drawer.Content` works in Server Components too:
// React only lets a server file pass through a client module's top-level exports, so the
// namespace objects must be built in this module, not in the client bundle.
import {
  AccordionContent,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  AlertActions,
  AlertDescription,
  AlertRoot,
  AlertTitle,
  BannerActions,
  BannerClose,
  BannerContent,
  BannerRoot,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbRoot,
  BreadcrumbSeparator,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardRoot,
  CardTitle,
  DashboardHeader,
  DashboardInset,
  DashboardMain,
  DashboardRoot,
  PageActions,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  PageContainer,
  PageDescription,
  PageFooter,
  PageHeader,
  PageHeading,
  PageMain,
  PageRoot,
  PageSection,
  PageTitle,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
  RadioGroupItem,
  RadioGroupRoot,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNavItem,
  SidebarRoot,
  SidebarTrigger,
} from "./client";

/* ---------------------------------- Compound components ---------------------------------- */

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
};

export const Alert = {
  Root: AlertRoot,
  Title: AlertTitle,
  Description: AlertDescription,
  Actions: AlertActions,
};

export const Banner = {
  Root: BannerRoot,
  Content: BannerContent,
  Actions: BannerActions,
  Close: BannerClose,
};

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Close: DialogClose,
  Content: DialogContent,
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
};

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Close: DrawerClose,
  Overlay: DrawerOverlay,
  Content: DrawerContent,
  Header: DrawerHeader,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Title: DrawerTitle,
  Description: DrawerDescription,
};

export const Breadcrumb = {
  Root: BreadcrumbRoot,
  List: BreadcrumbList,
  Item: BreadcrumbItem,
  Link: BreadcrumbLink,
  Page: BreadcrumbPage,
  Separator: BreadcrumbSeparator,
  Ellipsis: BreadcrumbEllipsis,
};

export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Action: CardAction,
  Content: CardContent,
  Footer: CardFooter,
};

export const Table = {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
  Caption: TableCaption,
};

export const Page = {
  Root: PageRoot,
  Header: PageHeader,
  Main: PageMain,
  Section: PageSection,
  Footer: PageFooter,
  Container: PageContainer,
  Heading: PageHeading,
  Title: PageTitle,
  Description: PageDescription,
  Actions: PageActions,
};

export const Dashboard = {
  Root: DashboardRoot,
  Inset: DashboardInset,
  Header: DashboardHeader,
  Main: DashboardMain,
};

export const RadioGroup = {
  Root: RadioGroupRoot,
  Item: RadioGroupItem,
};

export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Content: SelectContent,
  Item: SelectItem,
  Group: SelectGroup,
  Label: SelectLabel,
  Separator: SelectSeparator,
};

export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  Nav: SidebarNav,
  NavItem: SidebarNavItem,
  Trigger: SidebarTrigger,
};

/* ---------------------------------- Standalone components ---------------------------------- */

// Layout
export { Box, Grid, GridItem, HStack, Stack, VStack } from "./client";
// Typography
export { Text, textVariants } from "./client";
// Navigation
export { Link, linkVariants } from "./client";
// Media
export { Icon, iconVariants } from "./client";
// Forms
export {
  Button,
  buttonVariants,
  Checkbox,
  CheckboxGroup,
  DateInput,
  DateTimeInput,
  Field,
  FieldLayout,
  FileInput,
  Input,
  Label,
  NumberInput,
  PasswordInput,
  PhoneInput,
  Switch,
  Textarea,
  TimeInput,
  useFieldContext,
  useFieldControl,
  withField,
} from "./client";
// Feedback
export { alertDialog, AlertDialogHost, Badge, EmptyState, toast, Toaster } from "./client";
// Layout and data display
export { Separator, Stat } from "./client";
// Theme
export {
  DirectionProvider,
  FoundryProvider,
  ThemeProvider,
  ThemeToggle,
  useDirection,
  useTextDirection,
  useTheme,
} from "./client";
// Hooks for compound components
export { useDashboard } from "./client";

/* ---------------------------------- Types ---------------------------------- */

export type {
  // Layout
  BoxProps,
  CardRootProps,
  CardTitleProps,
  BoxRadius,
  BoxSurface,
  GridColumns,
  GridItemProps,
  GridItemSpan,
  GridProps,
  StackAlign,
  StackDirection,
  StackJustify,
  StackProps,
  // Page
  PageContainerProps,
  PageFooterProps,
  PageHeaderProps,
  PageMainProps,
  PageRootProps,
  PageSectionProps,
  PageTitleProps,
  PageWidth,
  // Dashboard + sidebar
  DashboardRootProps,
  SidebarGroupProps,
  SidebarNavItemProps,
  SidebarRootProps,
  SidebarTriggerProps,
  // Disclosure
  AccordionRootProps,
  AccordionVariant,
  // Feedback
  AlertDialogHostProps,
  AlertDialogOptions,
  AlertDialogTone,
  AlertRootProps,
  AlertTone,
  BannerCloseProps,
  BannerRootProps,
  BannerTone,
  ToasterProps,
  // Dialog
  DialogContentProps,
  // Drawer
  DrawerContentProps,
  DrawerSide,
  // Typography
  TextElement,
  TextProps,
  // Navigation
  BreadcrumbEllipsisProps,
  BreadcrumbLinkProps,
  BreadcrumbRootProps,
  LinkProps,
  // Media
  IconProps,
  // Forms
  ButtonProps,
  CheckboxGroupProps,
  CheckboxProps,
  DateInputProps,
  FieldContextValue,
  FieldControlProps,
  FieldLayoutProps,
  FieldProps,
  FieldType,
  FieldTypeProps,
  FieldShorthandProps,
  FileInputLabels,
  FileInputProps,
  InputProps,
  NumberInputProps,
  PasswordInputProps,
  PhoneInputProps,
  Option,
  RadioGroupItemProps,
  RadioGroupRootProps,
  SelectRootProps,
  SingleCheckboxProps,
  TextFieldType,
  SwitchProps,
  TextareaProps,
  // Feedback
  BadgeProps,
  BadgeTone,
  EmptyStateProps,
  SeparatorProps,
  StatProps,
  // Theme
  FoundryProviderProps,
  TextDirection,
  ThemeProviderProps,
  ThemeToggleProps,
  // Shared
  Breakpoint,
  Responsive,
  Space,
} from "./client";

// Theme helpers: plain functions, callable from server files.
export { defineTheme, themeCss, type FoundryTheme, type ThemeColor, type ThemeColorName } from "./theme/define-theme";

// Data table state in the URL: plain functions, callable from server files (e.g. a page reading searchParams).
export {
  customDateRange,
  dateIn,
  datePresets,
  defaultTableState,
  isInDateRange,
  parseTableState,
  resolveDateRange,
  tableStateToParams,
  todayIn,
  type DataTableState,
  type DatePreset,
  type DateRange,
  type DateRangeOptions,
  type TableParamsOptions,
} from "./data/table-state";

// Validation for server actions: the same rule lists as useForm({ validations }), without React.
export { validate } from "./form/validate";
export { englishMessages, type ValidationMessages, type ValidationRule, type Validations } from "./form/validation";
