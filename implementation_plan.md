# React → Angular + SCSS: Complete Migration Plan
## UI-Builder-C1X (Workflow Studio)

Migrates **React 18 + Vite + TailwindCSS + Shadcn/Radix UI** → **Angular 18 (standalone) + SCSS**, preserving all functionality: DAG workflow builder, SVG canvas with pan/zoom/drag, node config modals, and the dark sidebar design system.

---

## Current Stack Snapshot

| Concern | React (current) | Angular (target) |
|---|---|---|
| Framework | React 18 + Vite | Angular 18 (standalone) |
| Styling | TailwindCSS + CSS vars | SCSS + CSS custom properties |
| UI Primitives | Radix UI / Shadcn | Angular CDK + custom |
| State | `WorkflowManager` + `useSyncExternalStore` | `WorkflowService` + RxJS `BehaviorSubject` |
| Routing | react-router-dom | Angular Router |
| Forms | react-hook-form + zod | Angular Reactive Forms |
| Icons | lucide-react | lucide-angular |
| Build | Vite | Angular CLI (esbuild) |
| Testing | Vitest + Testing Library | Jest + Angular Testing Library |

---

## Open Questions

> [!IMPORTANT]
> **Q1 — Split theme:** Current design has dark sidebar + light canvas. Keep exact design or add full dark-mode toggle?

> [!IMPORTANT]
> **Q2 — Icon library:** Use `lucide-angular` (direct port) or switch to Material Symbols?

> [!IMPORTANT]
> **Q3 — Component scope:** 49 Shadcn components exist but only the workflow canvas + modal are used. Migrate all 49, or only active ones?

> [!WARNING]
> **Q4 — SVG foreignObject:** `SVGNode` embeds Lucide icons via `<foreignObject>`. Keep this or use pure SVG paths for icons inside the canvas?

---

## Proposed Changes

### Phase 0 — Scaffold Angular Project

Keep `src-react/` untouched. Angular lives in `src/` (CLI default).

```bash
npm install -g @angular/cli
ng new ui-builder-angular --directory=. --standalone --style=scss --routing --skip-git
```

---

### Phase 1 — SCSS Design System

Replace every Tailwind utility with a proper SCSS token system.

#### [NEW] `src/styles/_tokens.scss`
```scss
:root {
  --background:       hsl(228, 14%, 96%);
  --foreground:       hsl(228, 20%, 10%);
  --card:             hsl(0, 0%, 100%);
  --primary:          hsl(230, 62%, 50%);
  --primary-fg:       hsl(0, 0%, 100%);
  --muted:            hsl(228, 12%, 93%);
  --muted-fg:         hsl(228, 8%, 50%);
  --border:           hsl(228, 12%, 87%);
  --radius:           0.5rem;
  --sidebar-bg:       hsl(232, 22%, 11%);
  --sidebar-fg:       hsl(228, 10%, 78%);
  --sidebar-accent:   hsl(232, 18%, 16%);
  --sidebar-accent-fg:hsl(228, 10%, 88%);
  --sidebar-border:   hsl(232, 16%, 18%);
  --canvas-bg:        hsl(228, 14%, 94%);
  --node-audience:    #3b5fe0;
  --node-filter:      #e07b24;
  --node-split:       #8b45d6;
  --node-action:      #1a9a6b;
  --node-wait:        #d4a017;
  --node-end:         #6b7280;
  --font-sans:        'DM Sans', system-ui, sans-serif;
  --font-mono:        'IBM Plex Mono', 'Menlo', monospace;
}
```

