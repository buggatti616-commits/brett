{
  "brand": {
    "name": "(working) Automate",
    "attributes": [
      "premium",
      "trustworthy",
      "calmly powerful",
      "mobile-native",
      "quietly delightful"
    ],
    "design_fusion": {
      "layout_principle": "Bento grid dashboard + thumb-first bottom navigation",
      "visual_language": "Soft-ink typography + warm paper neutrals + ocean-teal accents",
      "material_feel": "Paper + glass (very subtle) with crisp borders and gentle shadows",
      "avoid": [
        "purple-forward AI aesthetics",
        "neon gradients",
        "overly dark UI by default",
        "centered text layouts"
      ]
    }
  },

  "design_tokens": {
    "notes": [
      "Use CSS variables in /frontend/src/index.css :root and .dark.",
      "Keep gradients decorative only (<=20% viewport).",
      "Prefer solid surfaces for reading-heavy areas (cards, tables, forms)."
    ],

    "color_system": {
      "palette_hex": {
        "ink": "#0B1220",
        "ink_2": "#111B2E",
        "paper": "#FBFAF7",
        "sand": "#F2EBDD",
        "sand_2": "#E7DDC8",
        "teal": "#0F766E",
        "teal_2": "#14B8A6",
        "mint": "#D7F3EE",
        "sky": "#E7F2FF",
        "success": "#16A34A",
        "warning": "#F59E0B",
        "danger": "#DC2626",
        "info": "#0284C7"
      },

      "semantic_roles_hsl_for_shadcn": {
        "light": {
          "background": "36 33% 98%",
          "foreground": "222 47% 11%",
          "card": "36 33% 99%",
          "card-foreground": "222 47% 11%",
          "popover": "36 33% 99%",
          "popover-foreground": "222 47% 11%",

          "primary": "174 74% 26%",
          "primary-foreground": "0 0% 98%",

          "secondary": "36 28% 92%",
          "secondary-foreground": "222 47% 11%",

          "muted": "36 22% 94%",
          "muted-foreground": "215 16% 40%",

          "accent": "174 45% 92%",
          "accent-foreground": "174 74% 18%",

          "destructive": "0 72% 51%",
          "destructive-foreground": "0 0% 98%",

          "border": "36 18% 86%",
          "input": "36 18% 86%",
          "ring": "174 74% 26%",

          "chart-1": "174 74% 26%",
          "chart-2": "199 89% 38%",
          "chart-3": "43 96% 56%",
          "chart-4": "160 84% 39%",
          "chart-5": "222 47% 20%",

          "radius": "0.9rem"
        },

        "dark": {
          "background": "222 47% 7%",
          "foreground": "0 0% 98%",
          "card": "222 47% 9%",
          "card-foreground": "0 0% 98%",
          "popover": "222 47% 9%",
          "popover-foreground": "0 0% 98%",

          "primary": "174 70% 45%",
          "primary-foreground": "222 47% 7%",

          "secondary": "222 28% 14%",
          "secondary-foreground": "0 0% 98%",

          "muted": "222 28% 14%",
          "muted-foreground": "215 20% 70%",

          "accent": "174 30% 16%",
          "accent-foreground": "174 70% 85%",

          "destructive": "0 62% 35%",
          "destructive-foreground": "0 0% 98%",

          "border": "222 28% 18%",
          "input": "222 28% 18%",
          "ring": "174 70% 45%",

          "chart-1": "174 70% 45%",
          "chart-2": "199 89% 55%",
          "chart-3": "43 96% 60%",
          "chart-4": "160 84% 50%",
          "chart-5": "0 0% 92%",

          "radius": "0.9rem"
        }
      },

      "gradients_and_textures": {
        "rules": [
          "NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.",
          "NEVER let gradients cover more than 20% of the viewport.",
          "NEVER apply gradients to text-heavy content or reading areas.",
          "NEVER use gradients on small UI elements (<100px width).",
          "NEVER stack multiple gradient layers in the same viewport.",
          "ENFORCEMENT: If gradient area exceeds 20% of viewport OR affects readability, THEN use solid colors."
        ],
        "allowed_usage": [
          "Hero header background on Dashboard and Pricing only",
          "Decorative top glow behind page titles",
          "Large empty-state illustration backplates"
        ],
        "recommended_css": {
          "hero_mild_gradient": "bg-[radial-gradient(1200px_circle_at_20%_-10%,rgba(20,184,166,0.18),transparent_55%),radial-gradient(900px_circle_at_90%_0%,rgba(245,158,11,0.10),transparent_50%)]",
          "noise_overlay": "after:pointer-events-none after:absolute after:inset-0 after:bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22120%22 height=%22120%22 filter=%22url(%23n)%22 opacity=%220.08%22/%3E%3C/svg%3E')] after:opacity-60 after:mix-blend-multiply"
        }
      }
    },

    "typography": {
      "font_pairing": {
        "display": {
          "name": "Space Grotesk",
          "usage": "Headings, KPI numbers, tab labels",
          "google_fonts": "https://fonts.google.com/specimen/Space+Grotesk"
        },
        "body": {
          "name": "Figtree",
          "usage": "Body, forms, helper text, chat",
          "google_fonts": "https://fonts.google.com/specimen/Figtree"
        }
      },
      "implementation": {
        "index_html_head": [
          "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">",
          "<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>",
          "<link href=\"https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&display=swap\" rel=\"stylesheet\">"
        ],
        "tailwind_usage": {
          "heading_class": "font-[\"Space Grotesk\"]",
          "body_class": "font-[\"Figtree\"]"
        }
      },
      "type_scale_tailwind": {
        "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
        "h2": "text-base md:text-lg text-muted-foreground",
        "section_title": "text-lg font-semibold",
        "kpi": "text-2xl font-semibold tabular-nums",
        "body": "text-sm md:text-base leading-relaxed",
        "small": "text-xs text-muted-foreground"
      }
    },

    "spacing_radius_shadow": {
      "spacing": {
        "page_padding": "px-4 sm:px-6",
        "section_gap": "space-y-6",
        "card_gap": "gap-3",
        "tap_targets": "min-h-11"
      },
      "radius": {
        "card": "rounded-2xl",
        "button": "rounded-xl",
        "input": "rounded-xl",
        "pill": "rounded-full"
      },
      "shadow": {
        "card": "shadow-[0_1px_0_rgba(11,18,32,0.06),0_10px_30px_rgba(11,18,32,0.06)]",
        "floating": "shadow-[0_12px_40px_rgba(11,18,32,0.14)]"
      },
      "borders": {
        "default": "border border-border/70",
        "hairline": "border border-border/50"
      }
    }
  },

  "layout_system": {
    "mobile_shell": {
      "principle": "Feels like native: fixed bottom nav, safe-area padding, scrollable content area.",
      "container": "mx-auto w-full max-w-[520px]",
      "page": "min-h-dvh pb-[84px]",
      "top_bar": {
        "style": "Sticky, translucent, blur, hairline border",
        "classes": "sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b border-border/60"
      },
      "bottom_nav": {
        "destinations": [
          "Home",
          "Assistant",
          "Calendar",
          "Money",
          "Settings"
        ],
        "pattern": "5-tab bottom navigation with icon + label; Assistant is center-emphasis.",
        "classes": "fixed bottom-0 left-0 right-0 z-40 bg-background/85 backdrop-blur border-t border-border/60",
        "inner": "mx-auto max-w-[520px] px-3 py-2",
        "tab_button": "flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs",
        "active_state": "bg-accent text-accent-foreground",
        "inactive_state": "text-muted-foreground hover:text-foreground",
        "assistant_emphasis": "-mt-6 rounded-2xl bg-primary text-primary-foreground shadow-[0_14px_40px_rgba(15,118,110,0.25)]"
      }
    },

    "grid": {
      "dashboard_bento": {
        "mobile": "grid grid-cols-2 gap-3",
        "desktop": "sm:grid-cols-4",
        "tile_rules": [
          "Most important tiles span 2 columns on mobile.",
          "Use consistent tile heights (h-[120px], h-[160px]) to feel native.",
          "Never cram tables into bento tiles; link to detail screens."
        ]
      },
      "content_width": {
        "reading": "max-w-[68ch]",
        "forms": "max-w-[520px]"
      }
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": "/app/frontend/src/components/ui/",
      "use_these": [
        "button.jsx",
        "card.jsx",
        "tabs.jsx",
        "dialog.jsx",
        "drawer.jsx",
        "sheet.jsx",
        "input.jsx",
        "textarea.jsx",
        "select.jsx",
        "calendar.jsx",
        "table.jsx",
        "badge.jsx",
        "progress.jsx",
        "skeleton.jsx",
        "sonner.jsx",
        "tooltip.jsx",
        "separator.jsx",
        "scroll-area.jsx"
      ]
    },

    "buttons": {
      "variants": {
        "primary": {
          "use": "<Button variant=\"default\">",
          "classes": "rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-[0.98]",
          "data_testid_examples": [
            "data-testid=\"primary-cta-button\"",
            "data-testid=\"upgrade-now-button\""
          ]
        },
        "secondary": {
          "use": "<Button variant=\"secondary\">",
          "classes": "rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98]"
        },
        "ghost": {
          "use": "<Button variant=\"ghost\">",
          "classes": "rounded-xl hover:bg-accent hover:text-accent-foreground"
        },
        "destructive": {
          "use": "<Button variant=\"destructive\">",
          "classes": "rounded-xl active:scale-[0.98]"
        }
      },
      "sizes": {
        "sm": "h-9 px-3 text-sm",
        "md": "h-11 px-4 text-sm",
        "lg": "h-12 px-5 text-base"
      },
      "icon_button": {
        "classes": "h-11 w-11 rounded-xl",
        "use_cases": [
          "Top-right actions (add, filter)",
          "Chat send button"
        ]
      }
    },

    "cards": {
      "base": "rounded-2xl border border-border/70 bg-card text-card-foreground shadow-[0_1px_0_rgba(11,18,32,0.06),0_10px_30px_rgba(11,18,32,0.06)]",
      "bento_tile": {
        "classes": "p-4",
        "header": "flex items-start justify-between gap-3",
        "title": "text-sm font-semibold",
        "meta": "text-xs text-muted-foreground"
      },
      "interactive_tile": {
        "classes": "transition-colors hover:bg-accent/40"
      }
    },

    "inputs_forms": {
      "input": {
        "use": "Input",
        "classes": "h-11 rounded-xl bg-background",
        "states": {
          "focus": "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "error": "border-destructive focus-visible:ring-destructive"
        },
        "data_testid_examples": [
          "data-testid=\"login-email-input\"",
          "data-testid=\"bill-amount-input\""
        ]
      },
      "textarea": {
        "use": "Textarea",
        "classes": "min-h-[120px] rounded-xl"
      },
      "select": {
        "use": "Select",
        "classes": "rounded-xl"
      },
      "form_layout": {
        "pattern": "Label above input; helper text below; errors in red with icon.",
        "classes": "space-y-2"
      }
    },

    "navigation": {
      "top_app_bar": {
        "left": "Back button (ghost icon)",
        "center": "Page title",
        "right": "Context action (Add / Filter / Export)",
        "classes": "h-14 flex items-center justify-between px-4"
      },
      "segmented_tabs": {
        "use": "Tabs",
        "classes": "rounded-2xl bg-secondary p-1",
        "tab": "rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm"
      }
    },

    "data_display": {
      "badges": {
        "use": "Badge",
        "due_soon": "bg-[rgba(245,158,11,0.16)] text-[rgb(146,64,14)] border border-[rgba(245,158,11,0.25)]",
        "overdue": "bg-[rgba(220,38,38,0.12)] text-[rgb(153,27,27)] border border-[rgba(220,38,38,0.22)]",
        "paid": "bg-[rgba(22,163,74,0.12)] text-[rgb(21,128,61)] border border-[rgba(22,163,74,0.22)]"
      },
      "progress": {
        "use": "Progress",
        "classes": "h-2 rounded-full"
      },
      "tables": {
        "use": "Table",
        "pattern": "Only on desktop or detail pages; on mobile prefer stacked rows cards.",
        "mobile_alternative": "Card list with key-value rows"
      },
      "skeleton": {
        "use": "Skeleton",
        "pattern": "Use skeleton tiles matching bento sizes; chat skeleton bubbles."
      }
    },

    "overlays": {
      "drawer": {
        "use": "Drawer",
        "pattern": "Mobile-first add/edit flows (Add Bill, Add Reminder, Add Event).",
        "classes": "rounded-t-3xl"
      },
      "dialog": {
        "use": "Dialog",
        "pattern": "Destructive confirmations (delete bill, clear history)."
      },
      "sheet": {
        "use": "Sheet",
        "pattern": "Settings submenus on desktop; on mobile prefer full page."
      },
      "toast": {
        "use": "sonner",
        "pattern": "Success: saved; Error: failed; AI: draft copied."
      }
    }
  },

  "page_blueprints": {
    "auth_login_signup": {
      "layout": [
        "Top: brand mark + tagline",
        "Middle: card with email/password",
        "Bottom: trust microcopy (no spam, local drafts)"
      ],
      "visual": {
        "background": "paper with subtle radial teal glow (<=15% viewport)",
        "card": "rounded-2xl, hairline border, soft shadow"
      },
      "key_components": ["card", "input", "button", "separator"],
      "data_testids": [
        "login-email-input",
        "login-password-input",
        "login-submit-button",
        "signup-email-input",
        "signup-password-input",
        "signup-submit-button"
      ]
    },

    "dashboard_home": {
      "header": {
        "pattern": "Greeting + small status chip (Automation: Off/On) + quick add",
        "classes": "relative overflow-hidden rounded-3xl p-5 border border-border/60",
        "background": "Use hero_mild_gradient + noise overlay"
      },
      "quick_actions": [
        "Add with AI (opens Assistant with prefilled prompt)",
        "New bill",
        "New reminder",
        "Write email"
      ],
      "bento_tiles": [
        "Upcoming (next 24h)",
        "Bills due",
        "Budget snapshot",
        "Active reminders"
      ],
      "empty_states": {
        "tone": "Encouraging, specific next step",
        "examples": [
          "No bills yet → Add your first bill",
          "No events → Add with AI: 'Lunch with Sam tomorrow 1pm'"
        ]
      },
      "data_testids": [
        "dashboard-quick-action-add-with-ai",
        "dashboard-upcoming-events-card",
        "dashboard-bills-due-card",
        "dashboard-budget-snapshot-card",
        "dashboard-reminders-card"
      ]
    },

    "assistant_chat": {
      "layout": [
        "Full-screen chat",
        "Sticky composer above bottom nav",
        "Suggested prompt chips horizontally scrollable"
      ],
      "chat_bubbles": {
        "user": "bg-secondary text-foreground rounded-2xl rounded-br-md",
        "assistant": "bg-card border border-border/70 rounded-2xl rounded-bl-md",
        "streaming": "Show caret pulse + skeleton lines"
      },
      "composer": {
        "classes": "sticky bottom-[84px] z-30 bg-background/80 backdrop-blur border-t border-border/60 p-3",
        "input": "Textarea min-h-[44px] max-h-[140px] rounded-2xl",
        "send": "Icon button primary"
      },
      "data_testids": [
        "assistant-chat-thread",
        "assistant-prompt-input",
        "assistant-send-button",
        "assistant-suggested-prompts"
      ]
    },

    "calendar": {
      "top": "Segmented tabs: Month | Agenda",
      "month_view": "Use shadcn Calendar; below it show day agenda list",
      "add_event": "Drawer with fields + 'Add with AI' natural language input",
      "ai_add": {
        "pattern": "Single input: 'Dinner Friday 7pm at Luca' → parsed preview chips",
        "preview": "Show extracted date/time/title/location chips before save"
      },
      "data_testids": [
        "calendar-view-tabs",
        "calendar-month-component",
        "calendar-add-event-button",
        "calendar-ai-add-input",
        "calendar-save-event-button"
      ]
    },

    "bills": {
      "list": "Card list with due date, amount, merchant, status badge",
      "due_logic_visual": {
        "due_soon": "amber badge + left border",
        "overdue": "red badge + subtle red-tinted background",
        "paid": "green badge + strikethrough amount optional"
      },
      "actions": [
        "Mark paid/unpaid (Switch or Button)",
        "Edit (Drawer)",
        "Delete (Dialog confirm)"
      ],
      "data_testids": [
        "bills-add-bill-button",
        "bills-list",
        "bill-mark-paid-button",
        "bill-edit-button",
        "bill-delete-button"
      ]
    },

    "budget": {
      "layout": [
        "Income input + recurring expenses",
        "Generate budget (AI)",
        "Allocations list + chart",
        "Tips card"
      ],
      "visualization": {
        "library": "recharts",
        "chart": "Donut chart for category allocations + legend",
        "empty": "Show sample categories ghosted"
      },
      "data_testids": [
        "budget-income-input",
        "budget-generate-ai-button",
        "budget-allocations-list",
        "budget-donut-chart"
      ]
    },

    "email_writer": {
      "layout": [
        "Prompt input",
        "Tone + length controls (Select + Slider)",
        "Streaming draft output card",
        "Actions: Save, Copy, New draft",
        "Draft history list"
      ],
      "draft_output": {
        "classes": "prose prose-sm max-w-none bg-card rounded-2xl border border-border/70 p-4",
        "streaming": "Skeleton lines + subtle shimmer"
      },
      "data_testids": [
        "email-writer-prompt-input",
        "email-writer-tone-select",
        "email-writer-length-slider",
        "email-writer-generate-button",
        "email-writer-draft-output",
        "email-writer-copy-button",
        "email-writer-history-list"
      ]
    },

    "form_autofill": {
      "layout": [
        "Profile editor (name, address, phone, etc.)",
        "Paste questions textarea",
        "Generate answers (AI)",
        "Answers table (mobile: stacked cards)"
      ],
      "data_testids": [
        "autofill-profile-form",
        "autofill-questions-input",
        "autofill-generate-button",
        "autofill-answers-table"
      ]
    },

    "reminders": {
      "layout": "List with checkbox + snooze/dismiss actions",
      "interaction": "Swipe-like affordance via trailing actions (not actual swipe)",
      "data_testids": [
        "reminders-add-button",
        "reminders-list",
        "reminder-complete-checkbox",
        "reminder-dismiss-button"
      ]
    },

    "pricing_upgrade": {
      "hero": "Premium card with price, monthly toggle (optional), CTA",
      "comparison": "Table on desktop; stacked feature cards on mobile",
      "trust": "Money-back microcopy + privacy note",
      "data_testids": [
        "pricing-upgrade-cta-button",
        "pricing-feature-comparison",
        "pricing-plan-card"
      ]
    },

    "profile_settings": {
      "layout": [
        "Account",
        "Automation mode",
        "Data & privacy",
        "Theme toggle",
        "Sign out"
      ],
      "components": ["switch", "sheet", "dialog"],
      "data_testids": [
        "settings-automation-switch",
        "settings-theme-toggle",
        "settings-signout-button"
      ]
    }
  },

  "motion_microinteractions": {
    "principles": [
      "Use motion to confirm state changes (saved, sent, marked paid).",
      "Prefer short, tactile transitions: 120–180ms.",
      "No universal transition: never transition: all."
    ],
    "framer_motion": {
      "install": "npm i framer-motion",
      "use_cases": [
        "Bottom nav active pill slide",
        "Bento tiles entrance (stagger)",
        "Chat message appear",
        "Drawer content rise"
      ],
      "snippets": {
        "tile_enter": "initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}",
        "press": "whileTap={{ scale: 0.98 }}"
      }
    },
    "scroll": {
      "pattern": "Top bar gains shadow after scroll 8px",
      "implementation_hint": "Use a small hook to toggle class based on scrollY"
    }
  },

  "libraries": {
    "icons": {
      "preferred": "lucide-react",
      "install": "npm i lucide-react",
      "notes": "Use consistent stroke width 2; avoid emoji icons."
    },
    "charts": {
      "library": "recharts",
      "install": "npm i recharts",
      "notes": "Use tokens chart-1..5; include empty states and legends."
    },
    "date": {
      "notes": "Use shadcn Calendar component; avoid native HTML date pickers for consistency."
    }
  },

  "accessibility": {
    "requirements": [
      "WCAG AA contrast for text on backgrounds.",
      "Visible focus ring: focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2.",
      "Tap targets >=44px (h-11).",
      "Use aria-label on icon-only buttons.",
      "Respect prefers-reduced-motion (reduce non-essential animations)."
    ]
  },

  "image_urls": {
    "decorative_backgrounds": [
      {
        "url": "https://images.unsplash.com/photo-1657215374010-786fefd1dbbc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwyfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjB0ZWFsJTIwc2FuZCUyMGdyYWRpZW50JTIwdGV4dHVyZXxlbnwwfHx8dGVhbHwxNzg1NjE4ODI5fDA&ixlib=rb-4.1.0&q=85",
        "category": "dashboard-hero",
        "description": "Abstract teal/sand fluid texture for hero header background (use as subtle overlay with low opacity)."
      },
      {
        "url": "https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjB0ZWFsJTIwc2FuZCUyMGdyYWRpZW50JTIwdGV4dHVyZXxlbnwwfHx8dGVhbHwxNzg1NjE4ODI5fDA&ixlib=rb-4.1.0&q=85",
        "category": "pricing-hero",
        "description": "Soft teal abstract for pricing header; blur + opacity 0.18 behind content."
      }
    ],
    "paper_textures": [
      {
        "url": "https://images.pexels.com/photos/20818886/pexels-photo-20818886.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "global-background",
        "description": "Beige paper texture for subtle app background (use very low opacity 0.06–0.10)."
      },
      {
        "url": "https://images.unsplash.com/photo-1711945344720-243fe94b6b99?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MjJ8MHwxfHNlYXJjaHwyfHx3YXJtJTIwc2FuZCUyMGJlaWdlJTIwcGFwZXIlMjB0ZXh0dXJlJTIwYmFja2dyb3VuZHxlbnwwfHx8b3JhbmdlfDE3ODU2MTg4MzV8MA&ixlib=rb-4.1.0&q=85",
        "category": "auth-background",
        "description": "Warm paper wash for auth screens; keep contrast high for inputs."
      }
    ]
  },

  "instructions_to_main_agent": {
    "global_css_updates": [
      "Replace default shadcn tokens in /frontend/src/index.css with the provided semantic_roles_hsl_for_shadcn.light and .dark values.",
      "Remove any centered layout defaults; do not add .App { text-align:center }.",
      "App.css currently contains CRA demo styles; safe to delete or neutralize (keep empty) to avoid conflicts."
    ],
    "app_shell": [
      "Implement a MobileShell layout component that wraps all authenticated pages: max-w-[520px], sticky top bar, fixed bottom nav.",
      "Bottom nav: 5 tabs with lucide icons + labels; center Assistant tab elevated.",
      "Ensure content has pb-[84px] so it doesn't hide behind bottom nav."
    ],
    "testing": [
      "Add data-testid to every interactive element and key info element (cards showing totals, error banners, empty states).",
      "Use kebab-case describing role (e.g., data-testid=\"budget-generate-ai-button\")."
    ],
    "ai_streaming_states": [
      "Use Skeleton for streaming placeholders.",
      "Show a subtle animated caret in assistant messages while streaming.",
      "Use Sonner to toast 'Copied', 'Saved', 'Marked paid'."
    ],
    "charts": [
      "Use recharts donut chart for budget allocations; colors map to --chart-1..5.",
      "Provide empty state when no allocations exist."
    ],
    "forms": [
      "Use Drawer for add/edit flows on mobile (Bills, Events, Reminders).",
      "Use Dialog for destructive confirmations."
    ],
    "js_files_note": [
      "All components/pages are .js; keep examples and imports in .js (no TSX types)."
    ]
  }
}

---

<General UI UX Design Guidelines>  
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.
</General UI UX Design Guidelines>
