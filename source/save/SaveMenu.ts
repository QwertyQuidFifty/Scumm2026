/**
 * The title screen and the in-game menu: continue, save, load, and save
 * files. Plain page elements over the canvas, so file picking, touch and
 * keyboard focus all work the way the browser does them.
 */
import {
  MAX_SAVE_LENGTH,
  parseSave,
  SaveError,
  saveFileName,
  serializeSave,
  type SavedGame,
} from "./saveFormat";
import {
  ALL_SLOTS,
  MANUAL_SLOTS,
  type SaveStore,
  type SlotContents,
  type SlotId,
} from "./SaveStore";

export interface SaveMenuHost {
  /** The game as it is now. */
  capture(): SavedGame;
  /** Switch to a saved game; throws a SaveError if it can't be used. */
  restore(save: SavedGame): Promise<void>;
  newGame(): void;
  /** Whether the latest autosave could not be kept. */
  autosaveFailed(): boolean;
  onClose(): void;
}

type View = "title" | "menu" | "save" | "load";

const TITLES: Record<View, string> = {
  title: "Scumm2026",
  menu: "Menu",
  save: "Save Game",
  load: "Load Game",
};

const SLOT_NAMES: Record<SlotId, string> = {
  auto: "Autosave",
  slot1: "Slot 1",
  slot2: "Slot 2",
  slot3: "Slot 3",
};

export class SaveMenu {
  private readonly root = document.createElement("div");
  private readonly store: SaveStore;
  private readonly host: SaveMenuHost;
  private view: View | null = null;
  /** The page the menu was opened on. */
  private home: "title" | "menu" = "menu";
  private message = "";
  private busy = false;

  constructor(parent: HTMLElement, store: SaveStore, host: SaveMenuHost) {
    this.store = store;
    this.host = host;
    this.root.className = "save-menu";
    this.root.setAttribute("role", "dialog");
    this.root.hidden = true;
    parent.appendChild(this.root);
  }

  isOpen(): boolean {
    return this.view !== null;
  }

  open(home: "title" | "menu"): void {
    this.home = home;
    this.show(home);
  }

  /** Esc: back a page, or close the in-game menu. */
  back(): void {
    if (this.busy || !this.view) return;
    if (this.view !== this.home) this.show(this.home);
    else if (this.home === "menu") this.close();
  }

  private close(): void {
    this.view = null;
    this.root.hidden = true;
    this.root.replaceChildren();
    this.host.onClose();
  }

  private show(view: View, message = ""): void {
    this.view = view;
    this.message = message;
    const panel = document.createElement("div");
    panel.className = "save-menu-panel";
    const title = document.createElement("h1");
    title.textContent = TITLES[view];
    this.root.setAttribute("aria-label", TITLES[view]);
    panel.append(title);

    if (view === "title") this.addTitle(panel);
    else if (view === "menu") this.addMenu(panel);
    else if (view === "save") this.addSave(panel);
    else this.addLoad(panel);

    const note = document.createElement("p");
    note.className = "save-menu-note";
    note.setAttribute("role", "status");
    note.textContent =
      !this.message && view === "menu" && this.host.autosaveFailed()
        ? "Your browser isn't keeping saves. Use Download Save to keep your game."
        : this.message;
    panel.append(note);

    this.root.replaceChildren(panel);
    this.root.dataset.home = this.home;
    this.root.hidden = false;
    panel.querySelector<HTMLButtonElement>("button:enabled")?.focus();
  }

  private addTitle(panel: HTMLElement): void {
    const auto = this.store.read("auto");
    if (auto.kind === "save") {
      this.button(panel, "Continue", () => this.load(auto.save));
    } else if (auto.kind === "unusable") {
      this.message = `Autosave: ${auto.reason}`;
    }
    this.button(panel, "Load Game", () => this.show("load"));
    // Starting over soon replaces the autosave, so check first.
    this.button(
      panel,
      "New Game",
      () => {
        this.close();
        this.host.newGame();
      },
      auto.kind === "empty" ? undefined : "Replace the autosave? Click again",
    );
  }

  private addMenu(panel: HTMLElement): void {
    this.button(panel, "Resume", () => this.close());
    this.button(panel, "Save Game", () => this.show("save"));
    this.button(panel, "Load Game", () => this.show("load"));
    this.button(panel, "Download Save", () => this.download());
  }

  private addSave(panel: HTMLElement): void {
    for (const slot of MANUAL_SLOTS) {
      const contents = this.store.read(slot);
      this.button(
        panel,
        slotLabel(slot, contents),
        () => {
          const kept = this.store.write(slot, this.host.capture());
          this.show(
            "save",
            kept
              ? `Saved to ${SLOT_NAMES[slot]}.`
              : "Your browser wouldn't keep the save. Use Download Save instead.",
          );
        },
        contents.kind === "empty"
          ? undefined
          : `Replace ${SLOT_NAMES[slot]}? Click again`,
      );
    }
    this.button(panel, "Back", () => this.back());
  }

  private addLoad(panel: HTMLElement): void {
    const confirm =
      this.home === "menu" ? "Leave this game? Click again" : undefined;
    for (const slot of ALL_SLOTS) {
      const contents = this.store.read(slot);
      const button = this.button(
        panel,
        slotLabel(slot, contents),
        () => {
          if (contents.kind === "save") this.load(contents.save);
        },
        confirm,
      );
      button.disabled = contents.kind !== "save";
    }
    this.button(panel, "Load Save File", () => this.pickFile(), confirm);
    this.button(panel, "Back", () => this.back());
  }

  /** A button; with `confirm`, the first click asks and the second acts. */
  private button(
    panel: HTMLElement,
    label: string,
    act: () => void,
    confirm?: string,
  ): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    let asking = false;
    const ask = (on: boolean) => {
      asking = on;
      button.textContent = on && confirm ? confirm : label;
      button.classList.toggle("confirming", on);
    };
    button.addEventListener("click", () => {
      if (this.busy) return;
      if (!confirm || asking) act();
      else ask(true);
    });
    button.addEventListener("blur", () => ask(false));
    panel.append(button);
    return button;
  }

  private load(save: SavedGame): void {
    this.busy = true;
    void this.host
      .restore(save)
      .then(
        () => this.close(),
        (error) => this.show("load", messageFor(error)),
      )
      .finally(() => (this.busy = false));
  }

  private download(): void {
    const save = this.host.capture();
    const url = URL.createObjectURL(
      new Blob([serializeSave(save)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = saveFileName(save.savedAt);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    this.show("menu", `Download started: ${link.download}`);
  }

  private pickFile(): void {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (file) void this.loadFile(file);
    });
    input.click();
  }

  private async loadFile(file: File): Promise<void> {
    try {
      if (file.size > MAX_SAVE_LENGTH)
        throw new SaveError("That isn't a save from this game.");
      const save = parseSave(await file.text());
      if (this.view === "load" && !this.busy) this.load(save);
    } catch (error) {
      if (this.view === "load") this.show("load", messageFor(error));
    }
  }
}

function slotLabel(slot: SlotId, contents: SlotContents): string {
  const name = SLOT_NAMES[slot];
  if (contents.kind === "empty") return `${name}: empty`;
  if (contents.kind === "unusable") return `${name}: can't be loaded`;
  const when = new Date(contents.save.savedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `${name}: ${contents.save.place}, ${when}`;
}

function messageFor(error: unknown): string {
  if (error instanceof SaveError) return error.message;
  console.error("Loading failed:", error);
  return "Something went wrong, so that save couldn't be loaded.";
}