#### [NEW] `src/styles/_mixins.scss`
```scss
@mixin workflow-shadow {
  box-shadow: 0 1px 2px hsl(232 20% 10% / 0.06), 0 4px 16px -2px hsl(232 20% 10% / 0.1);
}
@mixin workflow-shadow-lg {
  box-shadow: 0 2px 4px hsl(232 20% 10% / 0.04), 0 12px 40px -8px hsl(232 20% 10% / 0.18);
}
@mixin flex-center { display: flex; align-items: center; justify-content: center; }
@mixin truncate    { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

#### [NEW] `src/styles/_typography.scss`
```scss
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
```

#### [MODIFY] `src/styles.scss`
```scss
@use 'styles/tokens';
@use 'styles/typography';
@use 'styles/mixins';

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; border: 0; }
body { font-family: var(--font-sans); background: var(--background); color: var(--foreground); }
code { font-family: var(--font-mono); }
```

**Tailwind → SCSS class mapping examples:**

| Tailwind | SCSS |
|---|---|
| `w-[232px]` | `width: 232px` |
| `flex flex-col` | `display: flex; flex-direction: column` |
| `hover:bg-sidebar-accent` | `&:hover { background: var(--sidebar-accent); }` |
| `transition-all duration-150` | `transition: all 150ms ease` |
| `text-[13px] font-semibold` | `font-size: 13px; font-weight: 600` |
| `rounded-md` | `border-radius: calc(var(--radius) - 2px)` |
| `workflow-shadow` | `@include workflow-shadow` |

---

### Phase 2 — Core Domain Layer (reused as-is)

Pure TypeScript — zero React imports. Copy directly.

#### [NEW] `src/app/core/workflow/workflow-manager.ts`
Exact copy of `src-react/lib/workflow-manager.ts` (DAG + DFS cycle detection, `WorkflowManager` class, all types).

#### [NEW] `src/app/core/workflow/workflow-constants.ts`
Copy of `src-react/lib/workflow-constants.ts` — change icon values from `LucideIcon` component refs to string names for `lucide-angular`.

#### [NEW] `src/app/core/utils.ts`
Copy of `src-react/lib/utils.ts`.

---

### Phase 3 — RxJS State Management

Replace `useSyncExternalStore` + React Context with an Angular singleton service.

#### [NEW] `src/app/core/workflow/workflow.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class WorkflowService {
  private manager = new WorkflowManager();
  private graph$ = new BehaviorSubject(this.manager.toJSON());

  readonly nodes$ = this.graph$.pipe(map(g => g.nodes));
  readonly edges$ = this.graph$.pipe(map(g => g.edges));

  constructor() {
    this.manager.subscribe(() => this.graph$.next(this.manager.toJSON()));
  }

  addNode(type: NodeType, x: number, y: number, config?: Record<string, unknown>) {
    return this.manager.addNode(type, x, y, config);
  }
  removeNode(id: string)                       { this.manager.removeNode(id); }
  updateNodePosition(id: string, x: number, y: number) { this.manager.updateNodePosition(id, x, y); }
  updateNodeConfig(id: string, config: Record<string, unknown>) { this.manager.updateNodeConfig(id, config); }
  addEdge(source: string, target: string)      { return this.manager.addEdge(source, target); }
  removeEdge(id: string)                       { this.manager.removeEdge(id); }
  toJSON()                                     { return this.manager.toJSON(); }
}
```

**React → Angular pattern map:**

| React | Angular |
|---|---|
| `useWorkflow()` | `inject(WorkflowService)` |
| `useState<T>` | class field / `signal<T>()` |
| `useCallback` | class method |
| `useEffect` + `addEventListener` | `fromEvent(window, ...)` in `ngOnInit` |
| `useRef<SVGSVGElement>` | `@ViewChild('svg') svgRef!: ElementRef<SVGSVGElement>` |
| `useSyncExternalStore` | `BehaviorSubject` + `async` pipe |
| React Context Provider | `providedIn: 'root'` service |

---

### Phase 4 — Routing

#### [MODIFY] `src/app/app.routes.ts`
```typescript
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/workflow-page/workflow-page.component')
      .then(m => m.WorkflowPageComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component')
      .then(m => m.NotFoundComponent)
  }
];
```

#### [MODIFY] `src/app/app.config.ts`
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideAnimationsAsync(),
  ]
};
```

