import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ContactConstant } from '@open-profiler/constants/contact.constant';
import { ContactModel } from '@open-profiler/models/contact.model';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';

/** Contact block: a short message, the email as a link, and a copy-to-clipboard button. */
@Component({
  standalone: true,
  selector: 'open-profiler-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  protected readonly ui = injectUiStrings();

  readonly contact = input.required<ContactModel>();

  protected readonly mailto = computed(() => `mailto:${this.contact().mail}`);
  protected readonly copied = signal(false);

  private resetTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  /** Copies the address and shows "Copied" briefly; stays silent if the browser denies clipboard access. */
  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.contact().mail);
    } catch {
      return;
    }

    this.copied.set(true);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copied.set(false), ContactConstant.COPY_FEEDBACK_MS);
  }
}
