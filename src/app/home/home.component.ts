import {
  AfterViewInit,
  Component,
  DestroyRef,
  Injector,
  OutputRef,
  Type,
  ViewContainerRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { loadRemoteModule } from '@angular-architects/native-federation';

/** Kontrak minimal widget remote: input title/counter (di-set lewat setInput) dan output bump. */
interface OrdersWidgetApi {
  bump: OutputRef<void>;
}

@Component({
  selector: 'app-home',
  standalone: true,
  template: `
    <h4>Home (shell)</h4>
    <p>
      Counter milik shell: {{ counter() }}
      <button class="btn btn-sm btn-primary" (click)="increment()">Increment</button>
    </p>

    <h6 class="mt-4">Parent → child (input/output)</h6>
    <!-- Widget remote dibuat lewat createComponent: ngComponentOutlet tidak bisa bind output() -->
    <ng-container #host />
    @if (widgetError()) {
      <div class="text-muted small">Widget remote "orders" tidak tersedia.</div>
    }
  `,
})
export class HomeComponent implements AfterViewInit {
  protected readonly counter = signal(0);
  protected readonly widgetError = signal(false);

  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = viewChild.required('host', { read: ViewContainerRef });

  protected increment(): void {
    this.counter.update((c) => c + 1);
  }

  async ngAfterViewInit(): Promise<void> {
    try {
      const m = await loadRemoteModule<{ OrdersWidgetComponent: Type<OrdersWidgetApi> }>({
        remoteName: 'orders',
        exposedModule: './Widget',
      });
      const ref = this.host().createComponent(m.OrdersWidgetComponent);

      // Parent -> child: input()
      ref.setInput('title', 'Widget dari remote orders');
      effect(() => ref.setInput('counter', this.counter()), { injector: this.injector });

      // Child -> parent: output()
      const sub = ref.instance.bump.subscribe(() => this.increment());
      this.destroyRef.onDestroy(() => {
        sub.unsubscribe();
        ref.destroy();
      });
    } catch {
      // Remote down -> widget tidak tampil, halaman tetap jalan.
      this.widgetError.set(true);
    }
  }
}