---

### Phase 5 — Component Migration

Every React component → Angular **standalone component** with its own `.html` + `.scss`.

#### Full Component Map

| React | Angular | Location |
|---|---|---|
| `App.tsx` | `AppComponent` | `src/app/` |
| `pages/Index.tsx` | `WorkflowPageComponent` | `src/app/pages/workflow-page/` |
| `pages/NotFound.tsx` | `NotFoundComponent` | `src/app/pages/not-found/` |
| `workflow/WorkflowBuilder.tsx` | `WorkflowBuilderComponent` | `src/app/features/workflow/workflow-builder/` |
| `workflow/WorkflowSidebar.tsx` | `WorkflowSidebarComponent` | `src/app/features/workflow/workflow-sidebar/` |
| `workflow/WorkflowCanvas.tsx` | `WorkflowCanvasComponent` | `src/app/features/workflow/workflow-canvas/` |
| `workflow/SVGNode.tsx` | `SvgNodeComponent` | `src/app/features/workflow/svg-node/` |
| `workflow/SVGEdge.tsx` | `SvgEdgeComponent` | `src/app/features/workflow/svg-edge/` |
| `workflow/NodeConfigModal.tsx` | `NodeConfigModalComponent` | `src/app/features/workflow/node-config-modal/` |
| `NavLink.tsx` | `NavLinkComponent` | `src/app/shared/nav-link/` |

---

#### WorkflowSidebarComponent

```typescript
@Component({
  selector: 'app-workflow-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './workflow-sidebar.component.html',
  styleUrl: './workflow-sidebar.component.scss'
})
export class WorkflowSidebarComponent {
  nodeTypes: NodeType[] = ['audience', 'filter', 'split', 'action', 'wait', 'end'];
  config = NODE_TYPE_CONFIG;

  onDragStart(event: DragEvent, type: NodeType) {
    event.dataTransfer!.setData('workflow/node-type', type);
    event.dataTransfer!.effectAllowed = 'move';
  }
}
```

```html
<!-- workflow-sidebar.component.html -->
<aside class="sidebar">
  <div class="sidebar__header">
    <div class="sidebar__logo">
      <lucide-icon name="workflow" [size]="16"></lucide-icon>
    </div>
    <div>
      <div class="sidebar__title">Workflow Studio</div>
      <div class="sidebar__subtitle">Marketing Automation</div>
    </div>
  </div>
  <div class="sidebar__section-label">Components</div>
  <div class="sidebar__palette">
    @for (type of nodeTypes; track type) {
      <div class="node-card" draggable="true" (dragstart)="onDragStart($event, type)">
        <div class="node-card__icon" [style.background-color]="config[type].color + '1a'" [style.color]="config[type].color">
          <lucide-icon [name]="config[type].icon" [size]="16"></lucide-icon>
        </div>
        <div>
          <div class="node-card__label">{{ config[type].label }}</div>
          <div class="node-card__desc">{{ config[type].description }}</div>
        </div>
      </div>
    }
  </div>
  <div class="sidebar__footer">Drag components onto the canvas to build your workflow.</div>
</aside>
```

