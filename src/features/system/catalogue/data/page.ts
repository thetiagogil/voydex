import type { CatalogueFamily } from "../types";

export const page: CatalogueFamily = {
  id: "page",
  title: "Page and navigation",
  entries: [
    {
      id: "page-band",
      job: "The band a page opens on",
      names: ["PageBand"],
      options: [
        "`fill` for a whole-page band",
        "a faint mark at its right edge where it says something",
      ],
      phone:
        "Less room under the head, and a smaller mark, below 640px. `pinnedBarBelow` ends it square and close above a phone's pinned row.",
      never: ["A coloured strip typed by hand"],
    },
    {
      id: "page-header",
      job: "A page's title, line under it and actions",
      names: ["PageHeader"],
      options: [
        "`headingLevel` `h1` or `h2`",
        "steps out of sight on phones where the bar already names the page",
      ],
      phone:
        "Below 640px the actions sit under the title. Below 768px a title the red bar or a tab already says steps out of sight, and `quietOnPhones` drops the line under it.",
      never: ["A hand-built `h1` row"],
    },
    {
      id: "page-head-tool",
      job: "A control a page hands to its head",
      names: ["PageHeadTool", "PageHeadToolProvider"],
      options: ["Sits in the head's action row"],
      phone: "Same on a phone.",
      never: ["A head built twice"],
    },
    {
      id: "section-head",
      job: "A section's title over its card",
      names: ["SectionHead"],
      options: ["Plain letters on the wall", "a quiet tool at the end"],
      phone: "The `aside` hides under 560px.",
      never: ["A filled pill title", "a title inside the card"],
    },
    {
      id: "page-trail",
      job: "Where you are, with pickers",
      names: ["PageTrail"],
      use: '`PageTrail`, its pickers a `Button` or `SelectControl` with `variant="trail"`',
      options: [
        "36px trail",
        "a last step that opens a picker, small underlined words, its tap reaching 44px on phones",
      ],
      phone: "The same, its pickers' taps reaching 44px below 768px.",
      never: ["Hand-built breadcrumbs"],
    },
    {
      id: "navigation-menu",
      job: "The top bar's menus",
      names: [
        "NavigationMenu",
        "NavigationMenuList",
        "NavigationMenuItem",
        "NavigationMenuTrigger",
        "NavigationMenuContent",
        "NavigationMenuLink",
        "NavigationMenuPositioner",
        "NavigationMenuBar",
        "NavigationMenuOption",
        "NavigationMenuOptionsPanel",
      ],
      use: "`NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuPositioner`, with `NavigationMenuBar`, `NavigationMenuOption`, `NavigationMenuOptionsPanel`",
      options: [
        "White words on the red strip, a white tab for the page you are on",
        "menu rows 48px",
      ],
      phone:
        "Computers and tablets only. Below 768px `BottomTabBar` takes the top bar's place.",
      never: ["A hand-built bar link"],
    },
    {
      id: "bar-link",
      job: "A link in a bar of sections (top bar, Codex menu trigger, a Pokémon entry's index)",
      names: ["BarLink", "BarMenuTrigger"],
      use: "`BarLink`, `BarMenuTrigger` (`bar-link.tsx`)",
      options: ["36px, the current one a white pill"],
      phone:
        "Computers and tablets only, tighter between 768px and 1024px. The phone's bars have their own pieces.",
      never: ["A link drawn on a bar by hand"],
    },
    {
      id: "bottom-tab-bar",
      job: "The phone's bottom bar",
      names: ["BottomTabBar", "BottomTab", "BottomTabButton"],
      use: "`BottomTabBar`, `BottomTab`, `BottomTabButton` (a tab that opens a menu), `BottomTabIcon`, `BottomTabLabel`",
      options: ["Icons alone, the current one in a soft pill"],
      phone: "Phones only, below 768px.",
      never: ["A hand-built tab bar"],
    },
    {
      id: "phone-title-bar",
      job: "The phone's title bar",
      names: [
        "PhoneTitleBar",
        "PhoneBarTitle",
        "PhoneBarLink",
        "PhoneBarButton",
        "PhoneBarTitleButton",
        "PhoneBarTools",
        "PhoneBarToolSlot",
        "PhoneBarToolsProvider",
      ],
      options: [
        "The red bar with the page's name and its tools: `PhoneBarLink` (back, a section) and `PhoneBarButton` (a +, Save) are a white icon drawn 36px with a 44px tap",
        "`PhoneBarTitleButton` is the title that opens the page's head",
      ],
      phone: "Phones only, below 768px.",
      never: ["A raw button drawn on the red bar"],
    },
    {
      id: "phone-pinned-bar",
      job: "A phone's pinned row of controls",
      names: ["PhonePinnedBar"],
      options: ["Pinned under the title bar, edge to edge"],
      phone:
        "Phones only. The page draws it below 768px and its own toolbar above.",
      never: ["A sticky row by hand"],
    },
    {
      id: "docked-bar",
      job: "A bar that docks when the band scrolls away",
      names: ["DockedBar"],
      options: ["Holds its room in a CSS property"],
      phone:
        "Docks under the red title bar below 768px, or not at all with `onPhones={false}`. The picture and the name hide below 640px, leaving the controls.",
      never: ["A sticky bar by hand"],
    },
    {
      id: "page-loading-state",
      job: "A page loading",
      names: ["PageLoadingState"],
      options: ["On the band or under a head that stays"],
      phone: "Same on a phone.",
      never: ["A spinner in the middle of a blank page"],
    },
    {
      id: "loading-band-room",
      job: "A loading state's band room (inside `PageLoadingState` only)",
      names: ["LoadingBandRoom"],
      options: [
        "Holds the band at the page being left, else a list head's height",
      ],
      phone: "Less room above the title below 640px, as `PageHeader`.",
      never: ["A fixed band height"],
    },
    {
      id: "loading-steps",
      job: "Several loading steps",
      names: ["LoadingSteps"],
      options: ["The step at hand, its detail and how far"],
      phone: "Same on a phone.",
      never: ["A list of steps by hand"],
    },
    {
      id: "needs-internet",
      job: "Something that needs the internet",
      names: ["NeedsInternet", "InternetNote"],
      options: ["The one way the app says so"],
      phone: "Same on a phone.",
      never: ["An offline message per screen"],
    },
    {
      id: "first-visit-guard",
      job: "Reveals seen once per visit",
      names: ["FirstVisitGuard"],
      options: ["In the root layout's head"],
      phone: "Same on a phone.",
      never: ["Per-page flags"],
    },
    {
      id: "logo-link",
      job: "The logo as a link",
      names: ["LogoLink"],
      options: ["A 44px tap round the logo, such as the bar's brand"],
      phone: "Same on a phone.",
      never: ["A `Link` round a `Logo` with its own height"],
    },
    {
      id: "side-nav-link",
      job: "A list of a page's sections down its side",
      names: ["SideNavLink"],
      options: [
        "Quiet words on the wall, the one you are at in the selected tint",
      ],
      phone:
        "The same, but Settings hides its list below 1024px and `PageRows` takes its place below 768px.",
      never: ["A raw `<a>` with a fill"],
    },
    {
      id: "step-trail",
      job: "Where you are in a few steps",
      names: ["StepTrail"],
      options: [
        "The step you're on a blue disc, a done step a tick that takes you back",
        "on a phone the marks alone (1, 2, 3)",
      ],
      phone:
        "The marks alone below 640px. A done step's tap reaches 44px below 768px.",
      never: ["Steps drawn by hand"],
    },
  ],
};