```scss
// workflow-sidebar.component.scss
@use '../../../../../styles/mixins' as m;

.sidebar {
  width: 232px;
  background: var(--sidebar-bg);
  color: var(--sidebar-fg);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--sidebar-border);
  flex-shrink: 0;
  user-select: none;

  &__header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--sidebar-border);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  &__logo {
    width: 28px; height: 28px;
    border-radius: 6px;
    background: var(--primary);
    @include m.flex-center;
    color: #fff;
  }
  &__title   { font-size: 13px; font-weight: 600; color: var(--sidebar-accent-fg); }
  &__subtitle { font-size: 10px; color: var(--sidebar-fg); opacity: 0.5; }
  &__section-label {
    padding: 20px 20px 8px;
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--sidebar-fg);
    opacity: 0.4;
  }
  &__palette { padding: 0 12px; display: flex; flex-direction: column; gap: 2px; flex: 1; overflow-y: auto; }
  &__footer  { padding: 12px 20px; border-top: 1px solid var(--sidebar-border); font-size: 10px; opacity: 0.3; line-height: 1.5; }
}

.node-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: calc(var(--radius) - 2px);
  cursor: grab;
  transition: background 150ms ease;

  &:active { cursor: grabbing; }
  &:hover  { background: var(--sidebar-accent); }

  &__icon {
    width: 32px; height: 32px;
    border-radius: 6px;
    @include m.flex-center;
    flex-shrink: 0;
    transition: transform 150ms ease;
    .node-card:hover & { transform: scale(1.05); }
  }
  &__label { font-size: 13px; font-weight: 500; color: var(--sidebar-accent-fg); }
  &__desc  { font-size: 10px; opacity: 0.4; line-height: 1.3; }
}
```

---

#### WorkflowCanvasComponent (key patterns)

```typescript
@Component({ selector: 'app-workflow-canvas', standalone: true,
  imports: [CommonModule, SvgNodeComponent, SvgEdgeComponent, NodeConfigModalComponent, LucideAngularModule],
  templateUrl: './workflow-canvas.component.html',
  styleUrl: './workflow-canvas.component.scss'
})
export class WorkflowCanvasComponent implements OnInit, OnDestroy {
  @ViewChild('svgCanvas') svgRef!: ElementRef<SVGSVGElement>;

  nodes$ = inject(WorkflowService).nodes$;
  edges$ = inject(WorkflowService).edges$;

  selectedNode: string | null = null;
  dragState:    DragState | null = null;
  connectState: ConnectState | null = null;
  panState:     PanState | null = null;
  viewBox = { x: -100, y: -50, w: 1200, h: 800 };
  configNode:   WorkflowNode | null = null;
  showJSON = false;

  private subs = new Subscription();
  private wf = inject(WorkflowService);

  ngOnInit() {
    this.subs.add(fromEvent<MouseEvent>(window, 'mousemove').subscribe(e => this.onMouseMove(e)));
    this.subs.add(fromEvent<MouseEvent>(window, 'mouseup').subscribe(() => this.clearDragStates()));
    this.subs.add(fromEvent<KeyboardEvent>(window, 'keydown').subscribe(e => this.onKeyDown(e)));
  }
  ngOnDestroy() { this.subs.unsubscribe(); }

  getSVGPoint(clientX: number, clientY: number) {
    const rect = this.svgRef.nativeElement.getBoundingClientRect();
    return {
      x: this.viewBox.x + (clientX - rect.left) / rect.width * this.viewBox.w,
      y: this.viewBox.y + (clientY - rect.top) / rect.height * this.viewBox.h,
    };
  }
  // ... onDrop, onNodeMouseDown, onConnectorMouseDown, onWheel — identical logic to React version
}
```

---

#### SvgNodeComponent

```typescript
@Component({ selector: '[app-svg-node]', standalone: true, ... })
export class SvgNodeComponent {
  @Input() node!: WorkflowNode;
  @Input() isSelected = false;
  @Output() nodeMouseDown     = new EventEmitter<{ e: MouseEvent; nodeId: string }>();
  @Output() connectorMouseDown = new EventEmitter<{ e: MouseEvent; nodeId: string }>();
  @Output() connectorMouseUp   = new EventEmitter<{ e: MouseEvent; nodeId: string }>();
  @Output() nodeDblClick       = new EventEmitter<string>();

  get cfg() { return NODE_TYPE_CONFIG[this.node.type]; }
  get w()   { return NODE_WIDTH; }
  get h()   { return NODE_HEIGHT; }
}
```

> [!NOTE]
> The `<foreignObject>` + `lucide-icon` inside SVG is preserved exactly. Angular compiles this fine inside an SVG component template.

---

#### NodeConfigModalComponent

Uses **Angular Reactive Forms** replacing `react-hook-form`:

```typescript
@Component({ selector: 'app-node-config-modal', standalone: true,
  imports: [CommonModule, ReactiveFormsModule], ... })
export class NodeConfigModalComponent {
  @Input() node!: WorkflowNode;
  @Output() close = new EventEmitter<void>();
  @Output() save  = new EventEmitter<Record<string, unknown>>();

  private fb = inject(FormBuilder);
  form = this.fb.group({
    segmentName: [''], segmentId: [''],   // audience
    field: [''], operator: [''], value: [''], // filter
    splitType: ['ab'], ratio: ['50'],     // split
    actionType: [''], templateId: [''],   // action
    duration: [''], unit: ['hours'],      // wait
    reason: [''],                         // end
  });

  ngOnChanges() { this.form.patchValue(this.node.config as any); }
  onSave() { this.save.emit(this.form.value as any); this.close.emit(); }
}
```

---

### Phase 6 — Shared UI Components

Only migrate actively used primitives immediately; defer the rest:

| Shadcn | Angular | Notes |
|---|---|---|
| `button.tsx` | `ButtonComponent` | SCSS `variant` input: `primary / ghost / outline` |
| `input.tsx` | native `<input>` + SCSS | No wrapper needed |
| `toast/toaster` | `ToastService` + CDK overlay | Simple RxJS-powered toast |
| `tooltip.tsx` | `@angular/cdk/overlay` | |
| `dialog.tsx` | `@angular/cdk/dialog` | Used for NodeConfigModal |

Remaining 43 Shadcn components → migrate on-demand.

---

### Phase 7 — Icons

```bash
npm install lucide-angular
```

```typescript
// workflow-constants.ts — use string names, not component refs
export const NODE_TYPE_CONFIG = {
  audience: { color: '#3b5fe0', icon: 'users',       label: 'Audience', description: 'Target segment' },
  filter:   { color: '#e07b24', icon: 'filter',      label: 'Filter',   description: 'Apply conditions' },
  split:    { color: '#8b45d6', icon: 'git-fork',    label: 'Split',    description: 'A/B test traffic' },
  action:   { color: '#1a9a6b', icon: 'zap',         label: 'Action',   description: 'Send email / SMS' },
  wait:     { color: '#d4a017', icon: 'clock',       label: 'Wait',     description: 'Delay execution' },
  end:      { color: '#6b7280', icon: 'circle-stop', label: 'End',      description: 'Terminate flow' },
};
```

```html
<!-- Usage in templates -->
<lucide-icon [name]="cfg.icon" [size]="16" [strokeWidth]="2.2"></lucide-icon>
```

---

### Phase 8 — Animations

Replace `framer-motion` with `@angular/animations` + CSS transitions:

```typescript
// Fade-in for modal
trigger('fadeIn', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(0.97)' }),
    animate('150ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
  ]),
  transition(':leave', [
    animate('100ms ease-in', style({ opacity: 0, transform: 'scale(0.97)' }))
  ])
])
```

Hover micro-interactions (sidebar node scale, button opacity) → pure SCSS `transition`.

---

### Phase 9 — Build Config

#### [DELETE]
- `vite.config.ts`
- `postcss.config.js`
- `tailwind.config.ts`
- All `@radix-ui/*`, `react`, `react-dom`, `react-router-dom`, `framer-motion`, `lucide-react`, `next-themes`, `sonner`, `vaul`, `cmdk`, `embla-carousel-react`, `recharts`, `react-hook-form`, `@hookform/resolvers` packages

#### [NEW] `angular.json` (generated by CLI, key options)
```json
{
  "architect": {
    "build": {
      "builder": "@angular-devkit/build-angular:application",
      "options": {
        "outputPath": "dist/ui-builder",
        "index": "src/index.html",
        "browser": "src/main.ts",
        "styles": ["src/styles.scss"],
        "assets": [{ "glob": "**/*", "input": "public" }],
        "optimization": true,
        "sourceMap": false
      }
    }
  }
}
```

#### [MODIFY] `package.json` scripts
```json
{
  "scripts": {
    "start":  "ng serve --open",
    "build":  "ng build",
    "test":   "ng test",
    "lint":   "ng lint",
    "e2e":    "ng e2e"
  }
}
```

---

### Phase 10 — Testing

```bash
npm install --save-dev jest jest-preset-angular @testing-library/angular @types/jest
```

| React pattern | Angular equivalent |
|---|---|
| `render(<WorkflowCanvas />)` | `render(WorkflowCanvasComponent, { imports: [...] })` |
| `userEvent.click(el)` | `userEvent.click(el)` (identical) |
| `screen.getByText(...)` | `screen.getByText(...)` (identical) |
| `vi.mock(...)` | `jest.mock(...)` |

`WorkflowManager` unit tests → **100% portable**, no changes needed.

---

## Final Folder Structure

```
src/
├── app/
│   ├── app.component.ts
│   ├── app.config.ts
│   ├── app.routes.ts
│   ├── core/
│   │   └── workflow/
│   │       ├── workflow-manager.ts    # DAG engine (copied unchanged)
│   │       ├── workflow-constants.ts  # Node configs (icon names updated)
│   │       └── workflow.service.ts   # RxJS BehaviorSubject wrapper
│   ├── features/
│   │   └── workflow/
│   │       ├── workflow-builder/
│   │       ├── workflow-sidebar/
│   │       ├── workflow-canvas/
│   │       ├── svg-node/
│   │       ├── svg-edge/
│   │       └── node-config-modal/
│   ├── pages/
│   │   ├── workflow-page/
│   │   └── not-found/
│   └── shared/
│       └── components/
│           ├── button/
│           ├── toast/
│           └── nav-link/
├── styles/
│   ├── _tokens.scss        # CSS custom properties
│   ├── _mixins.scss        # SCSS mixins
│   ├── _typography.scss    # Font imports
│   └── _animations.scss    # Angular animation definitions
├── styles.scss             # Global entry
└── index.html
```

---

## Migration Execution Order

```mermaid
graph LR
  A[Phase 0: Scaffold] --> B[Phase 1: SCSS Tokens]
  B --> C[Phase 2: Domain Layer]
  C --> D[Phase 3: WorkflowService]
  D --> E[Phase 4: Routing]
  E --> F[Phase 5: Components]
  F --> G[Phase 6: Shared UI]
  G --> H[Phase 7: Icons]
  H --> I[Phase 8: Animations]
  I --> J[Phase 9: Build]
  J --> K[Phase 10: Tests]
  K --> L["✅ Done"]
```

---

## Verification Plan

### Automated
```bash
ng test --watch=false --code-coverage
ng build --configuration=production
```

Key test suites:
1. `WorkflowManager` — add/remove nodes, cycle detection, edge dedup
2. `WorkflowService` — BehaviorSubject emits on every mutation
3. `WorkflowCanvasComponent` — drop, pan, zoom, keyboard delete
4. `NodeConfigModalComponent` — reactive form save/cancel per node type
5. `WorkflowSidebarComponent` — dragstart sets DataTransfer correctly

### Manual Checklist
- [ ] Drag nodes from sidebar → drop onto canvas
- [ ] Draw edges; self-loops and cycles are blocked
- [ ] Double-click node → config modal opens and saves
- [ ] Delete/Backspace removes selected node
- [ ] Scroll wheel zooms around cursor
- [ ] Drag background pans the canvas
- [ ] JSON panel shows current DAG
- [ ] Export copies JSON to clipboard
- [ ] `ng build` completes with 0 errors, bundle < 500 KB gzipped
